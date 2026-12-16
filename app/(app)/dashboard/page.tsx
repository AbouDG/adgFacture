"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChevronRight,
  Clock,
  CheckCircle2,
  FileText,
  Plus,
  UserPlus,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import {
  OverdueList,
  PaymentChannelsCard,
} from "@/components/dashboard/overdue-list";
import { RecentInvoices } from "@/components/dashboard/recent-invoices";
import {
  PeriodSelector,
  type DateRangeValue,
} from "@/components/dashboard/period-selector";
import { Button } from "@/components/ui/button";
import { formatFCFA } from "@/lib/format";
import type {
  DashboardInvoice,
  MonthlyRevenuePoint,
  PaymentChannelStat,
  PaymentMethod,
} from "@/lib/data/mock-dashboard";
import {
  getEffectiveStatus,
  getInvoiceTotals,
  getTodayISO,
  useMockStore,
} from "@/lib/data/mock-store";

const CHANNEL_META: Record<
  PaymentMethod,
  { label: string; color: string }
> = {
  wave: { label: "Wave Business", color: "#1DA1F2" },
  orange_money: { label: "Orange Money", color: "#FF7900" },
  bank_transfer: { label: "Virement bancaire", color: "#18181B" },
  cash: { label: "Espèces", color: "#71717A" },
};

const SHORT_MONTHS = [
  "Jan",
  "Fév",
  "Mar",
  "Avr",
  "Mai",
  "Juin",
  "Juil",
  "Août",
  "Sep",
  "Oct",
  "Nov",
  "Déc",
];

