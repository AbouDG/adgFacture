import React from "react";
import { getEffectiveStatus } from "@/lib/data/mock-store";
import type {
  ClientRecord,
  CompanySettings,
  InvoiceRecord,
} from "@/lib/data/mock-store";

/**
 * Returns true if the invoice is fully paid or partially paid (non-draft with amountPaid > 0).
 */
export function canDownloadInvoicePdf(invoice: InvoiceRecord): boolean {
  const status = getEffectiveStatus(invoice);
  return status === "paid" || (status !== "draft" && invoice.amountPaid > 0);
}

/**
 * Generates and downloads a vector PDF for a paid or partially paid invoice
 * directly in the browser using @react-pdf/renderer (lazy-loaded on click).
 */
export async function downloadPaidInvoicePdf(
  invoice: InvoiceRecord,
  client: ClientRecord | undefined,
  company: CompanySettings
): Promise<void> {
  if (!canDownloadInvoicePdf(invoice)) {
    throw new Error(
      "Seules les factures payées ou partiellement payées peuvent être téléchargées en PDF."
    );
  }

  const [{ pdf }, { InvoicePdfDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/lib/pdf/invoice-pdf"),
  ]);

  const doc = React.createElement(InvoicePdfDocument, {
    invoice,
    client,
    company,
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const blob = await pdf(doc as any).toBlob();
  const url = window.URL.createObjectURL(blob);
  const safeName = (invoice.number ?? invoice.id).replace(/[^a-zA-Z0-9_-]/g, "-");

  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeName}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}
