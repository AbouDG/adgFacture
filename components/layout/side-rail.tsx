"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Zap,
  X,
  Plus,
  Receipt,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { useMockStore } from "@/lib/data/mock-store";
import { getInitials } from "@/lib/format";
import { signOutAction } from "@/lib/actions/auth";

const SIDEBAR_STORAGE_KEY = "izifacture.sidebar.collapsed";

export function DesktopSideRail() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "true") {
        setCollapsed(true);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <aside
      aria-label="Navigation principale"
      className={cn(
        "hidden lg:flex flex-col shrink-0 py-2 select-none transition-[width] duration-200 ease-out",
        collapsed ? "w-[54px]" : "w-[216px]"
      )}
    >
      {/* Floating dark pill navigation */}
      <nav className="sticky top-[72px] flex flex-col gap-1.5 rounded-2xl bg-[#1F1F1F] p-1.5 border border-[#2E2E30] shadow-rail w-full">
        {/* Collapse / Expand header */}
        <div
          className={cn(
            "flex items-center",
            collapsed ? "justify-center" : "justify-between pl-2.5 pr-0.5 pt-0.5"
          )}
        >
          {!collapsed && (
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#71717A] whitespace-nowrap">
              Menu
            </span>
          )}

          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Afficher les libellés" : "Réduire en icônes"}
            aria-expanded={!collapsed}
            title={collapsed ? "Afficher les libellés" : "Réduire en icônes"}
            className={cn(
              "group relative flex items-center justify-center rounded-xl text-[#8E8E93] hover:text-white hover:bg-[#2A2A2A] transition-colors",
              collapsed ? "h-9 w-10" : "h-7 w-7 rounded-lg"
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-[17px] w-[17px] stroke-[1.85]" />
            ) : (
              <PanelLeftClose className="h-[16px] w-[16px] stroke-[1.85]" />
            )}

            {collapsed && (
              <span className="pointer-events-none absolute left-[calc(100%+12px)] z-40 whitespace-nowrap rounded-lg bg-[#1F1F1F] px-2.5 py-1.5 text-[12px] font-medium text-white border border-[#343436] shadow-lg opacity-0 translate-x-[-4px] group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150">
                Afficher les libellés
              </span>
            )}
          </button>
        </div>

        <div className="h-px bg-[#2D2D30] mx-1" />

        {/* Navigation links */}
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isNewInvoice = pathname === "/invoices/new";
          const isActive =
            !(isNewInvoice && item.href === "/invoices") &&
            (pathname === item.href ||
              pathname.startsWith(`${item.matchPrefix}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              className={cn(
                "group relative flex h-10 items-center rounded-xl transition-all duration-150",
                collapsed ? "w-10 mx-auto justify-center" : "w-full px-3 gap-3",
                isActive
                  ? "bg-[#343436] text-white border border-white/10 shadow-sm"
                  : "text-[#8E8E93] hover:text-white hover:bg-[#2A2A2A]"
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px] stroke-[1.85] shrink-0 transition-transform duration-150 group-hover:scale-110",
                  isActive && !collapsed && "text-[#F2542D]"
                )}
              />

              {!collapsed && (
                <span className="text-[13px] font-medium whitespace-nowrap truncate">
                  {item.label}
                </span>
              )}

              {isActive && (
                <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 h-4 w-1 rounded-r-full bg-[#F2542D]" />
              )}

              {/* Hover tooltip only when collapsed */}
              {collapsed && (
                <span className="pointer-events-none absolute left-[calc(100%+12px)] z-40 whitespace-nowrap rounded-lg bg-[#1F1F1F] px-2.5 py-1.5 text-[12px] font-medium text-white border border-[#343436] shadow-lg opacity-0 translate-x-[-4px] group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}

        <div className="my-0.5 h-px bg-[#323235] mx-1" />

        {/* Quick action orange button at the bottom of the rail */}
        <Link
          href="/invoices/new"
          aria-label="Nouvelle facture"
          className={cn(
            "group relative flex h-10 items-center justify-center rounded-xl bg-[#F2542D] text-white shadow-brand hover:bg-[#E04420] hover:-translate-y-[1px] hover:shadow-[0_6px_18px_rgba(242,84,45,0.45)] transition-all duration-200 active:translate-y-0 active:scale-[0.96]",
            collapsed ? "w-10 mx-auto" : "w-full px-3 gap-2"
          )}
        >
          <Zap className="h-[17px] w-[17px] stroke-[2.1] shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" />
          {!collapsed && (
            <span className="text-[13px] font-medium whitespace-nowrap">
              Nouvelle facture
            </span>
          )}
          {collapsed && (
            <span className="pointer-events-none absolute left-[calc(100%+12px)] z-40 whitespace-nowrap rounded-lg bg-[#1F1F1F] px-2.5 py-1.5 text-[12px] font-medium text-white border border-[#343436] shadow-lg opacity-0 translate-x-[-4px] group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150">
              Nouvelle facture
            </span>
          )}
        </Link>
      </nav>
    </aside>
  );
}

interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
}

export function MobileSidebar({ open, onClose }: MobileSidebarProps) {
  const pathname = usePathname();
  const { company, account } = useMockStore();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col justify-between bg-[#1F1F1F] text-white border-r border-[#2E2E30] p-4 shadow-2xl">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-[#2E2E30]">
            <Link
              href="/dashboard"
              onClick={onClose}
              className="flex items-center gap-2.5"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2542D] text-white">
                <Receipt className="h-4 w-4 stroke-[2.2]" />
              </div>
              <div>
                <span className="block text-[15px] font-semibold tracking-tight text-white">
                  IziFacture
                </span>
                <span className="block text-[11px] text-[#8E8E93]">
                  {company.name}
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#2A2A2A] text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4">
            <Link
              href="/invoices/new"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F2542D] hover:bg-[#E04420] px-4 py-2.5 text-[13px] font-medium text-white shadow-brand transition-colors"
            >
              <Plus className="h-4 w-4" />
              Nouvelle facture
            </Link>
          </div>

          <nav className="mt-5 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                pathname.startsWith(`${item.matchPrefix}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                    isActive
                      ? "bg-[#343436] text-white border border-white/10"
                      : "text-[#A1A1AA] hover:bg-[#2A2A2A] hover:text-white"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4.5 w-4.5",
                      isActive ? "text-[#F2542D]" : "text-[#8E8E93]"
                    )}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User footer inside drawer */}
        <div className="pt-4 border-t border-[#2E2E30] flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#F2542D] to-[#C93B18] text-[12px] font-semibold text-white shrink-0">
              {getInitials(account.fullName)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-white">
                {account.fullName}
              </p>
              <p className="truncate text-[11px] text-[#8E8E93]">
                {account.email}
              </p>
            </div>
          </div>

          <form action={signOutAction}>
            <button
              type="submit"
              aria-label="Se déconnecter"
              title="Se déconnecter"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#2A2A2A] text-zinc-400 hover:text-white hover:bg-[#343436] transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
