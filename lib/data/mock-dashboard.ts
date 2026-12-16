export type EffectiveInvoiceStatus = "paid" | "sent" | "draft" | "overdue";

export type PaymentMethod =
  | "wave"
  | "orange_money"
  | "bank_transfer"
  | "cash";

export interface DashboardInvoice {
  id: string;
  number: string | null;
  subject: string;
  clientName: string;
  clientCompany: string;
  clientCity: string;
  clientPhone: string;
  issueDate: string; // YYYY-MM-DD
  dueDate: string;   // YYYY-MM-DD
  total: number;     // integer FCFA
  amountPaid: number; // integer FCFA
  status: EffectiveInvoiceStatus;
  lastPaymentMethod?: PaymentMethod;
  daysOverdue?: number;
}

export interface MonthlyRevenuePoint {
  month: string;
  fullMonth: string;
  facture: number;
  encaisse: number;
}

export interface PaymentChannelStat {
  method: PaymentMethod;
  label: string;
  amount: number;
  percentage: number;
  color: string;
}

export const CURRENT_USER = {
  fullName: "Moussa Diop",
  email: "moussa@diopstudio.sn",
  companyName: "Diop Digital Studio",
  city: "Dakar, Sénégal",
};

export const MONTHLY_REVENUE_12M: MonthlyRevenuePoint[] = [
  { month: "Jan", fullMonth: "Janvier 2026", facture: 1150000, encaisse: 1150000 },
  { month: "Fév", fullMonth: "Février 2026", facture: 1420000, encaisse: 1420000 },
  { month: "Mar", fullMonth: "Mars 2026", facture: 980000, encaisse: 980000 },
  { month: "Avr", fullMonth: "Avril 2026", facture: 1650000, encaisse: 1500000 },
  { month: "Mai", fullMonth: "Mai 2026", facture: 1890000, encaisse: 1890000 },
  { month: "Juin", fullMonth: "Juin 2026", facture: 1540000, encaisse: 1320000 },
  { month: "Juil", fullMonth: "Juillet 2026", facture: 1780000, encaisse: 1780000 },
  { month: "Août", fullMonth: "Août 2026", facture: 1290000, encaisse: 1100000 },
  { month: "Sep", fullMonth: "Septembre 2026", facture: 2140000, encaisse: 1950000 },
  { month: "Oct", fullMonth: "Octobre 2026", facture: 2450000, encaisse: 2100000 },
  { month: "Nov", fullMonth: "Novembre 2026", facture: 2680000, encaisse: 1920000 },
  { month: "Déc", fullMonth: "Décembre 2026", facture: 2845000, encaisse: 1465000 },
];

export const PAYMENT_CHANNELS: PaymentChannelStat[] = [
  { method: "wave", label: "Wave Business", amount: 3150000, percentage: 46, color: "#1DA1F2" },
  { method: "orange_money", label: "Orange Money", amount: 1850000, percentage: 27, color: "#FF7900" },
  { method: "bank_transfer", label: "Virement bancaire", amount: 1380000, percentage: 20, color: "#18181B" },
  { method: "cash", label: "Espèces", amount: 480000, percentage: 7, color: "#71717A" },
];

export const MOCK_RECENT_INVOICES: DashboardInvoice[] = [
  {
    id: "inv-0024",
    number: "FAC-2026-0024",
    subject: "Refonte plateforme e-commerce & API Wave",
    clientName: "Aminata Ndiaye",
    clientCompany: "Teranga Market SARL",
    clientCity: "Dakar",
    clientPhone: "+221 77 458 21 90",
    issueDate: "2026-12-08",
    dueDate: "2027-01-07",
    total: 1416000,
    amountPaid: 700000,
    status: "sent",
    lastPaymentMethod: "wave",
  },
  {
    id: "inv-0023",
    number: "FAC-2026-0023",
    subject: "Identité visuelle & charte graphique",
    clientName: "Koffi Kouassi",
    clientCompany: "Ivoire Agro Group",
    clientCity: "Abidjan",
    clientPhone: "+225 07 88 42 19 04",
    issueDate: "2026-12-03",
    dueDate: "2026-12-18",
    total: 885000,
    amountPaid: 885000,
    status: "paid",
    lastPaymentMethod: "orange_money",
  },
  {
    id: "inv-0022",
    number: "FAC-2026-0022",
    subject: "Audit UX application mobile fintech",
    clientName: "Cheikh Tidiane Fall",
    clientCompany: "SunuPay Technologies",
    clientCity: "Dakar",
    clientPhone: "+221 78 192 33 10",
    issueDate: "2026-11-05",
    dueDate: "2026-12-05",
    total: 767000,
    amountPaid: 250000,
    status: "overdue",
    lastPaymentMethod: "wave",
    daysOverdue: 8,
  },
  {
    id: "inv-0025",
    number: null,
    subject: "Accompagnement SEO & campagnes Q1 2027",
    clientName: "Fatou Binetou Sarr",
    clientCompany: "Clinique Almadies",
    clientCity: "Dakar",
    clientPhone: "+221 76 604 11 28",
    issueDate: "2026-12-11",
    dueDate: "2027-01-10",
    total: 531000,
    amountPaid: 0,
    status: "draft",
  },
  {
    id: "inv-0021",
    number: "FAC-2026-0021",
    subject: "Développement portail client B2B",
    clientName: "Oumar Traoré",
    clientCompany: "Bamako Logistique",
    clientCity: "Bamako",
    clientPhone: "+223 76 33 19 45",
    issueDate: "2026-10-28",
    dueDate: "2026-11-27",
    total: 1652000,
    amountPaid: 1652000,
    status: "paid",
    lastPaymentMethod: "bank_transfer",
  },
  {
    id: "inv-0020",
    number: "FAC-2026-0020",
    subject: "Maintenance infrastructure cloud (T4)",
    clientName: "Mariama Diallo",
    clientCompany: "Sahel Énergie SA",
    clientCity: "Dakar",
    clientPhone: "+221 77 310 74 52",
    issueDate: "2026-10-20",
    dueDate: "2026-11-19",
    total: 472000,
    amountPaid: 0,
    status: "overdue",
    daysOverdue: 24,
  },
  {
    id: "inv-0019",
    number: "FAC-2026-0019",
    subject: "Pack visibilité & shooting produit",
    clientName: "Awa Coulibaly",
    clientCompany: "Maison Karité",
    clientCity: "Abidjan",
    clientPhone: "+225 05 44 90 12 31",
    issueDate: "2026-11-18",
    dueDate: "2026-12-18",
    total: 413000,
    amountPaid: 0,
    status: "sent",
  },
  {
    id: "inv-0018",
    number: "FAC-2026-0018",
    subject: "Intégration comptable & formation équipe",
    clientName: "Ibrahima Kane",
    clientCompany: "Cabinet Atlantic",
    clientCity: "Saint-Louis",
    clientPhone: "+221 77 825 60 14",
    issueDate: "2026-10-12",
    dueDate: "2026-11-11",
    total: 354000,
    amountPaid: 0,
    status: "overdue",
    daysOverdue: 32,
  },
];

export const DASHBOARD_SUMMARY = {
  totalInvoicesCount: 24,
  monthlyInvoicesCount: 6,
  totalInvoiced: 11850000,
  totalInvoicedDelta: "+14,8 %",
  totalPaid: 8320000,
  collectionRate: 70,
  totalPending: 2186000,
  pendingCount: 4,
  totalOverdue: 1343000,
  overdueCount: 3,
};
