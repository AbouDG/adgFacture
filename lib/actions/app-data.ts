"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  accountUpdateSchema,
  clientSchema,
  companyUpdateSchema,
  formatZodError,
  invoicePayloadSchema,
} from "@/lib/validation/schemas";
import type {
  AccountSettings,
  ClientFormPayload,
  ClientRecord,
  CompanySettings,
  InvoiceFormPayload,
  InvoiceRecord,
  InvoiceSaveMode,
  StoredInvoiceStatus,
} from "@/lib/data/mock-store";
import type { PaymentMethod } from "@/lib/data/mock-dashboard";

async function requireMemberContext() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Authentification requise.");
  }

  const { data: membership, error } = await supabase
    .from("company_members")
    .select("company_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (error || !membership?.company_id) {
    throw new Error("Aucune entreprise associée à votre compte.");
  }

  return { supabase, user, companyId: membership.company_id };
}

function revalidateAppRoutes(invoiceId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/invoices");
  revalidatePath("/clients");
  revalidatePath("/settings/company");
  revalidatePath("/settings/invoicing");
  revalidatePath("/settings/account");
  if (invoiceId) {
    revalidatePath(`/invoices/${invoiceId}`);
  }
}

async function fetchHydratedInvoice(
  supabase: ReturnType<typeof createClient>,
  invoiceId: string
): Promise<InvoiceRecord> {
  const [{ data: inv, error: invErr }, { data: items }, { data: payments }] =
    await Promise.all([
      supabase.from("invoices").select("*").eq("id", invoiceId).single(),
      supabase
        .from("invoice_items")
        .select("*")
        .eq("invoice_id", invoiceId)
        .order("position", { ascending: true }),
      supabase
        .from("payments")
        .select("method")
        .eq("invoice_id", invoiceId)
        .order("paid_on", { ascending: false })
        .limit(1),
    ]);

  if (invErr || !inv) {
    throw new Error(invErr?.message ?? "Facture introuvable.");
  }

  const status: StoredInvoiceStatus =
    inv.status === "paid"
      ? "paid"
      : inv.status === "sent"
        ? "sent"
        : "draft";

  const latestMethod = payments?.[0]?.method;
  const lastPaymentMethod: PaymentMethod | undefined =
    latestMethod === "wave" ||
    latestMethod === "orange_money" ||
    latestMethod === "bank_transfer" ||
    latestMethod === "cash"
      ? latestMethod
      : undefined;

  return {
    id: inv.id,
    number: inv.number,
    clientId: inv.client_id,
    subject: inv.subject,
    issueDate: inv.issue_date,
    dueDate: inv.due_date,
    items: (items ?? []).map((it) => ({
      id: it.id,
      description: it.description,
      quantity: Number(it.quantity),
      unitPrice: it.unit_price,
    })),
    discount: inv.discount,
    taxEnabled: false,
    taxRate: 0,
    notes: inv.notes,
    status,
    amountPaid: inv.amount_paid,
    lastPaymentMethod,
  };
}

export async function saveInvoiceAction(
  payload: InvoiceFormPayload,
  mode: InvoiceSaveMode,
  existingId?: string
): Promise<InvoiceRecord> {
  const { supabase, companyId } = await requireMemberContext();

  const parsed = invoicePayloadSchema.safeParse({
    id: existingId,
    clientId: payload.clientId,
    subject: payload.subject,
    issueDate: payload.issueDate,
    dueDate: payload.dueDate,
    items: payload.items,
    discount: payload.discount,
    notes: payload.notes,
    mode,
    amountPaid: payload.amountPaid ?? 0,
  });

  if (!parsed.success) {
    throw new Error(
      formatZodError(parsed.error, "Données de facture invalides.")
    );
  }

  const { data: invoiceId, error } = await supabase.rpc("save_invoice", {
    p_payload: {
      id: parsed.data.id ?? null,
      company_id: companyId,
      client_id: parsed.data.clientId,
      mode: parsed.data.mode,
      issue_date: parsed.data.issueDate,
      due_date: parsed.data.dueDate,
      subject: parsed.data.subject,
      notes: parsed.data.notes,
      discount: parsed.data.discount,
      amount_paid: parsed.data.amountPaid,
      payment_method: parsed.data.paymentMethod,
      items: parsed.data.items.map((item) => ({
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      })),
    },
  });

  if (error || !invoiceId) {
    throw new Error(error?.message ?? "Erreur lors de l'enregistrement.");
  }

  const saved = await fetchHydratedInvoice(supabase, invoiceId);
  revalidateAppRoutes(invoiceId);
  return saved;
}

