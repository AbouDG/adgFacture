"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatZodError, onboardingSchema } from "@/lib/validation/schemas";

export async function signOutAction() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function completeOnboardingAction(input: {
  name: string;
  ownerName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  taxId?: string;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Session expirée. Veuillez vous reconnecter." };
  }

  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: formatZodError(
        parsed.error,
        "Informations d'entreprise invalides."
      ),
    };
  }

  const { error } = await supabase.rpc("create_company_with_owner", {
    p_name: parsed.data.name,
    p_owner_name: parsed.data.ownerName || user.user_metadata?.full_name || "",
    p_email: parsed.data.email || user.email || "",
    p_phone: parsed.data.phone,
    p_address: parsed.data.address,
    p_city: parsed.data.city,
    p_country: parsed.data.country,
    p_tax_id: parsed.data.taxId,
    p_rccm: "",
  });

  if (error) {
    return { error: error.message };
  }

  return { ok: true };
}
