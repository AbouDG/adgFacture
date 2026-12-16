import { redirect } from "next/navigation";
import { fetchInitialAppData } from "@/lib/supabase/app-data";
import { MockStoreProvider } from "@/lib/data/mock-store";

export const dynamic = "force-dynamic";

export default async function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const result = await fetchInitialAppData();

  if (result.status === "unauthenticated") {
    redirect("/login");
  }

  if (result.status === "needs_onboarding") {
    redirect("/onboarding");
  }

  return (
    <MockStoreProvider initialData={result.data}>
      {children}
    </MockStoreProvider>
  );
}
