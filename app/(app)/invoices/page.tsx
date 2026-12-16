"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Download,
  Eye,
  FileText,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/invoices/status-badge";
import { cn } from "@/lib/utils";
import { formatDate, formatFCFA, getInitials } from "@/lib/format";
import {
  getEffectiveStatus,
  getInvoiceTotals,
  useMockStore,
} from "@/lib/data/mock-store";
import {
  canDownloadInvoicePdf,
  downloadPaidInvoicePdf,
} from "@/lib/pdf/download-invoice-pdf";
import type { EffectiveInvoiceStatus } from "@/lib/data/mock-dashboard";

type FilterTab = "all" | EffectiveInvoiceStatus;

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "draft", label: "Brouillons" },
  { key: "sent", label: "Envoyées" },
  { key: "paid", label: "Payées" },
  { key: "overdue", label: "En retard" },
];

function InvoicesListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { invoices, company, getClientById } = useMockStore();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const initialStatus = searchParams.get("status");
  const validInitial: FilterTab =
    initialStatus === "draft" ||
    initialStatus === "sent" ||
    initialStatus === "paid" ||
    initialStatus === "overdue"
      ? initialStatus
      : "all";

  const [statusFilter, setStatusFilter] = useState<FilterTab>(validInitial);
  const [clientSearch, setClientSearch] = useState("");
  const [topSearch, setTopSearch] = useState("");

  useEffect(() => {
    setStatusFilter(validInitial);
  }, [validInitial]);

  const enrichedInvoices = useMemo(() => {
    return invoices.map((inv) => {
      const client = getClientById(inv.clientId);
      const totals = getInvoiceTotals(inv);
      const effectiveStatus = getEffectiveStatus(inv);
      return {
        inv,
        clientName: client?.name ?? "Client inconnu",
        clientCompany: client?.company || client?.name || "Client inconnu",
        clientCity: client?.city ?? "—",
        total: totals.total,
        effectiveStatus,
      };
    });
  }, [invoices, getClientById]);

  const counts = useMemo(() => {
    const map: Record<FilterTab, number> = {
      all: enrichedInvoices.length,
      draft: 0,
      sent: 0,
      paid: 0,
      overdue: 0,
    };
    for (const item of enrichedInvoices) {
      map[item.effectiveStatus] += 1;
    }
    return map;
  }, [enrichedInvoices]);

  const query = (topSearch || clientSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return enrichedInvoices.filter((row) => {
      if (statusFilter !== "all" && row.effectiveStatus !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        row.clientCompany.toLowerCase().includes(query) ||
        row.clientName.toLowerCase().includes(query) ||
        (row.inv.number ?? "brouillon").toLowerCase().includes(query) ||
        row.inv.subject.toLowerCase().includes(query)
      );
    });
  }, [enrichedInvoices, statusFilter, query]);

  const totalFilteredAmount = useMemo(
    () => filtered.reduce((sum, row) => sum + row.total, 0),
    [filtered]
  );

  return (
    <AppShell searchQuery={topSearch} onSearchChange={setTopSearch}>
      <div className="space-y-5">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-[20px] font-semibold tracking-tight text-[#18181B]">
                Factures
              </h1>
              <span className="rounded-full bg-[#F4F4F5] border border-[#E7E7E9] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#52525B] tabular-nums">
                {enrichedInvoices.length}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[#71717A]">
              Consultez, filtrez par statut et ouvrez le détail de chaque facture en FCFA.
            </p>
          </div>

          <Link href="/invoices/new" className="shrink-0">
            <Button variant="primary" size="md">
              <Plus className="h-4 w-4" />
              Nouvelle facture
            </Button>
          </Link>
        </div>

        {/* Filters & Search Card */}
        <div className="animate-fade-in-up rounded-xl border border-[#E7E7E9] bg-white overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E7E7E9] flex flex-col gap-3.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Status Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {FILTER_TABS.map((tab) => {
                  const active = statusFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-all duration-150 active:scale-95",
                        active
                          ? "bg-[#18181B] text-white shadow-sm"
                          : "bg-[#F4F4F5] text-[#71717A] hover:text-[#18181B] hover:bg-[#E7E7E9]/70"
                      )}
                    >
                      {tab.label}
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.2 text-[11px] tabular-nums",
                          active
                            ? "bg-white/20 text-white"
                            : "bg-white text-[#71717A]"
                        )}
                      >
                        {counts[tab.key]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search by client name */}
              <div className="relative w-full md:w-72 shrink-0">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#A1A1AA]" />
                <input
                  id="invoices-client-search"
                  name="invoices-client-search"
                  type="search"
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  placeholder="Rechercher par nom de client..."
                  aria-label="Rechercher une facture par nom de client"
                  className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-[#FAFAFA] pl-9 pr-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#71717A]">
              <span>
                <strong className="font-semibold text-[#18181B] tabular-nums">
                  {filtered.length}
                </strong>{" "}
                {filtered.length > 1 ? "factures affichées" : "facture affichée"}
              </span>
              <span className="tabular-nums">
                Total affiché :{" "}
                <strong className="font-semibold text-[#18181B]">
                  {formatFCFA(totalFilteredAmount)}
                </strong>
              </span>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-14 px-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#71717A]">
                <FileText className="h-5 w-5" />
              </div>
              <p className="mt-3 text-[14px] font-semibold text-[#18181B]">
                Aucune facture correspondante
              </p>
              <p className="mt-1 text-[13px] text-[#71717A]">
                Modifiez votre recherche ou créez une nouvelle facture.
              </p>
              <div className="mt-4">
                <Link href="/invoices/new">
                  <Button variant="primary" size="sm">
                    <Plus className="h-3.5 w-3.5" />
                    Créer une facture
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Zebra Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E7E7E9] bg-[#F4F4F5] text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                      <th className="py-3 pl-4 pr-2.5">Facture</th>
                      <th className="py-3 px-2.5">Client</th>
                      <th className="py-3 px-2.5 hidden xl:table-cell">Émission</th>
                      <th className="py-3 px-2.5">Échéance</th>
                      <th className="py-3 px-2.5 text-right">Montant</th>
                      <th className="py-3 px-2.5">Statut</th>
                      <th className="py-3 pl-2.5 pr-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECECEF] text-[13px]">
                    {filtered.map(
                      ({
                        inv,
                        clientCompany,
                        clientName,
                        clientCity,
                        total,
                        effectiveStatus,
                      }) => {
                        const isPartial =
                          inv.amountPaid > 0 && inv.amountPaid < total;

                        return (
                          <tr
                            key={inv.id}
                            onClick={() => router.push(`/invoices/${inv.id}`)}
                            className="group cursor-pointer odd:bg-white even:bg-[#F7F7F9] hover:bg-[#FFF1EB]/65 transition-colors duration-150"
                          >
                            <td className="py-3 pl-4 pr-2.5 align-middle">
                              <span className="font-semibold text-[#18181B] group-hover:text-[#F2542D] tabular-nums whitespace-nowrap transition-colors">
                                {inv.number ?? "Brouillon"}
                              </span>
                              <span className="block text-[12px] text-[#71717A] truncate max-w-[165px] 2xl:max-w-[240px]">
                                {inv.subject}
                              </span>
                            </td>

                            <td className="py-3 px-2.5 align-middle">
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-[#18181B] border border-[#E2E2E6]">
                                  {getInitials(clientCompany)}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-medium text-[#18181B] truncate max-w-[150px] 2xl:max-w-[200px]">
                                    {clientCompany}
                                  </p>
                                  <p className="text-[11.5px] text-[#71717A] truncate max-w-[150px] 2xl:max-w-[200px]">
                                    {clientName} • {clientCity}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-2.5 align-middle text-[#71717A] tabular-nums whitespace-nowrap hidden xl:table-cell">
                              {formatDate(inv.issueDate)}
                            </td>

                            <td className="py-3 px-2.5 align-middle tabular-nums whitespace-nowrap">
                              <span
                                className={cn(
                                  effectiveStatus === "overdue"
                                    ? "font-medium text-red-600"
                                    : "text-[#71717A]"
                                )}
                              >
                                {formatDate(inv.dueDate)}
                              </span>
                            </td>

                            <td className="py-3 px-2.5 align-middle text-right whitespace-nowrap">
                              <span className="font-semibold text-[#18181B] tabular-nums">
                                {formatFCFA(total)}
                              </span>
                              {effectiveStatus !== "draft" &&
                                total - inv.amountPaid > 0 && (
                                  <span
                                    className={cn(
                                      "block text-[11px] font-medium tabular-nums mt-0.5",
                                      effectiveStatus === "overdue"
                                        ? "text-red-600"
                                        : "text-[#C93B18]"
                                    )}
                                  >
                                    Reste : {formatFCFA(total - inv.amountPaid)}
                                  </span>
                                )}
                            </td>

                            <td className="py-3 px-2.5 align-middle">
                              <div className="flex flex-wrap items-center gap-1">
                                <StatusBadge status={effectiveStatus} />
                                {isPartial && (
                                  <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200/80 px-2 py-0.5 text-[10.5px] font-medium text-amber-700">
                                    Partiel
                                  </span>
                                )}
                              </div>
                            </td>

                            <td
                              className="py-3 pl-2.5 pr-4 align-middle text-right whitespace-nowrap"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1">
                                <Link
                                  href={`/invoices/${inv.id}`}
                                  aria-label={`Voir ${inv.number ?? "brouillon"}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#71717A] hover:bg-white hover:border-[#E7E7E9] hover:text-[#18181B] hover:scale-105 active:scale-95 transition-all duration-150"
                                >
                                  <Eye className="h-4 w-4" />
                                </Link>
                                {canDownloadInvoicePdf(inv) && (
                                  <button
                                    type="button"
                                    disabled={downloadingId === inv.id}
                                    onClick={async () => {
                                      setDownloadingId(inv.id);
                                      try {
                                        await downloadPaidInvoicePdf(
                                          inv,
                                          getClientById(inv.clientId),
                                          company
                                        );
                                      } finally {
                                        setDownloadingId(null);
                                      }
                                    }}
                                    title="Télécharger la facture en PDF"
                                    aria-label={`Télécharger le PDF de ${inv.number ?? inv.id}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#F2542D] hover:bg-[#FFF1EB] hover:border-[#FBD5C5] hover:scale-105 active:scale-95 disabled:opacity-50 transition-all duration-150"
                                  >
                                    {downloadingId === inv.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Download className="h-4 w-4" />
                                    )}
                                  </button>
                                )}
                                {effectiveStatus !== "paid" ? (
                                  <Link
                                    href={`/invoices/${inv.id}/edit`}
                                    aria-label={`Modifier ${inv.number ?? "brouillon"}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#71717A] hover:bg-white hover:border-[#E7E7E9] hover:text-[#18181B] hover:scale-105 active:scale-95 transition-all duration-150"
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Link>
                                ) : (
                                  <span
                                    title="Facture payée — non modifiable"
                                    aria-label="Facture payée non modifiable"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-emerald-600/70"
                                  >
                                    <Lock className="h-3.5 w-3.5" />
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List (zebra-striped) */}
              <div className="md:hidden divide-y divide-[#ECECEF]">
                {filtered.map(
                  ({
                    inv,
                    clientCompany,
                    total,
                    effectiveStatus,
                  }) => {
                    const isPartial =
                      inv.amountPaid > 0 && inv.amountPaid < total;

                    return (
                      <Link
                        key={inv.id}
                        href={`/invoices/${inv.id}`}
                        className="block p-4 odd:bg-white even:bg-[#F7F7F9] hover:bg-[#FFF1EB]/65 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[13px] font-semibold text-[#18181B] tabular-nums">
                                {inv.number ?? "Brouillon"}
                              </span>
                              <StatusBadge status={effectiveStatus} />
                              {isPartial && (
                                <span className="rounded-full bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                                  Partiel
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-[13px] font-medium text-[#18181B] truncate">
                              {clientCompany}
                            </p>
                            <p className="text-[12px] text-[#71717A] truncate">
                              {inv.subject}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-[14px] font-semibold text-[#18181B] tabular-nums">
                              {formatFCFA(total)}
                            </p>
                            {effectiveStatus !== "draft" &&
                              total - inv.amountPaid > 0 && (
                                <p
                                  className={cn(
                                    "text-[11px] font-medium tabular-nums",
                                    effectiveStatus === "overdue"
                                      ? "text-red-600"
                                      : "text-[#C93B18]"
                                  )}
                                >
                                  Reste : {formatFCFA(total - inv.amountPaid)}
                                </p>
                              )}
                          </div>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between text-[11.5px] text-[#71717A] tabular-nums">
                          <span>Émise le {formatDate(inv.issueDate)}</span>
                          <span
                            className={cn(
                              effectiveStatus === "overdue" &&
                                "text-red-600 font-medium"
                            )}
                          >
                            Échéance {formatDate(inv.dueDate)}
                          </span>
                        </div>
                      </Link>
                    );
                  }
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}

export default function InvoicesPage() {
  return (
    <Suspense
      fallback={
        <AppShell>
          <div className="py-12 text-center text-[13px] text-[#71717A]">
            Chargement des factures...
          </div>
        </AppShell>
      }
    >
      <InvoicesListContent />
    </Suspense>
  );
}
