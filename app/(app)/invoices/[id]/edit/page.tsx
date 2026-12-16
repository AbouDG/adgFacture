"use client";

import Link from "next/link";
import { ArrowLeft, FileX2, Lock } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { InvoiceEditor } from "@/components/invoices/invoice-editor";
import { getEffectiveStatus, useMockStore } from "@/lib/data/mock-store";

export default function EditInvoicePage({
  params,
}: {
  params: { id: string };
}) {
  const { getInvoiceById, hydrated } = useMockStore();
  const invoice = getInvoiceById(params.id);

  if (!hydrated) {
    return (
      <AppShell>
        <div className="py-16 text-center text-[13px] text-[#71717A]">
          Chargement de la facture...
        </div>
      </AppShell>
    );
  }

  if (!invoice) {
    return (
      <AppShell>
        <div className="py-16 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#71717A]">
            <FileX2 className="h-6 w-6" />
          </div>
          <h1 className="text-[18px] font-semibold text-[#18181B]">
            Facture introuvable
          </h1>
          <p className="text-[13px] text-[#71717A]">
            Cette facture n&apos;existe plus ou a été supprimée.
          </p>
          <Link href="/invoices" className="inline-block">
            <Button variant="secondary" size="md">
              <ArrowLeft className="h-4 w-4" />
              Retour aux factures
            </Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  if (getEffectiveStatus(invoice) === "paid") {
    return (
      <AppShell>
        <div className="py-16 text-center space-y-4 max-w-md mx-auto">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-[18px] font-semibold text-[#18181B]">
            Facture déjà payée
          </h1>
          <p className="text-[13px] text-[#71717A]">
            La facture{" "}
            <strong className="font-semibold text-[#18181B]">
              {invoice.number ?? invoice.id}
            </strong>{" "}
            est déjà payée et ne peut plus être modifiée.
          </p>
          <Link href={`/invoices/${invoice.id}`} className="inline-block">
            <Button variant="secondary" size="md">
              <ArrowLeft className="h-4 w-4" />
              Retour à la facture
            </Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  return <InvoiceEditor existingInvoice={invoice} />;
}
