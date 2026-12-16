"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { formatFCFA, formatFCFACompact } from "@/lib/format";
import type { MonthlyRevenuePoint } from "@/lib/data/mock-dashboard";

interface RevenueChartProps {
  data: MonthlyRevenuePoint[];
}

interface TooltipPayloadItem {
  dataKey?: string;
  value?: number;
  payload?: MonthlyRevenuePoint;
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-xl bg-[#1F1F1F] px-3.5 py-2.5 text-white shadow-xl border border-[#343436]">
      <p className="text-[12px] font-semibold text-zinc-200 mb-1.5">
        {point.fullMonth}
      </p>
      <div className="space-y-1 text-[12px]">
        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-1.5 text-zinc-300">
            <span className="h-2 w-2 rounded-full bg-[#D4D4D8]" />
            Facturé
          </span>
          <span className="font-semibold tabular-nums">
            {formatFCFA(point.facture)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-1.5 text-zinc-300">
            <span className="h-2 w-2 rounded-full bg-[#F2542D]" />
            Encaissé
          </span>
          <span className="font-semibold text-[#FF8C6E] tabular-nums">
            {formatFCFA(point.encaisse)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function RevenueChart({ data }: RevenueChartProps) {
  const [period, setPeriod] = useState<"6m" | "12m">("6m");

  const visibleData = period === "6m" ? data.slice(-6) : data;
  const totalInvoicedPeriod = visibleData.reduce((s, d) => s + d.facture, 0);
  const totalCollectedPeriod = visibleData.reduce((s, d) => s + d.encaisse, 0);

  return (
    <div className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[15px] font-semibold text-[#18181B]">
            Chiffre d&apos;affaires mensuel
          </h2>
          <p className="text-[12.5px] text-[#71717A] mt-0.5">
            Comparatif facturé vs encaissé sur la période (en FCFA)
          </p>
        </div>

        {/* 6M / 12M Toggle */}
        <div className="inline-flex items-center rounded-lg bg-[#F4F4F5] p-1 border border-[#E7E7E9] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setPeriod("6m")}
            className={cn(
              "rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors",
              period === "6m"
                ? "bg-white text-[#18181B] shadow-sm"
                : "text-[#71717A] hover:text-[#18181B]"
            )}
          >
            6 mois
          </button>
          <button
            type="button"
            onClick={() => setPeriod("12m")}
            className={cn(
              "rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors",
              period === "12m"
                ? "bg-white text-[#18181B] shadow-sm"
                : "text-[#71717A] hover:text-[#18181B]"
            )}
          >
            12 mois
          </button>
        </div>
      </div>

      {/* Period totals + legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[#F4F4F5]">
        <div className="flex flex-wrap items-center gap-5">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#71717A]">
              Facturé ({period === "6m" ? "6 mois" : "12 mois"})
            </span>
            <span className="text-[15px] font-semibold text-[#18181B] tabular-nums">
              {formatFCFA(totalInvoicedPeriod)}
            </span>
          </div>
          <div className="h-7 w-px bg-[#E7E7E9]" />
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#71717A]">
              Encaissé
            </span>
            <span className="text-[15px] font-semibold text-[#F2542D] tabular-nums">
              {formatFCFA(totalCollectedPeriod)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[12px] text-[#71717A]">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#E4E4E7]" />
            Facturé
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#F2542D]" />
            Encaissé
          </span>
        </div>
      </div>

      {/* Responsive Recharts BarChart */}
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={visibleData}
            margin={{ top: 6, right: 6, left: -12, bottom: 0 }}
            barGap={4}
          >
            <CartesianGrid
              vertical={false}
              strokeDasharray="3 3"
              stroke="#F0F0F2"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#71717A", fontSize: 12 }}
              dy={6}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#71717A", fontSize: 11 }}
              tickFormatter={(value: number) => formatFCFACompact(value)}
            />
            <Tooltip
              cursor={{ fill: "#F4F4F5", radius: 6 }}
              content={<CustomTooltip />}
            />
            <Bar
              dataKey="facture"
              fill="#E4E4E7"
              radius={[5, 5, 0, 0]}
              maxBarSize={24}
            />
            <Bar
              dataKey="encaisse"
              fill="#F2542D"
              radius={[5, 5, 0, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
