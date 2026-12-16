"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  Eye,
  FileText,
  Loader2,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate, formatFCFA, getInitials } from "@/lib/format";
import { StatusBadge } from "@/components/invoices/status-badge";
import { useMockStore } from "@/lib/data/mock-store";
import { downloadPaidInvoicePdf } from "@/lib/pdf/download-invoice-pdf";
import type {
  DashboardInvoice,
  EffectiveInvoiceStatus,
} from "@/lib/data/mock-dashboard";

interface RecentInvoicesProps {
  invoices: DashboardInvoice[];
  externalSearch?: string;
  periodLabel?: string | null;
}

type FilterTab = "all" | EffectiveInvoiceStatus;

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "paid", label: "Payées" },
  { key: "sent", label: "Envoyées" },
  { key: "draft", label: "Brouillons" },
  { key: "overdue", label: "En retard" },
];

export function RecentInvoices({
  invoices,
  externalSearch = "",
  periodLabel,
}: RecentInvoicesProps) {
  const [statusFilter, setStatusFilter] = useState<FilterTab>("all");
  const [localSearch, setLocalSearch] = useState("");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const { getInvoiceById, getClientById, company } = useMockStore();

  const combinedQuery = (externalSearch || localSearch).trim().toLowerCase();

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (statusFilter !== "all" && inv.status !== statusFilter) {
        return false;
      }
      if (!combinedQuery) return true;
      return (
        (inv.number ?? "brouillon").toLowerCase().includes(combinedQuery) ||
        inv.clientCompany.toLowerCase().includes(combinedQuery) ||
        inv.clientName.toLowerCase().includes(combinedQuery) ||
        inv.subject.toLowerCase().includes(combinedQuery)
      );
    });
  }, [invoices, statusFilter, combinedQuery]);

  const counts = useMemo(() => {
    const map: Record<FilterTab, number> = {
      all: invoices.length,
      paid: 0,
      sent: 0,
      draft: 0,
      overdue: 0,
    };
    for (const inv of invoices) {
      map[inv.status] += 1;
    }
    return map;
  }, [invoices]);

  return (
    <section className="rounded-xl border border-[#E7E7E9] bg-white overflow-hidden">
      {/* Header & Filters */}
      <div className="p-4 sm:p-5 border-b border-[#E7E7E9] flex flex-col gap-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-[#18181B]">
              {periodLabel ? "Factures de la période" : "Dernières factures"}
            </h2>
            <p className="text-[12.5px] text-[#71717A] mt-0.5">
              {periodLabel
                ? `Période sélectionnée : ${periodLabel}`
                : "Suivi des factures récentes, paiements partiels et échéances"}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Compact search on mobile/tablet or direct table filter */}
            <div className="relative flex-1 sm:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#A1A1AA]" />
              <input
                id="dashboard-invoices-search"
                name="dashboard-invoices-search"
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filtrer par client ou n°..."
                aria-label="Filtrer les factures"
                className="h-8 w-full rounded-lg border border-[#E7E7E9] bg-[#FAFAFA] pl-8 pr-3 text-[12.5px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D] focus:bg-white transition-colors"
              />
            </div>

            <Link
              href="/invoices"
              className="group inline-flex h-8 items-center gap-1 rounded-lg border border-[#E7E7E9] bg-white px-3 text-[12.5px] font-medium text-[#18181B] hover:bg-[#FAFAFA] hover:border-[#D4D4D8] active:scale-[0.98] transition-all duration-150 shrink-0"
            >
              Tout voir
              <ArrowRight className="h-3.5 w-3.5 text-[#71717A] transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Status Pill Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-all duration-150 active:scale-95",
                  active
                    ? "bg-[#18181B] text-white shadow-sm"
                    : "bg-[#F4F4F5] text-[#71717A] hover:text-[#18181B] hover:bg-[#E7E7E9]/70"
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 text-[10.5px] tabular-nums",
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
      </div>

      {/* Empty state */}
      {filteredInvoices.length === 0 ? (
        <div className="py-12 px-4 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#71717A]">
            <FileText className="h-5 w-5" />
          </div>
          <p className="mt-3 text-[14px] font-medium text-[#18181B]">
            Aucune facture trouvée
          </p>
          <p className="mt-1 text-[12.5px] text-[#71717A]">
            Modifiez vos critères de recherche ou créez une nouvelle facture.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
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
                {filteredInvoices.map((inv) => {
                  const isPartial =
                    inv.amountPaid > 0 && inv.amountPaid < inv.total;

                  return (
                    <tr
                      key={inv.id}
                      className="group odd:bg-white even:bg-[#F7F7F9] hover:bg-[#FFF1EB]/65 transition-colors duration-150"
                    >
                      <td className="py-3 pl-4 pr-2.5 align-middle">
                        <Link
                          href={`/invoices/${inv.id}`}
                          className="block group-hover:text-[#F2542D] transition-colors"
                        >
                          <span className="font-semibold text-[#18181B] group-hover:text-[#F2542D] tabular-nums whitespace-nowrap">
                            {inv.number ?? "Brouillon"}
                          </span>
                          <span className="block text-[12px] text-[#71717A] truncate max-w-[165px] 2xl:max-w-[230px]">
                            {inv.subject}
                          </span>
                        </Link>
                      </td>

                      <td className="py-3 px-2.5 align-middle">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-[#18181B] border border-[#E2E2E6] shadow-[0_1px_1px_rgba(0,0,0,0.03)]">
                            {getInitials(inv.clientCompany)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-[#18181B] truncate max-w-[155px] 2xl:max-w-[200px]">
                              {inv.clientCompany}
                            </p>
                            <p className="text-[11.5px] text-[#71717A] truncate max-w-[155px] 2xl:max-w-[200px]">
                              {inv.clientName} • {inv.clientCity}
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
                            inv.status === "overdue"
                              ? "font-medium text-red-600"
                              : "text-[#71717A]"
                          )}
                        >
                          {formatDate(inv.dueDate)}
                        </span>
                      </td>

                      <td className="py-3 px-2.5 align-middle text-right whitespace-nowrap">
                        <span className="font-semibold text-[#18181B] tabular-nums">
                          {formatFCFA(inv.total)}
                        </span>
                        {inv.status !== "draft" &&
                          inv.total - inv.amountPaid > 0 && (
                            <span
                              className={cn(
                                "block text-[11px] font-medium tabular-nums mt-0.5",
                                inv.status === "overdue"
                                  ? "text-red-600"
                                  : "text-[#C93B18]"
                              )}
                            >
                              Reste : {formatFCFA(inv.total - inv.amountPaid)}
                            </span>
                          )}
                      </td>

                      <td className="py-3 px-2.5 align-middle">
                        <div className="flex flex-wrap items-center gap-1">
                          <StatusBadge status={inv.status} />
                          {isPartial && (
                            <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200/80 px-2 py-0.5 text-[10.5px] font-medium text-amber-700">
                              Partiel
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 pl-2.5 pr-4 align-middle text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/invoices/${inv.id}`}
                            aria-label={`Voir la facture ${inv.number ?? inv.id}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#71717A] hover:bg-white hover:border-[#E7E7E9] hover:text-[#18181B] hover:scale-105 active:scale-95 transition-all duration-150"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          {inv.status === "paid" ||
                          (inv.status !== "draft" && inv.amountPaid > 0) ? (
                            <button
                              type="button"
                              disabled={downloadingId === inv.id}
                              onClick={async () => {
                                const record = getInvoiceById(inv.id);
                                if (!record) return;
                                setDownloadingId(inv.id);
                                try {
                                  await downloadPaidInvoicePdf(
                                    record,
                                    getClientById(record.clientId),
                                    company
                                  );
                                } finally {
                                  setDownloadingId(null);
                                }
                              }}
                              aria-label={`Télécharger le PDF de ${inv.number ?? inv.id}`}
                              title="Télécharger la facture en PDF"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#F2542D] hover:bg-[#FFF1EB] hover:border-[#FBD5C5] hover:scale-105 active:scale-95 disabled:opacity-50 transition-all duration-150"
                            >
                              {downloadingId === inv.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Download className="h-4 w-4" />
                              )}
                            </button>
                          ) : (
                            <span
                              title="PDF disponible après paiement total ou partiel"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#D4D4D8] cursor-not-allowed"
                            >
                              <Download className="h-4 w-4" />
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-[#ECECEF]">
            {filteredInvoices.map((inv) => {
              const isPartial =
                inv.amountPaid > 0 && inv.amountPaid < inv.total;

              return (
                <Link
                  key={inv.id}
                  href={`/invoices/${inv.id}`}
                  className="block p-4 odd:bg-white even:bg-[#F7F7F9] hover:bg-[#FFF1EB]/65 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold text-[#18181B] tabular-nums">
                          {inv.number ?? "Brouillon"}
                        </span>
                        <StatusBadge status={inv.status} />
                        {isPartial && (
                          <span className="rounded-full bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                            Partiel
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[13px] font-medium text-[#18181B] truncate">
                        {inv.clientCompany}
                      </p>
                      <p className="text-[12px] text-[#71717A] truncate">
                        {inv.subject}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-[14px] font-semibold text-[#18181B] tabular-nums">
                        {formatFCFA(inv.total)}
                      </p>
                      {inv.status !== "draft" &&
                        inv.total - inv.amountPaid > 0 && (
                          <p
                            className={cn(
                              "text-[11px] font-medium tabular-nums",
                              inv.status === "overdue"
                                ? "text-red-600"
                                : "text-[#C93B18]"
                            )}
                          >
                            Reste : {formatFCFA(inv.total - inv.amountPaid)}
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-[11.5px] text-[#71717A] tabular-nums">
                    <span>Émise le {formatDate(inv.issueDate)}</span>
                    <span
                      className={cn(
                        inv.status === "overdue" && "text-red-600 font-medium"
                      )}
                    >
                      Échéance {formatDate(inv.dueDate)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
