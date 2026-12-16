"use client";

import { useState } from "react";
import { TopBar } from "@/components/layout/top-bar";
import { DesktopSideRail, MobileSidebar } from "@/components/layout/side-rail";

interface AppShellProps {
  children: React.ReactNode;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export function AppShell({
  children,
  searchQuery,
  onSearchChange,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F4F5] print:bg-white">
      <div className="no-print">
        <TopBar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />

        <MobileSidebar
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />
      </div>

      <div className="flex-1 flex gap-3 lg:gap-4 p-3 sm:p-4 lg:p-5 max-w-[1600px] w-full mx-auto print:p-0 print:block">
        <div className="no-print">
          <DesktopSideRail />
        </div>

        <main className="flex-1 min-w-0 rounded-2xl bg-white border border-[#E7E7E9] shadow-card p-4 sm:p-6 print:border-0 print:shadow-none print:p-0 print:rounded-none">
          {children}
        </main>
      </div>
    </div>
  );
}
