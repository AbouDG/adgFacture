import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Smartphone } from "lucide-react";
import { formatDate, formatFCFA } from "@/lib/format";
import type {
  DashboardInvoice,
  PaymentChannelStat,
} from "@/lib/data/mock-dashboard";

interface OverdueListProps {
  overdueInvoices: DashboardInvoice[];
}

export function OverdueList({ overdueInvoices }: OverdueListProps) {
  return (
    <div className="rounded-xl border border-red-200/80 bg-[#FFFBFB] p-4 sm:p-5 h-full">
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-100 text-red-600">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-[14px] font-semibold text-[#18181B]">
              Factures en retard
            </h2>
            <p className="text-[11.5px] text-[#71717A] tabular-nums">
              {overdueInvoices.length}{" "}
              {overdueInvoices.length === 1 ? "facture" : "factures"} à relancer
            </p>
          </div>
        </div>

        <Link
          href="/invoices?status=overdue"
          className="group text-[12px] font-medium text-red-600 hover:text-red-700 inline-flex items-center gap-0.5 transition-colors"
        >
          Voir tout
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <div className="space-y-2.5">
        {overdueInvoices.length === 0 ? (
          <div className="rounded-lg bg-white border border-red-100/80 p-3 text-[12px] text-[#71717A]">
            Aucune facture en retard. Vos encaissements sont à jour.
          </div>
        ) : (
          overdueInvoices.map((inv) => {
            const balanceDue = inv.total - inv.amountPaid;
            return (
              <div
                key={inv.id}
                className="group rounded-lg bg-white border border-red-100 p-3 flex items-center justify-between gap-3 hover:border-red-200 hover:-translate-y-[1px] hover:shadow-sm transition-all duration-200 ease-out"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[12.5px] font-semibold text-[#18181B]">
                      {inv.clientCompany}
                    </span>
                    {inv.daysOverdue !== undefined && (
                      <span className="shrink-0 rounded-full bg-red-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-red-700 border border-red-200/70">
                        +{inv.daysOverdue} j
                      </span>
                    )}
                  </div>
                  <p className="text-[11.5px] text-[#71717A] mt-0.5 tabular-nums">
                    {inv.number ?? "Brouillon"} • {formatDate(inv.dueDate)}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-[13px] font-semibold text-red-700 tabular-nums">
                    {formatFCFA(balanceDue)}
                  </p>
                  <Link
                    href={`/invoices/${inv.id}`}
                    className="text-[11px] font-medium text-[#71717A] hover:text-[#F2542D] transition-colors"
                  >
                    Relancer →
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function PaymentChannelsCard({
  channels,
}: {
  channels: PaymentChannelStat[];
}) {
  return (
    <section
      aria-label="Modes d'encaissement"
      className="rounded-xl border border-[#E7E7E9] bg-white p-3.5 sm:p-4 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF1EB] text-[#F2542D]">
            <Smartphone className="h-3.5 w-3.5" />
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <h3 className="text-[13.5px] font-semibold text-[#18181B]">
              Modes d&apos;encaissement
            </h3>
            <span className="text-[11.5px] text-[#71717A]">
              Répartition des paiements reçus
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {channels.map((channel) => (
          <div
            key={channel.method}
            className="rounded-lg border border-[#E7E7E9] bg-[#FAFAFA] px-3 py-2.5 space-y-1.5 min-w-0"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#52525B] truncate">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: channel.color }}
                />
                <span className="truncate">{channel.label}</span>
              </span>
              <span className="shrink-0 rounded-full bg-white border border-[#E7E7E9] px-1.5 py-0.2 text-[10.5px] font-semibold text-[#52525B] tabular-nums">
                {channel.percentage} %
              </span>
            </div>

            <p className="text-[14px] xl:text-[15px] font-semibold text-[#18181B] tabular-nums truncate">
              {formatFCFA(channel.amount)}
            </p>

            <div className="h-1.5 w-full rounded-full bg-[#ECECEF] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${channel.percentage}%`,
                  backgroundColor: channel.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
