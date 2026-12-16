"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Receipt,
  Search,
  Settings,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  getEffectiveStatus,
  getInvoiceTotals,
  useMockStore,
} from "@/lib/data/mock-store";
import { formatFCFA, getInitials } from "@/lib/format";
import { signOutAction } from "@/lib/actions/auth";

interface TopBarProps {
  onOpenMobileMenu: () => void;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export function TopBar({
  onOpenMobileMenu,
  searchQuery = "",
  onSearchChange,
}: TopBarProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { account, invoices, getClientById } = useMockStore();

  const { overdueCount, overdueTotal, recentPaid } = useMemo(() => {
    let count = 0;
    let total = 0;
    let paidSample: { number: string; client: string; amount: number } | null =
      null;

    for (const inv of invoices) {
      const st = getEffectiveStatus(inv);
      const t = getInvoiceTotals(inv).total;
      if (st === "overdue") {
        count += 1;
        total += Math.max(0, t - inv.amountPaid);
      }
      if (!paidSample && inv.amountPaid > 0 && st !== "draft") {
        const c = getClientById(inv.clientId);
        paidSample = {
          number: inv.number ?? inv.id,
          client: c?.company || c?.name || "Client",
          amount: inv.amountPaid,
        };
      }
    }

    return { overdueCount: count, overdueTotal: total, recentPaid: paidSample };
  }, [invoices, getClientById]);

  const notifCount = (overdueCount > 0 ? 1 : 0) + (recentPaid ? 1 : 0);

  return (
    <header className="sticky top-0 z-30 h-14 w-full bg-[#1F1F1F] border-b border-[#2D2D30] px-3 sm:px-5 flex items-center justify-between gap-3">
      {/* Left: Mobile Hamburger + Brand */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Ouvrir le menu de navigation"
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#2A2A2A] text-zinc-300 hover:text-white hover:bg-[#343436] transition-colors"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>

        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2542D] text-white shadow-[0_2px_10px_rgba(242,84,45,0.4)] transition-transform group-hover:scale-[1.03]">
            <Receipt className="h-4 w-4 stroke-[2.2]" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-semibold tracking-tight text-white">
              IziFacture
            </span>
            <span className="hidden sm:inline-flex items-center rounded bg-[#2E2E30] px-1.5 py-0.5 text-[10px] font-medium text-[#A1A1AA] border border-[#3B3B3E]">
              FCFA
            </span>
          </div>
        </Link>
      </div>

      {/* Center: Quick Search */}
      <div className="hidden md:flex flex-1 max-w-md mx-4">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8E8E93]" />
          <input
            id="topbar-quick-search"
            name="topbar-quick-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Rechercher une facture, un client..."
            aria-label="Recherche rapide"
            className="h-9 w-full rounded-lg bg-[#2A2A2A] border border-[#38383A] pl-9 pr-14 text-[13px] text-white placeholder:text-[#8E8E93] focus:outline-none focus:border-[#F2542D]/70 focus:bg-[#2F2F32] transition-colors"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-0.5 rounded bg-[#363638] px-1.5 py-0.5 text-[10px] font-medium text-[#A1A1AA] border border-[#444447]">
            ⌘ K
          </kbd>
        </div>
      </div>

      {/* Right: Notifications & User Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(false);
              setNotificationsOpen((prev) => !prev);
            }}
            aria-label="Notifications"
            className="group relative inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#2A2A2A] border border-[#353538] text-zinc-300 hover:text-white hover:bg-[#323235] transition-all duration-150 active:scale-95"
          >
            <Bell className="h-4 w-4 transition-transform duration-200 group-hover:rotate-12" />
            {notifCount > 0 && (
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F2542D] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F2542D] ring-2 ring-[#2A2A2A]" />
              </span>
            )}
          </button>

          {notificationsOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setNotificationsOpen(false)}
              />
              <div className="animate-fade-in-down absolute right-0 mt-2 w-80 rounded-xl bg-white border border-[#E7E7E9] shadow-xl z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E7E7E9] bg-[#FAFAFA]">
                  <span className="text-[13px] font-semibold text-[#18181B]">
                    Notifications
                  </span>
                  <span className="rounded-full bg-[#FFF1EB] px-2 py-0.5 text-[11px] font-medium text-[#C93B18]">
                    {notifCount}
                  </span>
                </div>

                {notifCount === 0 ? (
                  <div className="px-4 py-6 text-center text-[12.5px] text-[#71717A]">
                    Aucune notification pour le moment.
                  </div>
                ) : (
                  <div className="divide-y divide-[#F4F4F5]">
                    {recentPaid && (
                      <div className="flex items-start gap-3 px-4 py-3 hover:bg-[#FAFAFA] transition-colors">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium text-[#18181B]">
                            Encaissement enregistré
                          </p>
                          <p className="text-[12px] text-[#71717A] mt-0.5">
                            {recentPaid.client} : {formatFCFA(recentPaid.amount)} sur {recentPaid.number}.
                          </p>
                        </div>
                      </div>
                    )}
                    {overdueCount > 0 && (
                      <Link
                        href="/invoices?status=overdue"
                        onClick={() => setNotificationsOpen(false)}
                        className="flex items-start gap-3 px-4 py-3 hover:bg-[#FAFAFA] transition-colors"
                      >
                        <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium text-[#18181B]">
                            {overdueCount}{" "}
                            {overdueCount > 1
                              ? "factures en retard"
                              : "facture en retard"}
                          </p>
                          <p className="text-[12px] text-[#71717A] mt-0.5">
                            Reste à recouvrer : {formatFCFA(overdueTotal)}.
                          </p>
                        </div>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="hidden sm:block h-5 w-px bg-[#343437]" />

        {/* Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen(false);
              setProfileOpen((prev) => !prev);
            }}
            className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 hover:bg-[#2A2A2A] transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#F2542D] to-[#C93B18] text-[12px] font-semibold text-white ring-2 ring-[#343436] shrink-0">
              {getInitials(account.fullName)}
            </div>
            <div className="hidden sm:flex flex-col text-left leading-tight">
              <span className="text-[12.5px] font-medium text-white">
                {account.fullName}
              </span>
              <span className="text-[11px] text-[#A1A1AA]">
                {account.email}
              </span>
            </div>
            <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-[#8E8E93] ml-0.5" />
          </button>

          {profileOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setProfileOpen(false)}
              />
              <div className="animate-fade-in-down absolute right-0 mt-2 w-56 rounded-xl bg-white border border-[#E7E7E9] shadow-xl z-50 overflow-hidden py-1">
                <div className="px-3.5 py-2 border-b border-[#F4F4F5] sm:hidden">
                  <p className="text-[12.5px] font-semibold text-[#18181B] truncate">
                    {account.fullName}
                  </p>
                  <p className="text-[11px] text-[#71717A] truncate">
                    {account.email}
                  </p>
                </div>

                <Link
                  href="/settings/company"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#18181B] hover:bg-[#F4F4F5] transition-colors"
                >
                  <Settings className="h-4 w-4 text-[#71717A]" />
                  Paramètres
                </Link>

                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[13px] text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Déconnexion
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
