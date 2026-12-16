import { createClient } from "@/lib/supabase/server";
import type {
  AccountSettings,
  ClientRecord,
  CompanySettings,
  InvoiceItemRecord,
  InvoiceRecord,
  PaymentRecord,
  StoredInvoiceStatus,
} from "@/lib/data/mock-store";
import type { PaymentMethod } from "@/lib/data/mock-dashboard";

export interface InitialAppData {
  userId: string;
  companyId: string;
  company: CompanySettings;
  account: AccountSettings;
  clients: ClientRecord[];
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
}

export type FetchAppDataResult =
  | { status: "unauthenticated" }
  | { status: "needs_onboarding" }
  | { status: "ready"; data: InitialAppData };

function resolveLogoUrl(
  supabase: ReturnType<typeof createClient>,
  logoPath: string | null
): string | null {
  if (!logoPath) return null;
  if (logoPath.startsWith("http://") || logoPath.startsWith("https://")) {
    return logoPath;
  }
  const { data } = supabase.storage.from("logos").getPublicUrl(logoPath);
  return data.publicUrl ?? null;
}

function mapPaymentMethod(method: string | undefined): PaymentMethod {
  if (
    method === "wave" ||
    method === "orange_money" ||
    method === "bank_transfer" ||
    method === "cash"
  ) {
    return method;
  }
  return "wave";
}

export async function fetchInitialAppData(): Promise<FetchAppDataResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "unauthenticated" };
  }

  const { data: membership } = await supabase
    .from("company_members")
    .select("company_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership?.company_id) {
    return { status: "needs_onboarding" };
  }

  const companyId = membership.company_id;

  const [
    profileRes,
    companyRes,
    clientsRes,
    invoicesRes,
    itemsRes,
    paymentsRes,
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("companies").select("*").eq("id", companyId).single(),
    supabase
      .from("clients")
      .select("*")
      .eq("company_id", companyId)
      .is("archived_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("invoices")
      .select("*")
      .eq("company_id", companyId)
      .neq("status", "cancelled")
      .order("created_at", { ascending: false }),
    supabase
      .from("invoice_items")
      .select("*")
      .eq("company_id", companyId)
      .order("position", { ascending: true }),
    supabase
      .from("payments")
      .select("*")
      .eq("company_id", companyId)
      .order("paid_on", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const companyRow = companyRes.data;
  if (!companyRow) {
    return { status: "needs_onboarding" };
  }

  const paymentInfoJson = (companyRow.payment_info ?? {}) as {
    wave?: string;
    orange_money?: string;
    bank?: string;
  };

  const company: CompanySettings = {
    id: companyRow.id,
    name: companyRow.name,
    owner: companyRow.owner_name,
    address: companyRow.address,
    city: companyRow.city,
    country: companyRow.country,
    phone: companyRow.phone,
    email: companyRow.email,
    taxId: companyRow.tax_id,
    rccm: companyRow.rccm,
    logoPath: companyRow.logo_path,
    logoDataUrl: resolveLogoUrl(supabase, companyRow.logo_path),
    invoicePrefix: companyRow.invoice_prefix,
    paymentTermsDays: companyRow.payment_terms_days,
    defaultNotes: companyRow.default_notes,
    paymentInfo: {
      wave: paymentInfoJson.wave ?? "",
      orangeMoney: paymentInfoJson.orange_money ?? "",
      bank: paymentInfoJson.bank ?? "",
    },
  };

  const profileRow = profileRes.data;
  const account: AccountSettings = {
    fullName:
      profileRow?.full_name ||
      (user.user_metadata?.full_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Entrepreneur",
    email: profileRow?.email || user.email || "",
    notifyOverdue: profileRow?.notify_overdue ?? true,
    notifyPayments: profileRow?.notify_payments ?? true,
  };

  const clients: ClientRecord[] = (clientsRes.data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    company: c.company,
    email: c.email,
    phone: c.phone,
    address: c.address,
    city: c.city,
    taxId: c.tax_id || undefined,
  }));

  const itemsByInvoice = new Map<string, InvoiceItemRecord[]>();
  for (const row of itemsRes.data ?? []) {
    const list = itemsByInvoice.get(row.invoice_id) ?? [];
    list.push({
      id: row.id,
      description: row.description,
      quantity: Number(row.quantity),
      unitPrice: row.unit_price,
    });
    itemsByInvoice.set(row.invoice_id, list);
  }

  const payments: PaymentRecord[] = (paymentsRes.data ?? []).map((p) => ({
    id: p.id,
    invoiceId: p.invoice_id,
    amount: p.amount,
    paidOn: p.paid_on,
    method: mapPaymentMethod(p.method),
  }));

  const latestMethodByInvoice = new Map<string, PaymentMethod>();
  for (const p of payments) {
    if (!latestMethodByInvoice.has(p.invoiceId)) {
      latestMethodByInvoice.set(p.invoiceId, p.method);
    }
  }

  const invoices: InvoiceRecord[] = (invoicesRes.data ?? []).map((inv) => {
    const status: StoredInvoiceStatus =
      inv.status === "paid"
        ? "paid"
        : inv.status === "sent"
          ? "sent"
          : "draft";

    return {
      id: inv.id,
      number: inv.number,
      clientId: inv.client_id,
      subject: inv.subject,
      issueDate: inv.issue_date,
      dueDate: inv.due_date,
      items: itemsByInvoice.get(inv.id) ?? [],
      discount: inv.discount,
      taxEnabled: false,
      taxRate: 0,
      notes: inv.notes,
      status,
      amountPaid: inv.amount_paid,
      lastPaymentMethod: latestMethodByInvoice.get(inv.id),
    };
  });

  return {
    status: "ready",
    data: {
      userId: user.id,
      companyId,
      company,
      account,
      clients,
      invoices,
      payments,
    },
  };
}
