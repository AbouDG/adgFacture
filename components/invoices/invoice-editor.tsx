"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  GripVertical,
  Loader2,
  Plus,
  Printer,
  Save,
  Sparkles,
  Trash2,
  UserPlus,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { InvoiceDocument } from "@/components/invoices/invoice-document";
import { cn } from "@/lib/utils";
import { formatFCFA } from "@/lib/format";
import { computeLineTotal, computeTotals } from "@/lib/invoice/totals";
import {
  addDaysISO,
  getTodayISO,
  useMockStore,
  type InvoiceItemRecord,
  type InvoiceRecord,
} from "@/lib/data/mock-store";

interface InvoiceEditorProps {
  existingInvoice?: InvoiceRecord;
}

function makeEmptyItem(): InvoiceItemRecord {
  return {
    id: `line-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    description: "",
    quantity: 1,
    unitPrice: 0,
  };
}

export function InvoiceEditor({ existingInvoice }: InvoiceEditorProps) {
  const router = useRouter();
  const { clients, company, createInvoice, updateInvoice } = useMockStore();

  const today = useMemo(() => getTodayISO(), []);
  const isEditing = Boolean(existingInvoice);

  const [clientId, setClientId] = useState<string>(
    existingInvoice?.clientId ?? clients[0]?.id ?? ""
  );
  const [subject, setSubject] = useState<string>(
    existingInvoice?.subject ?? ""
  );
  const [issueDate, setIssueDate] = useState<string>(
    existingInvoice?.issueDate ?? today
  );
  const [dueDate, setDueDate] = useState<string>(
    existingInvoice?.dueDate ?? addDaysISO(today, company.paymentTermsDays)
  );
  const [items, setItems] = useState<InvoiceItemRecord[]>(
    existingInvoice?.items.length
      ? existingInvoice.items
      : [
          {
            id: "line-init-1",
            description: "Prestation de service",
            quantity: 1,
            unitPrice: 250000,
          },
        ]
  );
  const [discount, setDiscount] = useState<number>(
    existingInvoice?.discount ?? 0
  );
  const [notes, setNotes] = useState<string>(
    existingInvoice?.notes ?? company.defaultNotes
  );

  const initialExistingTotal = existingInvoice
    ? computeTotals({
        items: existingInvoice.items,
        discount: existingInvoice.discount,
        taxEnabled: false,
        taxRate: 0,
      }).total
    : 250000;

  const initialRemaining = existingInvoice
    ? Math.max(0, initialExistingTotal - existingInvoice.amountPaid)
    : 100000;

  const [paymentType, setPaymentType] = useState<"paid" | "partial">(
    existingInvoice && existingInvoice.status !== "paid" ? "partial" : "paid"
  );
  const [remainingAmount, setRemainingAmount] = useState<number>(initialRemaining);
  const [mobileTab, setMobileTab] = useState<"form" | "preview">("form");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedClient = useMemo(
    () => clients.find((c) => c.id === clientId),
    [clients, clientId]
  );

  const totals = useMemo(
    () =>
      computeTotals({
        items: items.map((item) => ({
          quantity: Number(item.quantity) || 0,
          unitPrice: Number(item.unitPrice) || 0,
        })),
        discount: Number(discount) || 0,
        taxEnabled: false,
        taxRate: 0,
      }),
    [items, discount]
  );

  const clampedRemaining =
    paymentType === "paid"
      ? 0
      : Math.max(0, Math.min(Math.round(Number(remainingAmount) || 0), totals.total));

  const computedAmountPaid =
    paymentType === "paid"
      ? totals.total
      : Math.max(0, totals.total - clampedRemaining);

  const handleIssueDateChange = (nextIssueDate: string) => {
    setIssueDate(nextIssueDate);
    if (nextIssueDate && (!dueDate || dueDate < nextIssueDate)) {
      setDueDate(addDaysISO(nextIssueDate, 30));
    }
  };

  const applyPaymentTerm = (days: number) => {
    if (!issueDate) return;
    setDueDate(addDaysISO(issueDate, days));
  };

  const handleAddLine = () => {
    setItems((prev) => [...prev, makeEmptyItem()]);
  };

  const handleRemoveLine = (id: string) => {
    setItems((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((line) => line.id !== id);
    });
  };

  const handleUpdateLine = (
    id: string,
    field: keyof Omit<InvoiceItemRecord, "id">,
    value: string | number
  ) => {
    setItems((prev) =>
      prev.map((line) => {
        if (line.id !== id) return line;
        if (field === "description") {
          return { ...line, description: String(value) };
        }
        if (field === "quantity") {
          const parsed = Number(value);
          return {
            ...line,
            quantity: Number.isNaN(parsed) ? 0 : Math.max(0, parsed),
          };
        }
        const parsedInt = Math.round(Number(value));
        return {
          ...line,
          unitPrice: Number.isNaN(parsedInt) ? 0 : Math.max(0, parsedInt),
        };
      })
    );
  };

  const handleSubmit = async (submitType: "draft" | "validate") => {
    if (!clientId) {
      setErrorMessage("Veuillez sélectionner un client pour cette facture.");
      return;
    }
    const validItems = items.filter((item) => item.description.trim().length > 0);
    if (validItems.length === 0) {
      setErrorMessage(
        "Ajoutez au moins une ligne avec une description valide."
      );
      return;
    }
    if (!issueDate || !dueDate) {
      setErrorMessage("Les dates d'émission et d'échéance sont obligatoires.");
      return;
    }
    if (
      submitType === "validate" &&
      paymentType === "partial" &&
      totals.total > 0 &&
      clampedRemaining <= 0
    ) {
      setErrorMessage(
        "Pour une facture avec reste à payer, indiquez un montant restant supérieur à 0 FCFA (ou choisissez « Payée totalement »)."
      );
      return;
    }

    setErrorMessage(null);
    setSaving(true);

    const saveMode =
      submitType === "draft"
        ? "draft"
        : paymentType === "paid"
          ? "paid"
          : "partial";

    const payload = {
      clientId,
      subject: subject.trim() || "Prestation de services",
      issueDate,
      dueDate,
      items: validItems.map((line) => ({
        ...line,
        quantity: Number(line.quantity) || 1,
        unitPrice: Math.round(Number(line.unitPrice) || 0),
      })),
      discount: Math.round(Number(discount) || 0),
      taxEnabled: false,
      taxRate: 0,
      notes: notes.trim(),
      amountPaid: saveMode === "partial" ? computedAmountPaid : undefined,
    };

    try {
      if (existingInvoice) {
        await updateInvoice(existingInvoice.id, payload, saveMode);
        router.push(`/invoices/${existingInvoice.id}`);
        router.refresh();
      } else {
        const created = await createInvoice(payload, saveMode);
        router.push(`/invoices/${created.id}`);
        router.refresh();
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer la facture."
      );
    } finally {
      setSaving(false);
    }
  };

  const backHref = existingInvoice
    ? `/invoices/${existingInvoice.id}`
    : "/invoices";

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Top Action Bar (matches FluxBill screenshot) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link href={backHref}>
            <Button type="button" variant="secondary" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Retour
            </Button>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4 text-[#71717A]" />
              Imprimer
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              disabled={saving}
              onClick={() => handleSubmit("draft")}
            >
              <Save className="h-4 w-4 text-[#71717A]" />
              Sauvegarder comme brouillon
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={saving}
              onClick={() => handleSubmit("validate")}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {saving
                ? "Enregistrement..."
                : paymentType === "paid"
                  ? isEditing
                    ? "Enregistrer (Payée totalement)"
                    : "Valider (Payée totalement)"
                  : `Valider (Reste : ${formatFCFA(clampedRemaining)})`}
            </Button>
          </div>
        </div>

        {/* Soft Peach Info Banner */}
        <div className="no-print animate-fade-in-up flex items-center justify-between gap-3 rounded-xl bg-[#FFF1EB] border border-[#FBD5C5] px-4 py-2.5 text-[#C93B18]">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <Sparkles className="h-4 w-4 text-[#F2542D] shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-[12.5px] sm:text-[13px] font-medium leading-snug">
              Choisissez si la facture est payée totalement ou avec un reste à payer en FCFA — l&apos;aperçu imprimable se met à jour en direct.
            </p>
          </div>
          <span className="hidden sm:inline-flex shrink-0 items-center rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-[#C93B18] border border-[#FBD5C5]">
            {paymentType === "paid" ? "Payée totalement" : "Avec reste à payer"}
          </span>
        </div>

        {errorMessage && (
          <div className="no-print rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
            {errorMessage}
          </div>
        )}

        {/* Mobile Form / Preview Toggle (< md only; split view shown from md+) */}
        <div className="no-print md:hidden flex items-center gap-1 rounded-xl bg-[#F4F4F5] p-1 border border-[#E7E7E9]">
          <button
            type="button"
            onClick={() => setMobileTab("form")}
            className={cn(
              "flex-1 rounded-lg py-2 text-[13px] font-medium transition-all",
              mobileTab === "form"
                ? "bg-white text-[#18181B] shadow-sm"
                : "text-[#71717A]"
            )}
          >
            Remplir la facture
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={cn(
              "flex-1 rounded-lg py-2 text-[13px] font-medium transition-all",
              mobileTab === "preview"
                ? "bg-white text-[#18181B] shadow-sm"
                : "text-[#71717A]"
            )}
          >
            Aperçu à imprimer
          </button>
        </div>

        {/* Two-Column Split: Left Form / Right Printable Live Preview */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 xl:gap-5 items-start">
          {/* LEFT: Form */}
          <div
            className={cn(
              "no-print md:col-span-6 2xl:col-span-7 space-y-5 animate-fade-in-up",
              mobileTab === "preview" && "hidden md:block"
            )}
          >
            <div>
              <h1 className="text-[20px] font-semibold tracking-tight text-[#18181B]">
                {isEditing ? "Modifier la facture" : "Créer une facture"}
              </h1>
              <p className="mt-1 text-[13px] text-[#71717A]">
                Renseignez le client, les dates et les lignes de prestation en FCFA.
              </p>
            </div>

            {/* General Info Card */}
            <section className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F4F4F5]">
                <h2 className="text-[15px] font-semibold text-[#18181B]">
                  Informations générales
                </h2>
                <Link
                  href="/clients"
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#F2542D] hover:text-[#E04420]"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Gérer les clients
                </Link>
              </div>

              {/* Client Dropdown */}
              <div>
                <label
                  htmlFor="invoice-client"
                  className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                >
                  Client facturé
                </label>
                <select
                  id="invoice-client"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D] transition-colors"
                >
                  <option value="">-- Sélectionner un client --</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.company
                        ? `${client.company} — ${client.name} (${client.city})`
                        : `${client.name} (${client.city})`}
                    </option>
                  ))}
                </select>

                {selectedClient && (
                  <div className="mt-2 rounded-lg bg-[#FAFAFA] border border-[#E7E7E9] px-3 py-2 text-[12px] text-[#71717A] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      {[selectedClient.address, selectedClient.city]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </span>
                    <span className="tabular-nums">
                      {[selectedClient.phone, selectedClient.email]
                        .filter(Boolean)
                        .join(" • ") || "—"}
                    </span>
                  </div>
                )}
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="issue-date"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Date d&apos;émission
                  </label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
                    <input
                      id="issue-date"
                      type="date"
                      value={issueDate}
                      onChange={(e) => handleIssueDateChange(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white pl-9 pr-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                    <label
                      htmlFor="due-date"
                      className="text-[12.5px] font-medium text-[#18181B] whitespace-nowrap"
                    >
                      Date d&apos;échéance
                    </label>
                    <div className="flex items-center gap-1 shrink-0">
                      {[15, 30, 45].map((days) => (
                        <button
                          key={days}
                          type="button"
                          onClick={() => applyPaymentTerm(days)}
                          className="rounded px-1.5 py-0.5 text-[10.5px] font-medium whitespace-nowrap bg-[#F4F4F5] text-[#71717A] hover:bg-[#FFF1EB] hover:text-[#C93B18] transition-colors"
                        >
                          +{days} j
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
                    <input
                      id="due-date"
                      type="date"
                      value={dueDate}
                      min={issueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white pl-9 pr-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D] transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Project / Subject */}
              <div>
                <label
                  htmlFor="invoice-subject"
                  className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                >
                  Objet / Projet
                </label>
                <input
                  id="invoice-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ex : Refonte site vitrine & intégration Wave Business"
                  className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D] transition-colors"
                />
              </div>
            </section>

            {/* Dynamic Line Items Card */}
            <section className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#18181B]">
                  Lignes de facture
                </h2>
                <span className="text-[12px] text-[#71717A] tabular-nums">
                  {items.length} {items.length > 1 ? "lignes" : "ligne"}
                </span>
              </div>

              {/* Column Headers (wide desktop) */}
              <div className="hidden 2xl:grid 2xl:grid-cols-[minmax(0,1fr)_52px_94px_102px_28px] gap-2 px-2 py-2 rounded-lg bg-[#F4F4F5] border border-[#E7E7E9] text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                <div>Description</div>
                <div className="text-right">Qté</div>
                <div className="text-right">Prix unit.</div>
                <div className="text-right">Total</div>
                <div />
              </div>

              {/* Line Rows (with subtle zebra striping) */}
              <div className="space-y-2.5">
                {items.map((item, idx) => {
                  const lineTotal = computeLineTotal(
                    Number(item.quantity) || 0,
                    Number(item.unitPrice) || 0
                  );

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "rounded-xl border border-[#E7E7E9] p-2.5 2xl:p-2 grid grid-cols-1 2xl:grid-cols-[minmax(0,1fr)_52px_94px_102px_28px] gap-2 items-center transition-colors",
                        idx % 2 === 0 ? "bg-white" : "bg-[#F7F7F9]"
                      )}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <GripVertical className="hidden 2xl:block h-4 w-4 text-[#A1A1AA] shrink-0" />
                        <label htmlFor={`line-desc-${item.id}`} className="sr-only">
                          Description ligne {idx + 1}
                        </label>
                        <input
                          id={`line-desc-${item.id}`}
                          name={`line-desc-${item.id}`}
                          type="text"
                          value={item.description}
                          onChange={(e) =>
                            handleUpdateLine(
                              item.id,
                              "description",
                              e.target.value
                            )
                          }
                          placeholder="Description de la prestation..."
                          className="h-9 w-full min-w-0 rounded-lg border border-[#E7E7E9] bg-white px-2.5 text-[12.5px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D]"
                        />
                      </div>

                      <div className="grid grid-cols-2 2xl:contents gap-2.5">
                        <div>
                          <label
                            htmlFor={`line-qty-${item.id}`}
                            className="2xl:hidden block text-[11px] text-[#71717A] mb-1"
                          >
                            Quantité
                          </label>
                          <input
                            id={`line-qty-${item.id}`}
                            name={`line-qty-${item.id}`}
                            type="number"
                            min="0"
                            step="any"
                            value={item.quantity}
                            onChange={(e) =>
                              handleUpdateLine(
                                item.id,
                                "quantity",
                                e.target.value
                              )
                            }
                            aria-label={`Quantité ligne ${idx + 1}`}
                            className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-white px-2 text-right text-[12.5px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`line-price-${item.id}`}
                            className="2xl:hidden block text-[11px] text-[#71717A] mb-1"
                          >
                            Prix unitaire (FCFA)
                          </label>
                          <input
                            id={`line-price-${item.id}`}
                            name={`line-price-${item.id}`}
                            type="number"
                            min="0"
                            step="1"
                            value={item.unitPrice}
                            onChange={(e) =>
                              handleUpdateLine(
                                item.id,
                                "unitPrice",
                                e.target.value
                              )
                            }
                            aria-label={`Prix unitaire ligne ${idx + 1}`}
                            className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-white px-2 text-right text-[12.5px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between 2xl:contents">
                        <div className="text-right font-semibold text-[12.5px] text-[#18181B] tabular-nums whitespace-nowrap px-0.5">
                          {formatFCFA(lineTotal)}
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(item.id)}
                            disabled={items.length <= 1}
                            aria-label={`Supprimer la ligne ${idx + 1}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#71717A] hover:bg-red-50 hover:text-red-600 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleAddLine}
                >
                  <Plus className="h-3.5 w-3.5 text-[#F2542D]" />
                  Ajouter une ligne
                </Button>
              </div>
            </section>

            {/* Payment Mode & FCFA Totals Box */}
            <section className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-5">
              {/* Two Distinct Invoice Payment Types */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[15px] font-semibold text-[#18181B]">
                    Statut de paiement de la facture
                  </h2>
                  <span className="text-[11.5px] font-medium text-[#71717A]">
                    2 modes distincts
                  </span>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentType("paid")}
                    className={cn(
                      "rounded-xl border p-3.5 text-left transition-all duration-150 active:scale-[0.99]",
                      paymentType === "paid"
                        ? "border-emerald-500 bg-emerald-50/60 ring-1 ring-emerald-500/30 shadow-sm"
                        : "border-[#E7E7E9] bg-white hover:bg-[#FAFAFA]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#18181B]">
                        <CheckCircle2
                          className={cn(
                            "h-4 w-4",
                            paymentType === "paid"
                              ? "text-emerald-600"
                              : "text-[#A1A1AA]"
                          )}
                        />
                        Payée totalement
                      </span>
                      <span
                        className={cn(
                          "h-2.5 w-2.5 rounded-full border",
                          paymentType === "paid"
                            ? "bg-emerald-500 border-emerald-600"
                            : "bg-white border-[#D4D4D8]"
                        )}
                      />
                    </div>
                    <p className="mt-1.5 text-[12px] text-[#71717A] leading-snug">
                      Réglée en entier ({formatFCFA(totals.total)}). Reste à payer : 0 FCFA.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentType("partial");
                      if (remainingAmount <= 0 || remainingAmount > totals.total) {
                        setRemainingAmount(
                          totals.total > 0 ? Math.round(totals.total / 2) : 0
                        );
                      }
                    }}
                    className={cn(
                      "rounded-xl border p-3.5 text-left transition-all duration-150 active:scale-[0.99]",
                      paymentType === "partial"
                        ? "border-[#F2542D] bg-[#FFF1EB]/75 ring-1 ring-[#F2542D]/30 shadow-sm"
                        : "border-[#E7E7E9] bg-white hover:bg-[#FAFAFA]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#18181B]">
                        <Clock
                          className={cn(
                            "h-4 w-4",
                            paymentType === "partial"
                              ? "text-[#F2542D]"
                              : "text-[#A1A1AA]"
                          )}
                        />
                        Avec reste à payer
                      </span>
                      <span
                        className={cn(
                          "h-2.5 w-2.5 rounded-full border",
                          paymentType === "partial"
                            ? "bg-[#F2542D] border-[#C93B18]"
                            : "bg-white border-[#D4D4D8]"
                        )}
                      />
                    </div>
                    <p className="mt-1.5 text-[12px] text-[#71717A] leading-snug">
                      Indiquez la somme restante à régler par le client en FCFA.
                    </p>
                  </button>
                </div>

                {paymentType === "partial" && (
                  <div className="animate-fade-in-up rounded-xl border border-[#FBD5C5] bg-[#FFF1EB]/60 p-3.5 sm:p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="remaining-to-pay"
                        className="text-[12.5px] font-semibold text-[#C93B18]"
                      >
                        Somme du reste à payer (FCFA) *
                      </label>

                      <div className="flex items-center gap-1.5">
                        {[
                          { label: "25 %", ratio: 0.25 },
                          { label: "50 %", ratio: 0.5 },
                          { label: "100 %", ratio: 1 },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              setRemainingAmount(
                                Math.round(totals.total * preset.ratio)
                              )
                            }
                            className="rounded-md bg-white border border-[#FBD5C5] px-2 py-0.5 text-[11px] font-medium text-[#C93B18] hover:bg-[#FFE4D8] transition-colors"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <input
                        id="remaining-to-pay"
                        name="remaining-to-pay"
                        type="number"
                        min="1"
                        max={Math.max(1, totals.total)}
                        step="1"
                        value={remainingAmount}
                        onChange={(e) =>
                          setRemainingAmount(
                            Math.max(
                              0,
                              Math.min(
                                Math.round(Number(e.target.value) || 0),
                                totals.total
                              )
                            )
                          )
                        }
                        className="h-10 w-full rounded-lg border border-[#FBD5C5] bg-white px-3 text-[14px] font-semibold text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />

                      <div className="rounded-lg bg-white border border-[#FBD5C5]/80 px-3 py-2 text-[12px]">
                        <span className="text-[#71717A]">
                          Déjà payé (acompte) :{" "}
                        </span>
                        <strong className="font-semibold text-emerald-700 tabular-nums">
                          {formatFCFA(computedAmountPaid)}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="invoice-discount"
                  className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                >
                  Remise optionnelle (FCFA)
                </label>
                <input
                  id="invoice-discount"
                  type="number"
                  min="0"
                  step="1"
                  value={discount}
                  onChange={(e) =>
                    setDiscount(Math.max(0, Math.round(Number(e.target.value) || 0)))
                  }
                  className="h-10 w-full sm:w-64 rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D]"
                />
              </div>

              <div>
                <label
                  htmlFor="invoice-notes"
                  className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                >
                  Notes / Conditions de paiement
                </label>
                <textarea
                  id="invoice-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-[#E7E7E9] bg-white p-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D] transition-colors"
                />
              </div>

              {/* Totals Summary Box */}
              <div className="rounded-xl bg-[#FAFAFA] border border-[#E7E7E9] p-4 space-y-2">
                <div className="flex items-center justify-between text-[13px] text-[#71717A]">
                  <span>Sous-total</span>
                  <span className="font-medium text-[#18181B] tabular-nums">
                    {formatFCFA(totals.subtotal)}
                  </span>
                </div>

                {totals.discount > 0 && (
                  <div className="flex items-center justify-between text-[13px] text-[#71717A]">
                    <span>Remise appliquée</span>
                    <span className="font-medium text-emerald-700 tabular-nums">
                      -{formatFCFA(totals.discount)}
                    </span>
                  </div>
                )}

                <div className="pt-2.5 border-t border-[#E7E7E9] flex items-center justify-between">
                  <span className="text-[14px] font-semibold text-[#18181B]">
                    Total en FCFA
                  </span>
                  <span className="text-[17px] font-bold text-[#18181B] tabular-nums">
                    {formatFCFA(totals.total)}
                  </span>
                </div>

                {paymentType === "partial" && (
                  <>
                    <div className="flex items-center justify-between text-[13px] text-emerald-700">
                      <span>Déjà payé</span>
                      <span className="font-medium tabular-nums">
                        {formatFCFA(computedAmountPaid)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-[#FFF1EB] border border-[#FBD5C5] px-3 py-2 text-[#C93B18]">
                      <span className="text-[13px] font-semibold">
                        Reste à payer
                      </span>
                      <span className="text-[16px] font-bold tabular-nums">
                        {formatFCFA(clampedRemaining)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT: Live Printable Invoice Preview */}
          <div
            className={cn(
              "md:col-span-6 2xl:col-span-5 md:sticky md:top-[72px] space-y-3 animate-fade-in-up",
              mobileTab === "form" && "hidden md:block print:block"
            )}
            style={{ animationDelay: "60ms" }}
          >
            <div className="no-print flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-[#F2542D]" />
                <h2 className="text-[14px] font-semibold text-[#18181B]">
                  Aperçu de la facture à imprimer
                </h2>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E7E9] bg-white px-2.5 py-1 text-[12px] font-medium text-[#18181B] hover:bg-[#FAFAFA] transition-colors"
              >
                <Printer className="h-3.5 w-3.5 text-[#71717A]" />
                Imprimer
              </button>
            </div>

            <div className="rounded-2xl border border-[#E7E7E9] bg-[#F4F4F5] p-3 sm:p-4 print:border-0 print:bg-white print:p-0">
              <InvoiceDocument
                number={existingInvoice?.number ?? null}
                subject={subject}
                issueDate={issueDate}
                dueDate={dueDate}
                client={selectedClient}
                items={items}
                discount={discount}
                notes={notes}
                amountPaid={computedAmountPaid}
                status={paymentType === "paid" ? "paid" : "sent"}
                compact
              />
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
