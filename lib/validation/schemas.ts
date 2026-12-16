import { z } from "zod";

const optionalEmailSchema = z
  .string()
  .trim()
  .max(160, "L'adresse email est trop longue.")
  .refine(
    (value) => value === "" || z.string().email().safeParse(value).success,
    "Adresse email invalide."
  )
  .optional()
  .default("");

const FIELD_LABELS: Record<string, string> = {
  name: "Nom",
  fullName: "Nom complet",
  ownerName: "Nom du responsable",
  owner: "Nom du responsable",
  email: "Email",
  phone: "Téléphone",
  address: "Adresse",
  city: "Ville",
  country: "Pays",
  taxId: "NINEA",
  rccm: "RCCM",
  invoicePrefix: "Préfixe de facturation",
  paymentTermsDays: "Délai de paiement",
  defaultNotes: "Notes par défaut",
  clientId: "Client",
  subject: "Objet",
  issueDate: "Date d'émission",
  dueDate: "Date d'échéance",
  items: "Lignes de facture",
  description: "Description",
  quantity: "Quantité",
  unitPrice: "Prix unitaire",
  discount: "Remise",
  amountPaid: "Montant payé",
};

export function formatZodError(error: z.ZodError, fallback: string): string {
  const issue = error.issues[0];
  if (!issue) return fallback;

  const firstKey = issue.path[0];
  const label =
    typeof firstKey === "string" ? FIELD_LABELS[firstKey] : undefined;

  const isGenericEnglish =
    !issue.message ||
    issue.message.startsWith("Invalid input") ||
    issue.message === "Required";

  const message = isGenericEnglish
    ? "Champ invalide ou manquant."
    : issue.message;

  return label ? `${label} : ${message}` : message;
}

export const clientSchema = z.object({
  name: z.string().trim().min(1, "Le nom complet est obligatoire.").max(120),
  company: z.string().trim().max(120).optional().default(""),
  email: optionalEmailSchema,
  phone: z.string().trim().max(40).optional().default(""),
  address: z.string().trim().max(240).optional().default(""),
  city: z.string().trim().max(80).optional().default("Dakar"),
  taxId: z.string().trim().max(80).optional().default(""),
});

export const invoiceItemSchema = z.object({
  id: z.string().optional(),
  description: z.string().trim().min(1, "Description requise.").max(300),
  quantity: z.number().finite().min(0, "Quantité invalide."),
  unitPrice: z.number().int().min(0, "Prix unitaire invalide."),
});

export const invoicePayloadSchema = z.object({
  id: z.string().uuid().optional(),
  clientId: z.string().uuid("Client invalide."),
  subject: z.string().trim().max(240).optional().default("Prestation de services"),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date d'émission invalide."),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date d'échéance invalide."),
  items: z
    .array(invoiceItemSchema)
    .min(1, "Ajoutez au moins une ligne de facture."),
  discount: z.number().int().min(0).optional().default(0),
  notes: z.string().trim().max(2000).optional().default(""),
  mode: z.enum(["draft", "paid", "partial"]),
  amountPaid: z.number().int().min(0).optional().default(0),
  paymentMethod: z
    .enum([
      "cash",
      "bank_transfer",
      "wave",
      "orange_money",
      "mtn_momo",
      "moov_money",
      "cheque",
      "other",
    ])
    .optional()
    .default("wave"),
});

export const companyUpdateSchema = z.object({
  name: z.string().trim().min(1, "Le nom de l'entreprise est obligatoire.").max(140),
  owner: z.string().trim().max(120).optional().default(""),
  email: optionalEmailSchema,
  phone: z.string().trim().max(40).optional().default(""),
  address: z.string().trim().max(240).optional().default(""),
  city: z.string().trim().max(80).optional().default("Dakar"),
  country: z.string().trim().max(80).optional().default("Sénégal"),
  taxId: z.string().trim().max(80).optional().default(""),
  rccm: z.string().trim().max(80).optional().default(""),
  logoPath: z.string().nullable().optional(),
  invoicePrefix: z
    .string()
    .trim()
    .min(1)
    .max(10)
    .regex(/^[A-Za-z0-9_-]+$/, "Préfixe invalide.")
    .optional(),
  paymentTermsDays: z.number().int().min(1).max(365).optional(),
  defaultNotes: z.string().trim().max(2000).optional(),
  paymentInfo: z
    .object({
      wave: z.string().trim().max(60).optional().default(""),
      orangeMoney: z.string().trim().max(60).optional().default(""),
      bank: z.string().trim().max(160).optional().default(""),
    })
    .optional(),
});

export const accountUpdateSchema = z.object({
  fullName: z.string().trim().min(1, "Le nom complet est obligatoire.").max(120),
  email: z.string().trim().email("Email invalide.").max(160),
  notifyOverdue: z.boolean(),
  notifyPayments: z.boolean(),
});

export const onboardingSchema = z.object({
  name: z.string().trim().min(1, "Le nom de l'entreprise est obligatoire.").max(140),
  ownerName: z.string().trim().max(120).optional().default(""),
  email: optionalEmailSchema,
  phone: z.string().trim().max(40).optional().default(""),
  address: z.string().trim().max(240).optional().default(""),
  city: z.string().trim().max(80).optional().default("Dakar"),
  country: z.string().trim().max(80).optional().default("Sénégal"),
  taxId: z.string().trim().max(80).optional().default(""),
});
