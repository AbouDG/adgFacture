import React from "react";
import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { InvoicePdfDocument } from "@/lib/pdf/invoice-pdf";
import {
  INITIAL_COMPANY_SETTINGS,
  getEffectiveStatus,
  type ClientRecord,
  type CompanySettings,
  type InvoiceRecord,
} from "@/lib/data/mock-store";

export const runtime = "nodejs";

interface PdfRequestBody {
  invoice?: InvoiceRecord;
  client?: ClientRecord;
  company?: CompanySettings;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PdfRequestBody;
    const invoice = body.invoice;

    if (!invoice || !Array.isArray(invoice.items)) {
      return NextResponse.json(
        { error: "Données de facture invalides." },
        { status: 400 }
      );
    }

    const effectiveStatus = getEffectiveStatus(invoice);
    if (
      effectiveStatus !== "paid" &&
      !(effectiveStatus !== "draft" && invoice.amountPaid > 0)
    ) {
      return NextResponse.json(
        {
          error:
            "Seules les factures payées ou partiellement payées peuvent être téléchargées en PDF.",
        },
        { status: 400 }
      );
    }

    const company = body.company ?? INITIAL_COMPANY_SETTINGS;
    const doc = React.createElement(InvoicePdfDocument, {
      invoice,
      client: body.client,
      company,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const buffer = await renderToBuffer(doc as any);

    const safeNumber = (invoice.number ?? invoice.id).replace(
      /[^a-zA-Z0-9_-]/g,
      "-"
    );
    const filename = `${safeNumber}.pdf`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("PDF generation error:", error);
    return NextResponse.json(
      { error: "Impossible de générer le PDF de la facture." },
      { status: 500 }
    );
  }
}
