import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  badge?: string;
  icon: LucideIcon;
  tone?: "default" | "brand" | "success" | "warning" | "danger";
}

const TONE_STYLES: Record<
  NonNullable<StatCardProps["tone"]>,
  {
    card: string;
    iconBox: string;
    badge: string;
    value: string;
  }
> = {
  default: {
    card: "bg-white border-[#E7E7E9] hover:border-[#D4D4D8]",
    iconBox: "bg-[#F4F4F5] text-[#18181B]",
    badge: "bg-zinc-100 text-zinc-700",
    value: "text-[#18181B]",
  },
  brand: {
    card: "bg-white border-[#E7E7E9] hover:border-[#FBD5C5]",
    iconBox: "bg-[#FFF1EB] text-[#F2542D]",
    badge: "bg-[#FFF1EB] text-[#C93B18]",
    value: "text-[#18181B]",
  },
  success: {
    card: "bg-white border-[#E7E7E9] hover:border-emerald-200",
    iconBox: "bg-emerald-50 text-emerald-600",
    badge: "bg-emerald-50 text-emerald-700",
    value: "text-[#18181B]",
  },
  warning: {
    card: "bg-white border-[#E7E7E9] hover:border-orange-200",
    iconBox: "bg-orange-50 text-[#F2542D]",
    badge: "bg-orange-50 text-[#D9431E]",
    value: "text-[#18181B]",
  },
  danger: {
    card: "bg-[#FFFBFB] border-red-200/90 hover:border-red-300",
    iconBox: "bg-red-50 text-red-600",
    badge: "bg-red-100/80 text-red-700",
    value: "text-red-700",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  badge,
  icon: Icon,
  tone = "default",
}: StatCardProps) {
  const styles = TONE_STYLES[tone];

  return (
    <div
      className={cn(
        "group rounded-xl border p-3 sm:p-3.5 transition-all duration-200 ease-out shadow-card hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(24,24,27,0.08)] flex flex-col justify-between gap-2 min-w-0",
        styles.card
      )}
    >
      <div className="flex items-center justify-between gap-1.5">
        <div
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 ease-out group-hover:scale-105",
            styles.iconBox
          )}
        >
          <Icon className="h-3.5 w-3.5 stroke-[2]" />
        </div>

        {badge && (
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums whitespace-nowrap",
              styles.badge
            )}
          >
            {badge}
          </span>
        )}
      </div>

      <div className="min-w-0">
        <p className="text-[11.5px] font-medium text-[#71717A] truncate">
          {title}
        </p>
        <p
          className={cn(
            "mt-0.5 text-[16px] xl:text-[18px] font-semibold tracking-tight tabular-nums leading-tight truncate",
            styles.value
          )}
        >
          {value}
        </p>
        <p className="mt-1 text-[11px] text-[#71717A] leading-snug truncate">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
