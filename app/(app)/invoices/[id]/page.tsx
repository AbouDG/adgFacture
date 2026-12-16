"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  FileX2,
  Loader2,
  Lock,
  Mail,
  Pencil,
  Phone,
  Printer,
  Trash2,
  User,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { InvoiceDocument } from "@/components/invoices/invoice-document";
import { StatusBadge } from "@/components/invoices/status-badge";
import { cn } from "@/lib/utils";
import { formatDate, formatFCFA } from "@/lib/format";
import {
  getEffectiveStatus,
  getInvoiceTotals,
  useMockStore,
  type StoredInvoiceStatus,
} from "@/lib/data/mock-store";
import {
  canDownloadInvoicePdf,
  downloadPaidInvoicePdf,
} from "@/lib/pdf/download-invoice-pdf";

const STATUS_ACTIONS: { value: StoredInvoiceStatus; label: string }[] = [
  { value: "draft", label: "Brouillon" },
  { value: "sent", label: "Envoyée" },
  { value: "paid", label: "Payée" },
];

export default function InvoiceDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const {
    hydrated,
    company,
    getInvoiceById,
    getClientById,
    changeInvoiceStatus,
    updateAmountPaid,
    deleteInvoice,
  } = useMockStore();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [paymentInput, setPaymentInput] = useState<string>("");
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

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

  const client = getClientById(invoice.clientId);
  const totals = getInvoiceTotals(invoice);
  const effectiveStatus = getEffectiveStatus(invoice);
  const remaining = Math.max(0, totals.total - invoice.amountPaid);
  const isLocked = effectiveStatus === "paid";
  const canDownload = canDownloadInvoicePdf(invoice);

  const handleDelete = async () => {
    setMutating(true);
    setPdfError(null);
    try {
      await deleteInvoice(invoice.id);
      setConfirmOpen(false);
      router.push("/invoices");
      router.refresh();
    } catch (err) {
      setPdfError(
        err instanceof Error ? err.message : "Suppression impossible."
      );
      setConfirmOpen(false);
    } finally {
      setMutating(false);
    }
  };

  const handleStatusChange = async (nextStatus: StoredInvoiceStatus) => {
    setMutating(true);
    setPdfError(null);
    try {
      await changeInvoiceStatus(invoice.id, nextStatus);
      router.refresh();
    } catch (err) {
      setPdfError(
        err instanceof Error
          ? err.message
          : "Impossible de changer le statut."
      );
    } finally {
      setMutating(false);
    }
  };

  const handleDownloadPdf = async () => {
    setPdfError(null);
    setDownloadingPdf(true);
    try {
      await downloadPaidInvoicePdf(invoice, client, company);
    } catch (err) {
      setPdfError(
        err instanceof Error
          ? err.message
          : "Impossible de télécharger le PDF."
      );
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Top Action Bar */}
        <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/invoices">
              <Button variant="secondary" size="sm">
                <ArrowLeft className="h-3.5 w-3.5" />
                Factures
              </Button>
            </Link>

            <div className="flex items-center gap-2.5">
              <h1 className="text-[20px] font-semibold tracking-tight text-[#18181B] tabular-nums">
                {invoice.number ?? "Brouillon"}
              </h1>
              <StatusBadge status={effectiveStatus} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canDownload && (
              <Button
                type="button"
                variant={isLocked ? "primary" : "secondary"}
                size="md"
                disabled={downloadingPdf}
                onClick={handleDownloadPdf}
              >
                {downloadingPdf ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download
                    className={cn("h-4 w-4", !isLocked && "text-[#F2542D]")}
                  />
                )}
                {downloadingPdf ? "Génération..." : "Télécharger PDF"}
              </Button>
            )}

            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4 text-[#71717A]" />
              Imprimer
            </Button>

            {!isLocked ? (
              <Link href={`/invoices/${invoice.id}/edit`}>
                <Button type="button" variant="secondary" size="md">
                  <Pencil className="h-4 w-4 text-[#71717A]" />
                  Modifier
                </Button>
              </Link>
            ) : (
              <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-[12.5px] font-medium text-emerald-700">
                <Lock className="h-3.5 w-3.5" />
                Payée • Verrouillée
              </span>
            )}

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 text-[13px] font-medium text-red-700 hover:bg-red-100 hover:-translate-y-[1px] active:scale-[0.97] transition-all duration-200"
            >
              <Trash2 className="h-4 w-4" />
              Supprimer
            </button>
          </div>
        </div>

        {pdfError && (
          <div className="no-print rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
            {pdfError}
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Full Printable Invoice Document */}
          <div className="xl:col-span-8 animate-fade-in-up">
            <InvoiceDocument
              number={invoice.number}
              subject={invoice.subject}
              issueDate={invoice.issueDate}
              dueDate={invoice.dueDate}
              client={client}
              items={invoice.items}
              discount={invoice.discount}
              notes={invoice.notes}
              amountPaid={invoice.amountPaid}
              status={effectiveStatus}
            />
          </div>

          {/* Right: Status Switcher & Summary */}
          <aside
            className="no-print xl:col-span-4 space-y-4 animate-fade-in-up"
            style={{ animationDelay: "60ms" }}
          >
            {/* Change Status Card */}
            <div className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#18181B]">
                  {isLocked ? "Statut verrouillé" : "Changer le statut"}
                </h2>
                <StatusBadge status={effectiveStatus} />
              </div>

              {isLocked ? (
                <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/80 p-3 flex items-start gap-2.5 text-[12.5px] text-emerald-800">
                  <Lock className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p>
                    Cette facture est déjà payée et ne peut plus être modifiée.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-[12.5px] text-[#71717A]">
                    Mettez à jour l&apos;avancement de cette facture en un clic.
                  </p>

                  <div className="grid grid-cols-3 gap-2">
                    {STATUS_ACTIONS.map((action) => {
                      const isCurrent = invoice.status === action.value;
                      return (
                        <button
                          key={action.value}
                          type="button"
                          disabled={mutating}
                          onClick={() => handleStatusChange(action.value)}
                          className={cn(
                            "rounded-lg border px-2.5 py-2 text-[12.5px] font-medium transition-all duration-150 active:scale-95 disabled:opacity-50",
                            isCurrent
                              ? "bg-[#18181B] text-white border-[#18181B] shadow-sm"
                              : "bg-[#FAFAFA] text-[#52525B] border-[#E7E7E9] hover:bg-[#FFF1EB] hover:text-[#C93B18] hover:border-[#FBD5C5]"
                          )}
                        >
                          {action.label}
                        </button>
                      );
                    })}
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    disabled={mutating}
                    className="w-full"
                    onClick={() => handleStatusChange("paid")}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Marquer comme payée totalement
                  </Button>

                  {invoice.status !== "draft" && remaining > 0 && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const added = Math.round(Number(paymentInput) || 0);
                        if (added <= 0) return;
                        setMutating(true);
                        setPdfError(null);
                        try {
                          await updateAmountPaid(invoice.id, added);
                          setPaymentInput("");
                          router.refresh();
                        } catch (err) {
                          setPdfError(
                            err instanceof Error
                              ? err.message
                              : "Impossible d'encaisser ce paiement."
                          );
                        } finally {
                          setMutating(false);
                        }
                      }}
                      className="pt-3 border-t border-[#ECECEF] space-y-2"
                    >
                      <label
                        htmlFor="detail-payment-add"
                        className="block text-[12px] font-medium text-[#18181B]"
                      >
                        Encaisser un acompte sur le reste ({formatFCFA(remaining)})
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="detail-payment-add"
                          name="detail-payment-add"
                          type="number"
                          min="1"
                          max={remaining}
                          step="1"
                          value={paymentInput}
                          onChange={(e) => setPaymentInput(e.target.value)}
                          placeholder={`Max ${remaining}`}
                          className="h-9 flex-1 min-w-0 rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <Button type="submit" variant="secondary" size="md">
                          Encaisser
                        </Button>
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>

            {/* Financial Summary Card */}
            <div className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-3">
              <h2 className="text-[15px] font-semibold text-[#18181B]">
                Résumé financier
              </h2>

              <div className="space-y-2 text-[13px]">
                <div className="flex items-center justify-between text-[#71717A]">
                  <span>Sous-total</span>
                  <span className="font-medium text-[#18181B] tabular-nums">
                    {formatFCFA(totals.subtotal)}
                  </span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex items-center justify-between text-[#71717A]">
                    <span>Remise</span>
                    <span className="font-medium text-emerald-700 tabular-nums">
                      -{formatFCFA(totals.discount)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-[#ECECEF]">
                  <span className="font-semibold text-[#18181B]">Total</span>
                  <span className="font-bold text-[#18181B] tabular-nums">
                    {formatFCFA(totals.total)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-emerald-700">
                  <span>Montant payé</span>
                  <span className="font-medium tabular-nums">
                    {formatFCFA(invoice.amountPaid)}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-[#FFF1EB] border border-[#FBD5C5] px-3 py-2 text-[#C93B18]">
                  <span className="font-semibold text-[12.5px]">Reste dû</span>
                  <span className="font-bold tabular-nums">
                    {formatFCFA(remaining)}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#ECECEF] space-y-1.5 text-[12px] text-[#71717A] tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Émission
                  </span>
                  <span className="font-medium text-[#18181B]">
                    {formatDate(invoice.issueDate)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Échéance
                  </span>
                  <span
                    className={cn(
                      "font-medium",
                      effectiveStatus === "overdue"
                        ? "text-red-600"
                        : "text-[#18181B]"
                    )}
                  >
                    {formatDate(invoice.dueDate)}
                  </span>
                </div>
              </div>
            </div>

            {/* Client Info Card */}
            {client && (
              <div className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold text-[#18181B]">
                    Client
                  </h2>
                  <Link
                    href="/clients"
                    className="text-[12px] font-medium text-[#F2542D] hover:text-[#E04420]"
                  >
                    Fiche client →
                  </Link>
                </div>

                <div className="space-y-2 text-[12.5px] text-[#52525B]">
                  <p className="font-semibold text-[#18181B] flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-[#71717A]" />
                    {client.company || client.name}
                  </p>
                  {client.company && (
                    <p className="pl-5 text-[#71717A]">{client.name}</p>
                  )}
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-[#71717A]" />
                    {client.email}
                  </p>
                  <p className="flex items-center gap-2 tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-[#71717A]" />
                    {client.phone}
                  </p>
                  <p className="pl-5 text-[#71717A]">
                    {client.address}, {client.city}
                  </p>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Supprimer cette facture ?"
        description={`La facture ${invoice.number ?? "brouillon"} (${formatFCFA(totals.total)}) sera définitivement supprimée.`}
        confirmLabel="Supprimer définitivement"
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </AppShell>
  );
}