const FULL_MONTHS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeRange, setActiveRange] = useState<DateRangeValue | null>(null);
  const [activeRangeLabel, setActiveRangeLabel] = useState<string | null>(null);
  const { invoices, payments, company, getClientById } = useMockStore();

  const handlePeriodChange = useCallback(
    (range: DateRangeValue | null, label: string | null) => {
      setActiveRange(range);
      setActiveRangeLabel(label);
    },
    []
  );

  const dashboardInvoices: DashboardInvoice[] = useMemo(() => {
    const today = getTodayISO();
    return invoices.map((inv) => {
      const client = getClientById(inv.clientId);
      const totals = getInvoiceTotals(inv);
      const status = getEffectiveStatus(inv);

      let daysOverdue: number | undefined;
      if (status === "overdue") {
        const diffMs =
          new Date(`${today}T12:00:00Z`).getTime() -
          new Date(`${inv.dueDate}T12:00:00Z`).getTime();
        daysOverdue = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
      }

      return {
        id: inv.id,
        number: inv.number,
        subject: inv.subject,
        clientName: client?.name ?? "Client",
        clientCompany: client?.company || client?.name || "Client",
        clientCity: client?.city ?? "Dakar",
        clientPhone: client?.phone ?? "",
        issueDate: inv.issueDate,
        dueDate: inv.dueDate,
        total: totals.total,
        amountPaid: inv.amountPaid,
        status,
        lastPaymentMethod: inv.lastPaymentMethod,
        daysOverdue,
      };
    });
  }, [invoices, getClientById]);

  const periodInvoices = useMemo(() => {
    if (!activeRange) return dashboardInvoices;
    return dashboardInvoices.filter(
      (inv) =>
        inv.issueDate >= activeRange.from && inv.issueDate <= activeRange.to
    );
  }, [dashboardInvoices, activeRange]);

  const periodPayments = useMemo(() => {
    if (!activeRange) return payments;
    return payments.filter(
      (pay) => pay.paidOn >= activeRange.from && pay.paidOn <= activeRange.to
    );
  }, [payments, activeRange]);

  const globalOverdue = useMemo(() => {
    let totalOverdue = 0;
    let overdueCount = 0;
    for (const inv of dashboardInvoices) {
      const remaining = Math.max(0, inv.total - inv.amountPaid);
      if (inv.status === "overdue" && remaining > 0) {
        totalOverdue += remaining;
        overdueCount += 1;
      }
    }
    return { totalOverdue, overdueCount };
  }, [dashboardInvoices]);

  const summary = useMemo(() => {
    let totalInvoiced = 0;
    let totalPaid = 0;
    let totalPending = 0;
    let pendingCount = 0;
    let totalOverdue = 0;
    let overdueCount = 0;

    for (const inv of periodInvoices) {
      if (inv.status !== "draft") {
        totalInvoiced += inv.total;
      }
      totalPaid += inv.amountPaid;

      const remaining = Math.max(0, inv.total - inv.amountPaid);
      if (inv.status === "sent" && remaining > 0) {
        totalPending += remaining;
        pendingCount += 1;
      }
      if (inv.status === "overdue" && remaining > 0) {
        totalOverdue += remaining;
        overdueCount += 1;
      }
    }

    const collectionRate =
      totalInvoiced > 0 ? Math.round((totalPaid / totalInvoiced) * 100) : 0;

    return {
      totalInvoicesCount: periodInvoices.length,
      totalInvoiced,
      totalPaid,
      collectionRate,
      totalPending,
      pendingCount,
      totalOverdue,
      overdueCount,
    };
  }, [periodInvoices]);

  const monthlyRevenue: MonthlyRevenuePoint[] = useMemo(() => {
    const now = new Date();
    const buckets: { key: string; month: string; fullMonth: string; facture: number; encaisse: number }[] = [];

    for (let offset = 11; offset >= 0; offset -= 1) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth();
      const key = `${y}-${String(m + 1).padStart(2, "0")}`;
      buckets.push({
        key,
        month: SHORT_MONTHS[m],
        fullMonth: `${FULL_MONTHS[m]} ${y}`,
        facture: 0,
        encaisse: 0,
      });
    }

    const bucketMap = new Map(buckets.map((b) => [b.key, b]));

    for (const inv of dashboardInvoices) {
      if (inv.status === "draft") continue;
      const monthKey = inv.issueDate.slice(0, 7);
      const b = bucketMap.get(monthKey);
      if (b) {
        b.facture += inv.total;
        if (payments.length === 0) {
          b.encaisse += inv.amountPaid;
        }
      }
    }

    for (const pay of payments) {
      const monthKey = pay.paidOn.slice(0, 7);
      const b = bucketMap.get(monthKey);
      if (b) {
        b.encaisse += pay.amount;
      }
    }

    return buckets.map(({ month, fullMonth, facture, encaisse }) => ({
      month,
      fullMonth,
      facture,
      encaisse,
    }));
  }, [dashboardInvoices, payments]);

  const paymentChannels: PaymentChannelStat[] = useMemo(() => {
    const sums: Record<PaymentMethod, number> = {
      wave: 0,
      orange_money: 0,
      bank_transfer: 0,
      cash: 0,
    };

    for (const pay of periodPayments) {
      sums[pay.method] = (sums[pay.method] ?? 0) + pay.amount;
    }

    const total = Object.values(sums).reduce((a, b) => a + b, 0);

    return (Object.keys(CHANNEL_META) as PaymentMethod[]).map((method) => ({
      method,
      label: CHANNEL_META[method].label,
      color: CHANNEL_META[method].color,
      amount: sums[method],
      percentage: total > 0 ? Math.round((sums[method] / total) * 100) : 0,
    }));
  }, [periodPayments]);

  const overdueInvoices = useMemo(
    () => periodInvoices.filter((inv) => inv.status === "overdue"),
    [periodInvoices]
  );

  return (
    <AppShell searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="space-y-5">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[20px] font-semibold tracking-tight text-[#18181B]">
                Tableau de bord
              </h1>
              <span className="inline-flex items-center rounded-md bg-[#F4F4F5] px-2 py-0.5 text-[11px] font-medium text-[#71717A] border border-[#E7E7E9]">
                {company.name}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[#71717A]">
              Suivez vos factures en FCFA, vos encaissements Wave / Orange Money et vos échéances.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link href="/clients">
              <Button variant="secondary" size="md">
                <UserPlus className="h-4 w-4 text-[#71717A]" />
                Nouveau client
              </Button>
            </Link>
            <Link href="/invoices/new">
              <Button variant="primary" size="md">
                <Plus className="h-4 w-4" />
                Nouvelle facture
              </Button>
            </Link>
          </div>
        </div>

        {/* Soft Peach Accent Banner */}
        {globalOverdue.overdueCount > 0 ? (
          <Link
            href="/invoices?status=overdue"
            className="animate-fade-in-up group flex items-center justify-between gap-3 rounded-xl bg-[#FFF1EB] border border-[#FBD5C5] px-4 py-2.5 transition-all duration-200 hover:bg-[#FFE9DF] hover:-translate-y-[1px] hover:shadow-sm"
          >
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <AlertCircle className="h-4 w-4 text-[#F2542D] shrink-0 mt-0.5 sm:mt-0 transition-transform duration-200 group-hover:scale-110" />
              <p className="text-[12.5px] sm:text-[13px] font-medium text-[#C93B18] leading-snug">
                <span className="font-semibold">
                  {globalOverdue.overdueCount}{" "}
                  {globalOverdue.overdueCount > 1
                    ? "factures en retard"
                    : "facture en retard"}
                </span>{" "}
                pour un total de{" "}
                <span className="font-semibold tabular-nums">
                  {formatFCFA(globalOverdue.totalOverdue)}
                </span>{" "}
                — Relancez vos clients avec le lien de paiement sécurisé.
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#F2542D] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        ) : dashboardInvoices.length === 0 ? (
          <Link
            href="/clients"
            className="animate-fade-in-up group flex items-center justify-between gap-3 rounded-xl bg-[#FFF1EB] border border-[#FBD5C5] px-4 py-2.5 transition-all duration-200 hover:bg-[#FFE9DF]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Plus className="h-4 w-4 text-[#F2542D] shrink-0" />
              <p className="text-[12.5px] sm:text-[13px] font-medium text-[#C93B18] leading-snug">
                Bienvenue sur <strong>IziFacture</strong> ! Commencez par ajouter un client puis créez votre première facture en FCFA.
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#F2542D] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        ) : null}

        {/* Date / Period Dropdown + Months + Visual Calendar */}
        <PeriodSelector
          invoicesCount={summary.totalInvoicesCount}
          onChange={handlePeriodChange}
        />

        {/* 4 Stat Cards (compact single row on md+) */}
        <section
          aria-label="Indicateurs clés"
          style={{ animationDelay: "60ms" }}
          className="animate-fade-in-up grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3"
        >
          <StatCard
            title="Montant facturé"
            value={formatFCFA(summary.totalInvoiced)}
            badge={`${summary.totalInvoicesCount} ${summary.totalInvoicesCount === 1 ? "facture" : "factures"}`}
            subtitle="Émises hors brouillons"
            icon={FileText}
            tone="brand"
          />

          <StatCard
            title="Montant encaissé"
            value={formatFCFA(summary.totalPaid)}
            badge={`${summary.collectionRate} % recouvert`}
            subtitle="Wave, OM, virement & espèces"
            icon={CheckCircle2}
            tone="success"
          />

          <StatCard
            title="En attente"
            value={formatFCFA(summary.totalPending)}
            badge={`${summary.pendingCount} ${summary.pendingCount === 1 ? "facture" : "factures"}`}
            subtitle="Envoyées non échues"
            icon={Clock}
            tone="warning"
          />

          <StatCard
            title="Montant en retard"
            value={formatFCFA(summary.totalOverdue)}
            badge={`${summary.overdueCount} ${summary.overdueCount === 1 ? "échue" : "échues"}`}
            subtitle="Échéance dépassée"
            icon={AlertCircle}
            tone="danger"
          />
        </section>

        {/* Analytics & Overdue Row */}
        <section
          style={{ animationDelay: "120ms" }}
          className="animate-fade-in-up grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch"
        >
          <div className="xl:col-span-8">
            <RevenueChart data={monthlyRevenue} />
          </div>
          <div className="xl:col-span-4">
            <OverdueList overdueInvoices={overdueInvoices} />
          </div>
        </section>

        {/* Payment Channels (4 columns on single row) */}
        <div style={{ animationDelay: "150ms" }} className="animate-fade-in-up">
          <PaymentChannelsCard channels={paymentChannels} />
        </div>

        {/* Recent Invoices Table */}
        <div style={{ animationDelay: "180ms" }} className="animate-fade-in-up">
          <RecentInvoices
            invoices={periodInvoices}
            externalSearch={searchQuery}
            periodLabel={activeRangeLabel}
          />
        </div>
      </div>
    </AppShell>
  );
}