export async function changeInvoiceStatusAction(
  invoiceId: string,
  targetStatus: StoredInvoiceStatus
): Promise<InvoiceRecord> {
  const { supabase, user, companyId } = await requireMemberContext();

  const current = await fetchHydratedInvoice(supabase, invoiceId);
  if (current.status === "paid") {
    throw new Error("Une facture déjà payée est verrouillée.");
  }

  if (targetStatus === "paid") {
    const saved = await saveInvoiceAction(
      {
        clientId: current.clientId,
        subject: current.subject,
        issueDate: current.issueDate,
        dueDate: current.dueDate,
        items: current.items,
        discount: current.discount,
        taxEnabled: false,
        taxRate: 0,
        notes: current.notes,
      },
      "paid",
      invoiceId
    );
    return saved;
  }

  if (targetStatus === "sent") {
    const saved = await saveInvoiceAction(
      {
        clientId: current.clientId,
        subject: current.subject,
        issueDate: current.issueDate,
        dueDate: current.dueDate,
        items: current.items,
        discount: current.discount,
        taxEnabled: false,
        taxRate: 0,
        notes: current.notes,
        amountPaid: current.amountPaid,
      },
      "partial",
      invoiceId
    );
    return saved;
  }

  // Revert sent (unpaid) to draft: remove any payments first if any, then update status
  if (current.amountPaid > 0) {
    await supabase
      .from("payments")
      .delete()
      .eq("invoice_id", invoiceId)
      .eq("company_id", companyId);
  }

  const { error } = await supabase
    .from("invoices")
    .update({ status: "draft", sent_at: null })
    .eq("id", invoiceId)
    .eq("company_id", companyId);

  if (error) {
    throw new Error(error.message);
  }

  void user;
  const updated = await fetchHydratedInvoice(supabase, invoiceId);
  revalidateAppRoutes(invoiceId);
  return updated;
}

export async function addInvoicePaymentAction(
  invoiceId: string,
  amountToAdd: number,
  method: PaymentMethod = "wave"
): Promise<InvoiceRecord> {
  const { supabase, user, companyId } = await requireMemberContext();

  const cleanAmount = Math.round(amountToAdd);
  if (cleanAmount <= 0) {
    throw new Error("Le montant du versement doit être positif.");
  }

  const current = await fetchHydratedInvoice(supabase, invoiceId);
  if (current.status === "paid") {
    throw new Error("Cette facture est déjà payée intégralement.");
  }

  // Ensure invoice is at least sent with an allocated number before adding payments
  if (current.status === "draft") {
    await saveInvoiceAction(
      {
        clientId: current.clientId,
        subject: current.subject,
        issueDate: current.issueDate,
        dueDate: current.dueDate,
        items: current.items,
        discount: current.discount,
        taxEnabled: false,
        taxRate: 0,
        notes: current.notes,
        amountPaid: 0,
      },
      "partial",
      invoiceId
    );
  }

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Dakar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const { error } = await supabase.from("payments").insert({
    invoice_id: invoiceId,
    company_id: companyId,
    amount: cleanAmount,
    paid_on: today,
    method,
    note: "Acompte encaissé",
    created_by: user.id,
  });

  if (error) {
    throw new Error(error.message);
  }

  const updated = await fetchHydratedInvoice(supabase, invoiceId);
  revalidateAppRoutes(invoiceId);
  return updated;
}

