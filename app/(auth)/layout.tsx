import Link from "next/link";
import { Receipt } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F4F5]">
      <header className="h-14 w-full bg-[#1F1F1F] border-b border-[#2D2D30] px-4 sm:px-6 flex items-center justify-between">
        <Link href="/login" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2542D] text-white shadow-[0_2px_10px_rgba(242,84,45,0.4)]">
            <Receipt className="h-4 w-4 stroke-[2.2]" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-semibold tracking-tight text-white">
              IziFacture
            </span>
            <span className="inline-flex items-center rounded bg-[#2E2E30] px-1.5 py-0.5 text-[10px] font-medium text-[#A1A1AA] border border-[#3B3B3E]">
              FCFA
            </span>
          </div>
        </Link>

        <span className="text-[12px] text-[#A1A1AA] hidden sm:inline">
          Facturation zone UEMOA
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md animate-fade-in-up">{children}</div>
      </main>
    </div>
  );
}
