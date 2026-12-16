import { cn } from "@/lib/utils";
import type { EffectiveInvoiceStatus } from "@/lib/data/mock-dashboard";

interface StatusBadgeProps {
  status: EffectiveInvoiceStatus;
  className?: string;
}

const STATUS_CONFIG: Record<
  EffectiveInvoiceStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  paid: {
    label: "Payée",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dotClass: "bg-emerald-500",
  },
  sent: {
    label: "Envoyée",
    badgeClass: "bg-orange-50 text-[#D9431E] border-orange-200/80",
    dotClass: "bg-[#F2542D]",
  },
  draft: {
    label: "Brouillon",
    badgeClass: "bg-zinc-100 text-zinc-600 border-zinc-200/90",
    dotClass: "bg-zinc-400",
  },
  overdue: {
    label: "En retard",
    badgeClass: "bg-red-50 text-red-700 border-red-200/80",
    dotClass: "bg-red-500",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-medium leading-tight",
        cfg.badgeClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", cfg.dotClass)} />
      {cfg.label}
    </span>
  );
}
