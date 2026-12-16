"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, FileText, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const SETTINGS_TABS = [
  {
    label: "Entreprise",
    href: "/settings/company",
    icon: Building2,
  },
  {
    label: "Facturation & Paiements",
    href: "/settings/invoicing",
    icon: FileText,
  },
  {
    label: "Compte & Sécurité",
    href: "/settings/account",
    icon: ShieldCheck,
  },
];

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-[#18181B]">
          Paramètres
        </h1>
        <p className="mt-1 text-[13px] text-[#71717A]">
          Configurez votre entreprise UEMOA, vos moyens de paiement et votre compte.
        </p>
      </div>

      <nav
        aria-label="Sous-navigation paramètres"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#E7E7E9]"
      >
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = pathname === tab.href;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-all duration-150 active:scale-[0.98]",
                active
                  ? "bg-[#18181B] text-white shadow-sm"
                  : "bg-[#F4F4F5] text-[#71717A] hover:text-[#18181B] hover:bg-[#E7E7E9]/70"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4",
                  active ? "text-[#F2542D]" : "text-[#71717A]"
                )}
              />
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