export async function deleteInvoiceAction(invoiceId: string): Promise<void> {
  const { supabase, companyId } = await requireMemberContext();

  const { error } = await supabase
    .from("invoices")
    .delete()
    .eq("id", invoiceId)
    .eq("company_id", companyId);

  if (error) {
    throw new Error(error.message);
  }

  revalidateAppRoutes(invoiceId);
}

export async function addClientAction(
  payload: ClientFormPayload
): Promise<ClientRecord> {
  const { supabase, companyId } = await requireMemberContext();
  const parsed = clientSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(formatZodError(parsed.error, "Client invalide."));
  }

  const { data, error } = await supabase
    .from("clients")
    .insert({
      company_id: companyId,
      name: parsed.data.name,
      company: parsed.data.company,
      email: parsed.data.email,
      phone: parsed.data.phone,
      address: parsed.data.address,
      city: parsed.data.city,
      tax_id: parsed.data.taxId,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Impossible d'ajouter le client.");
  }

  revalidateAppRoutes();
  return {
    id: data.id,
    name: data.name,
    company: data.company,
    email: data.email,
    phone: data.phone,
    address: data.address,
    city: data.city,
    taxId: data.tax_id || undefined,
  };
}

export async function updateClientAction(
  id: string,
  payload: ClientFormPayload
): Promise<ClientRecord> {
  const { supabase, companyId } = await requireMemberContext();
  const parsed = clientSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(formatZodError(parsed.error, "Client invalide."));
  }

  const { data, error } = await supabase
    .from("clients")
    .update({
      name: parsed.data.name,
      company: parsed.data.company,
      email: parsed.data.email,
      phone: parsed.data.phone,
      address: parsed.data.address,
      city: parsed.data.city,
      tax_id: parsed.data.taxId,
    })
    .eq("id", id)
    .eq("company_id", companyId)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Impossible de modifier le client.");
  }

  revalidateAppRoutes();
  return {
    id: data.id,
    name: data.name,
    company: data.company,
    email: data.email,
    phone: data.phone,
    address: data.address,
    city: data.city,
    taxId: data.tax_id || undefined,
  };
}

export async function deleteClientAction(id: string): Promise<void> {
  const { supabase, companyId } = await requireMemberContext();

  const { error } = await supabase
    .from("clients")
    .delete()
    .eq("id", id)
    .eq("company_id", companyId);

  if (error) {
    if (error.code === "23503") {
      throw new Error(
        "Ce client est lié à des factures existantes et ne peut pas être supprimé."
      );
    }
    throw new Error(error.message);
  }

  revalidateAppRoutes();
}

