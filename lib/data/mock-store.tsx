"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { computeTotals } from "@/lib/invoice/totals";
import type {
  EffectiveInvoiceStatus,
  PaymentMethod,
} from "@/lib/data/mock-dashboard";
import {
  addClientAction,
  addInvoicePaymentAction,
  changeInvoiceStatusAction,
  deleteClientAction,
  deleteInvoiceAction,
  saveInvoiceAction,
  updateAccountAction,
  updateClientAction,
  updateCompanyAction,
} from "@/lib/actions/app-data";

export type StoredInvoiceStatus = "draft" | "sent" | "paid";

export interface ClientRecord {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  taxId?: string;
}

export interface InvoiceItemRecord {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceRecord {
  id: string;
  number: string | null;
  clientId: string;
  subject: string;
  issueDate: string; // YYYY-MM-DD
  dueDate: string;   // YYYY-MM-DD
  items: InvoiceItemRecord[];
  discount: number;
  taxEnabled: boolean;
  taxRate: number;
  notes: string;
  status: StoredInvoiceStatus;
  amountPaid: number;
  lastPaymentMethod?: PaymentMethod;
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  amount: number;
  paidOn: string;
  method: PaymentMethod;
}

export interface InvoiceFormPayload {
  clientId: string;
  subject: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItemRecord[];
  discount: number;
  taxEnabled: boolean;
  taxRate: number;
  notes: string;
  amountPaid?: number;
}

export type InvoiceSaveMode = "draft" | "paid" | "partial";

export interface ClientFormPayload {
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  taxId?: string;
}

export interface CompanySettings {
  id?: string;
  name: string;
  owner: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email: string;
  taxId: string; // NINEA
  rccm: string;
  logoPath?: string | null;
  logoDataUrl: string | null;
  invoicePrefix: string;
  paymentTermsDays: number;
  defaultNotes: string;
  paymentInfo: {
    wave: string;
    orangeMoney: string;
    bank: string;
  };
}

export interface AccountSettings {
  fullName: string;
  email: string;
  notifyOverdue: boolean;
  notifyPayments: boolean;
}

export interface InitialStoreData {
  userId: string;
  companyId: string;
  company: CompanySettings;
  account: AccountSettings;
  clients: ClientRecord[];
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
}

export const INITIAL_COMPANY_SETTINGS: CompanySettings = {
  name: "Mon Entreprise",
  owner: "",
  address: "",
  city: "Dakar",
  country: "Sénégal",
  phone: "",
  email: "",
  taxId: "",
  rccm: "",
  logoPath: null,
  logoDataUrl: null,
  invoicePrefix: "FAC",
  paymentTermsDays: 30,
  defaultNotes:
    "Merci pour votre confiance. Règlement par Wave Business, Orange Money ou virement bancaire.",
  paymentInfo: {
    wave: "",
    orangeMoney: "",
    bank: "",
  },
};

export const INITIAL_ACCOUNT_SETTINGS: AccountSettings = {
  fullName: "",
  email: "",
  notifyOverdue: true,
  notifyPayments: true,
};

/**
 * Returns today's date in YYYY-MM-DD format (Africa/Dakar).
 */
export function getTodayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Dakar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Adds `days` to a YYYY-MM-DD date string.
 */
export function addDaysISO(dateISO: string, days: number): string {
  const base = new Date(`${dateISO}T12:00:00Z`);
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

/**
 * Derives `overdue` dynamically when a `sent` invoice has passed its due date and has an unpaid balance.
 */
export function getEffectiveStatus(invoice: InvoiceRecord): EffectiveInvoiceStatus {
  const totals = computeTotals({
    items: invoice.items,
    discount: invoice.discount,
    taxEnabled: false,
    taxRate: 0,
  });

  if (
    invoice.status === "paid" ||
    (invoice.amountPaid >= totals.total &&
      totals.total > 0 &&
      invoice.status !== "draft")
  ) {
    return "paid";
  }
  if (invoice.status === "draft") {
    return "draft";
  }
  const today = getTodayISO();
  if (invoice.dueDate < today && invoice.amountPaid < totals.total) {
    return "overdue";
  }
  return "sent";
}

export function getInvoiceTotals(
  invoice: Pick<InvoiceRecord, "items" | "discount" | "taxEnabled" | "taxRate">
) {
  return computeTotals({
    items: invoice.items,
    discount: invoice.discount,
    taxEnabled: false,
    taxRate: 0,
  });
}

interface AppStoreContextValue {
  userId: string;
  companyId: string;
  clients: ClientRecord[];
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
  company: CompanySettings;
  account: AccountSettings;
  hydrated: boolean;
  getClientById: (id: string) => ClientRecord | undefined;
  getInvoiceById: (id: string) => InvoiceRecord | undefined;
  createInvoice: (
    payload: InvoiceFormPayload,
    mode: InvoiceSaveMode
  ) => Promise<InvoiceRecord>;
  updateInvoice: (
    id: string,
    payload: InvoiceFormPayload,
    mode?: InvoiceSaveMode
  ) => Promise<InvoiceRecord | null>;
  changeInvoiceStatus: (
    id: string,
    status: StoredInvoiceStatus
  ) => Promise<void>;
  updateAmountPaid: (
    id: string,
    amountToAdd: number,
    method?: PaymentMethod
  ) => Promise<void>;
  deleteInvoice: (id: string) => Promise<void>;
  addClient: (payload: ClientFormPayload) => Promise<ClientRecord>;
  updateClient: (id: string, payload: ClientFormPayload) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  updateCompany: (patch: Partial<CompanySettings>) => Promise<CompanySettings>;
  updateAccount: (patch: Partial<AccountSettings>) => Promise<AccountSettings>;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function MockStoreProvider({
  children,
  initialData,
}: {
  children: React.ReactNode;
  initialData: InitialStoreData;
}) {
  const [clients, setClients] = useState<ClientRecord[]>(initialData.clients);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(initialData.invoices);
  const [payments, setPayments] = useState<PaymentRecord[]>(initialData.payments);
  const [company, setCompany] = useState<CompanySettings>(initialData.company);
  const [account, setAccount] = useState<AccountSettings>(initialData.account);

  useEffect(() => {
    setClients(initialData.clients);
    setInvoices(initialData.invoices);
    setPayments(initialData.payments);
    setCompany(initialData.company);
    setAccount(initialData.account);
  }, [initialData]);

  const getClientById = useCallback(
    (id: string) => clients.find((c) => c.id === id),
    [clients]
  );

  const getInvoiceById = useCallback(
    (id: string) => invoices.find((inv) => inv.id === id),
    [invoices]
  );

  const createInvoice = useCallback(
    async (
      payload: InvoiceFormPayload,
      mode: InvoiceSaveMode
    ): Promise<InvoiceRecord> => {
      const saved = await saveInvoiceAction(payload, mode);
      setInvoices((prev) => [saved, ...prev.filter((i) => i.id !== saved.id)]);
      return saved;
    },
    []
  );

  const updateInvoice = useCallback(
    async (
      id: string,
      payload: InvoiceFormPayload,
      mode?: InvoiceSaveMode
    ): Promise<InvoiceRecord | null> => {
      const existing = invoices.find((inv) => inv.id === id);
      if (existing?.status === "paid") {
        throw new Error("Une facture déjà payée est verrouillée.");
      }
      const resolvedMode: InvoiceSaveMode =
        mode ?? (existing?.status === "draft" ? "draft" : "partial");
      const saved = await saveInvoiceAction(payload, resolvedMode, id);
      setInvoices((prev) => prev.map((inv) => (inv.id === id ? saved : inv)));
      return saved;
    },
    [invoices]
  );

  const changeInvoiceStatus = useCallback(
    async (id: string, status: StoredInvoiceStatus) => {
      const updated = await changeInvoiceStatusAction(id, status);
      setInvoices((prev) => prev.map((inv) => (inv.id === id ? updated : inv)));
    },
    []
  );

  const updateAmountPaid = useCallback(
    async (id: string, amountToAdd: number, method: PaymentMethod = "wave") => {
      const updated = await addInvoicePaymentAction(id, amountToAdd, method);
      setInvoices((prev) => prev.map((inv) => (inv.id === id ? updated : inv)));
      setPayments((prev) => [
        {
          id: `pay-${Date.now().toString(36)}`,
          invoiceId: id,
          amount: Math.round(amountToAdd),
          paidOn: getTodayISO(),
          method,
        },
        ...prev,
      ]);
    },
    []
  );

  const deleteInvoice = useCallback(async (id: string) => {
    await deleteInvoiceAction(id);
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
    setPayments((prev) => prev.filter((p) => p.invoiceId !== id));
  }, []);

  const addClient = useCallback(
    async (payload: ClientFormPayload): Promise<ClientRecord> => {
      const created = await addClientAction(payload);
      setClients((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateClient = useCallback(
    async (id: string, payload: ClientFormPayload) => {
      const updated = await updateClientAction(id, payload);
      setClients((prev) => prev.map((c) => (c.id === id ? updated : c)));
    },
    []
  );

  const deleteClient = useCallback(async (id: string) => {
    await deleteClientAction(id);
    setClients((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const updateCompany = useCallback(
    async (patch: Partial<CompanySettings>): Promise<CompanySettings> => {
      const updated = await updateCompanyAction(patch);
      setCompany(updated);
      return updated;
    },
    []
  );

  const updateAccount = useCallback(
    async (patch: Partial<AccountSettings>): Promise<AccountSettings> => {
      const updated = await updateAccountAction(patch);
      setAccount(updated);
      return updated;
    },
    []
  );

  const value = useMemo<AppStoreContextValue>(
    () => ({
      userId: initialData.userId,
      companyId: initialData.companyId,
      clients,
      invoices,
      payments,
      company,
      account,
      hydrated: true,
      getClientById,
      getInvoiceById,
      createInvoice,
      updateInvoice,
      changeInvoiceStatus,
      updateAmountPaid,
      deleteInvoice,
      addClient,
      updateClient,
      deleteClient,
      updateCompany,
      updateAccount,
    }),
    [
      initialData.userId,
      initialData.companyId,
      clients,
      invoices,
      payments,
      company,
      account,
      getClientById,
      getInvoiceById,
      createInvoice,
      updateInvoice,
      changeInvoiceStatus,
      updateAmountPaid,
      deleteInvoice,
      addClient,
      updateClient,
      deleteClient,
      updateCompany,
      updateAccount,
    ]
  );

  return (
    <AppStoreContext.Provider value={value}>
      {children}
    </AppStoreContext.Provider>
  );
}

export function useMockStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error("useMockStore doit être utilisé dans MockStoreProvider.");
  }
  return ctx;
}
