import Link from "next/link";
import { ArrowLeft, Construction } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";

interface ComingSoonPageProps {
  title: string;
  description: string;
}

export function ComingSoonPage({ title, description }: ComingSoonPageProps) {
  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link href="/dashboard">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Retour au tableau de bord
            </Button>
          </Link>
        </div>

        <div className="rounded-xl border border-dashed border-[#D4D4D8] bg-[#FAFAFA] py-16 px-6 text-center max-w-xl mx-auto my-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF1EB] text-[#F2542D] border border-[#FBD5C5]">
            <Construction className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-[18px] font-semibold text-[#18181B]">
            {title}
          </h1>
          <p className="mt-1.5 text-[13px] text-[#71717A]">{description}</p>
          <div className="mt-6">
            <Link href="/dashboard">
              <Button variant="primary" size="md">
                Revenir au Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