export async function updateCompanyAction(
  patch: Partial<CompanySettings>
): Promise<CompanySettings> {
  const { supabase, companyId } = await requireMemberContext();

  const { data: current, error: loadErr } = await supabase
    .from("companies")
    .select("*")
    .eq("id", companyId)
    .single();

  if (loadErr || !current) {
    throw new Error("Entreprise introuvable.");
  }

  const currentPaymentInfo = (current.payment_info ?? {}) as {
    wave?: string;
    orange_money?: string;
    bank?: string;
  };

  const merged = {
    name: patch.name ?? current.name,
    owner: patch.owner ?? current.owner_name,
    email: patch.email ?? current.email,
    phone: patch.phone ?? current.phone,
    address: patch.address ?? current.address,
    city: patch.city ?? current.city,
    country: patch.country ?? current.country,
    taxId: patch.taxId ?? current.tax_id,
    rccm: patch.rccm ?? current.rccm,
    logoPath: patch.logoPath !== undefined ? patch.logoPath : current.logo_path,
    invoicePrefix: patch.invoicePrefix ?? current.invoice_prefix,
    paymentTermsDays: patch.paymentTermsDays ?? current.payment_terms_days,
    defaultNotes: patch.defaultNotes ?? current.default_notes,
    paymentInfo: {
      wave: patch.paymentInfo?.wave ?? currentPaymentInfo.wave ?? "",
      orangeMoney:
        patch.paymentInfo?.orangeMoney ?? currentPaymentInfo.orange_money ?? "",
      bank: patch.paymentInfo?.bank ?? currentPaymentInfo.bank ?? "",
    },
  };

  const parsed = companyUpdateSchema.safeParse(merged);
  if (!parsed.success) {
    throw new Error(
      formatZodError(parsed.error, "Paramètres entreprise invalides.")
    );
  }

  const { data: updated, error } = await supabase
    .from("companies")
    .update({
      name: parsed.data.name,
      owner_name: parsed.data.owner,
      email: parsed.data.email,
      phone: parsed.data.phone,
      address: parsed.data.address,
      city: parsed.data.city,
      country: parsed.data.country,
      tax_id: parsed.data.taxId,
      rccm: parsed.data.rccm,
      logo_path: parsed.data.logoPath ?? null,
      invoice_prefix: (parsed.data.invoicePrefix ?? "FAC").toUpperCase(),
      payment_terms_days: parsed.data.paymentTermsDays ?? 30,
      default_notes: parsed.data.defaultNotes ?? current.default_notes,
      payment_info: {
        wave: parsed.data.paymentInfo?.wave ?? "",
        orange_money: parsed.data.paymentInfo?.orangeMoney ?? "",
        bank: parsed.data.paymentInfo?.bank ?? "",
      },
    })
    .eq("id", companyId)
    .select("*")
    .single();

  if (error || !updated) {
    throw new Error(error?.message ?? "Impossible d'enregistrer l'entreprise.");
  }

  const logoPublicUrl = updated.logo_path
    ? supabase.storage.from("logos").getPublicUrl(updated.logo_path).data
        .publicUrl
    : null;

  revalidateAppRoutes();

  const updatedPayment = (updated.payment_info ?? {}) as {
    wave?: string;
    orange_money?: string;
    bank?: string;
  };

  return {
    id: updated.id,
    name: updated.name,
    owner: updated.owner_name,
    address: updated.address,
    city: updated.city,
    country: updated.country,
    phone: updated.phone,
    email: updated.email,
    taxId: updated.tax_id,
    rccm: updated.rccm,
    logoPath: updated.logo_path,
    logoDataUrl: logoPublicUrl,
    invoicePrefix: updated.invoice_prefix,
    paymentTermsDays: updated.payment_terms_days,
    defaultNotes: updated.default_notes,
    paymentInfo: {
      wave: updatedPayment.wave ?? "",
      orangeMoney: updatedPayment.orange_money ?? "",
      bank: updatedPayment.bank ?? "",
    },
  };
}

export async function updateAccountAction(
  patch: Partial<AccountSettings>
): Promise<AccountSettings> {
  const { supabase, user } = await requireMemberContext();

  const { data: current } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const merged = {
    fullName: patch.fullName ?? current?.full_name ?? "",
    email: patch.email ?? current?.email ?? user.email ?? "",
    notifyOverdue: patch.notifyOverdue ?? current?.notify_overdue ?? true,
    notifyPayments: patch.notifyPayments ?? current?.notify_payments ?? true,
  };

  const parsed = accountUpdateSchema.safeParse(merged);
  if (!parsed.success) {
    throw new Error(formatZodError(parsed.error, "Profil invalide."));
  }

  const { data: updated, error } = await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      full_name: parsed.data.fullName,
      email: parsed.data.email,
      notify_overdue: parsed.data.notifyOverdue,
      notify_payments: parsed.data.notifyPayments,
    })
    .select("*")
    .single();

  if (error || !updated) {
    throw new Error(error?.message ?? "Impossible de mettre à jour le profil.");
  }

  revalidateAppRoutes();

  return {
    fullName: updated.full_name,
    email: updated.email,
    notifyOverdue: updated.notify_overdue,
    notifyPayments: updated.notify_payments,
  };
}
