import { cookies } from "next/headers";
import { LandingPage } from "@/components/marketing/landing-page";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  let isAuthenticated = false;

  const hasSupabaseCookie = cookies()
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  if (hasSupabaseCookie) {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isAuthenticated = Boolean(user);
    } catch {
      isAuthenticated = false;
    }
  }

  return <LandingPage isAuthenticated={isAuthenticated} />;
}
