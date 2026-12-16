"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  FileCheck2,
  FileText,
  Hash,
  Lock,
  Menu,
  MessageCircle,
  PieChart,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Star,
  X,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LandingPageProps {
  isAuthenticated?: boolean;
}

const TRUST_METHODS = [
  "Wave Business",
  "Orange Money",
  "MTN MoMo",
  "Moov Money",
  "Virement",
  "Espèces",
];

const AUDIENCES = [
  {
    title: "Freelances & créatifs",
    desc: "Facturez juste après l'appel client et encaissez plus vite.",
    example: "Ex. 250 000 FCFA",
  },
  {
    title: "Agences & consultants",
    desc: "Gérez vos acomptes de 50 % et soldes sans tableur.",
    example: "Ex. 1 200 000 FCFA",
  },
  {
    title: "Commerçants & boutiques",
    desc: "Un reçu PDF propre envoyé en 10 secondes sur WhatsApp.",
    example: "Ex. 75 000 FCFA",
  },
  {
    title: "Artisans & BTP",
    desc: "Détaillez matériaux, main-d'œuvre et tranches de paiement.",
    example: "Ex. 2 400 000 FCFA",
  },
  {
    title: "Formateurs & coachs",
    desc: "Factures conformes avec votre NINEA, RCCM et logo.",
    example: "Ex. 450 000 FCFA",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Avant je bricolais sur Word et je perdais mes numéros de facture. Aujourd'hui j'envoie un PDF propre avec mon Wave en 2 minutes depuis mon téléphone.",
    author: "Moussa Ndiaye",
    role: "Studio Teranga · Dakar",
    initials: "MN",
  },
  {
    quote:
      "Le suivi des acomptes et du reste à payer change tout pour mes chantiers. Mes clients savent exactement ce qu'il reste à régler.",
    author: "Awa Koné",
    role: "Ivoire Bâtiment · Abidjan",
    initials: "AK",
  },
  {
    quote:
      "Les factures payées sont verrouillées automatiquement et le tableau de bord me montre immédiatement qui relancer. Simple et carré.",
    author: "Ibrahima Traoré",
    role: "Sahel Conseil · Bamako",
    initials: "IT",
  },
];

const FAQ_ITEMS = [
  {
    q: "Mes factures sont-elles en FCFA ?",
    a: "Oui, tous les montants sont calculés en FCFA entiers avec un espace comme séparateur de milliers (ex. 850 000 FCFA), sans erreur d'arrondi.",
  },
  {
    q: "Puis-je enregistrer un acompte ?",
    a: "Oui, en 1 clic (25 %, 50 %, 100 % ou montant libre). IziFacture calcule automatiquement le reste à payer et affiche le badge Partiel.",
  },
  {
    q: "Puis-je ajouter mon logo, NINEA et RCCM ?",
    a: "Oui, importez votre logo PNG, JPG ou SVG et renseignez votre NINEA, RCCM ainsi que vos numéros Wave Business et Orange Money dans les paramètres.",
  },
  {
    q: "Pourquoi verrouiller une facture payée ?",
    a: "Une fois soldée, une facture ne peut plus être modifiée accidentellement. Votre comptabilité reste propre et fiable à chaque contrôle.",
  },
  {
    q: "Est-ce que ça marche sur mon téléphone Android ?",
    a: "Oui, toute l'interface est pensée mobile-first pour créer des factures, suivre vos encaissements et télécharger des PDF depuis votre smartphone.",
  },
  {
    q: "Mes données sont-elles sécurisées ?",
    a: "Oui, vos clients, factures et paiements sont hébergés sur Supabase avec chiffrement, authentification sécurisée et isolation stricte par entreprise.",
  },
];

export function LandingPage({ isAuthenticated = false }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sampleOpen, setSampleOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">(
    "monthly"
  );
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const primaryHref = isAuthenticated ? "/dashboard" : "/signup";
  const newInvoiceHref = isAuthenticated ? "/invoices/new" : "/signup";
  const authHref = isAuthenticated ? "/dashboard" : "/login";

  const proPrice = billingCycle === "monthly" ? "5 000" : "4 000";
  const teamPrice = billingCycle === "monthly" ? "15 000" : "12 000";

  return (
    <div className="min-h-screen bg-white text-[#18181B] antialiased pb-20 md:pb-0">
      {/* 1. NAVBAR (Mobile-first + Desktop Links) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E7E7E9]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-8 h-8 rounded-lg bg-[#F2542D] flex items-center justify-center text-white shadow-[0_2px_10px_rgba(242,84,45,0.35)]">
              <ReceiptText className="w-4 h-4" />
            </span>
            <span className="font-display text-[20px] font-bold text-[#18181B] tracking-tight">
              IziFacture
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[#52525B]"
          >
            <a
              href="#comment-ca-marche"
              className="hover:text-[#18181B] transition-colors"
            >
              Comment ça marche
            </a>
            <a
              href="#fonctionnalites"
              className="hover:text-[#18181B] transition-colors"
            >
              Fonctionnalités
            </a>
            <a
              href="#tarifs"
              className="hover:text-[#18181B] transition-colors"
            >
              Tarifs
            </a>
            <a href="#faq" className="hover:text-[#18181B] transition-colors">
              FAQ
            </a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href={authHref}
              className="text-[13px] font-semibold text-[#18181B] hover:text-[#F2542D] px-2.5 py-2 transition-colors"
            >
              {isAuthenticated ? "Tableau de bord" : "Connexion"}
            </Link>

            <Link
              href={primaryHref}
              className="hidden md:inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#F2542D] hover:bg-[#E04420] text-white text-[13px] font-semibold shadow-[0_6px_18px_-3px_rgba(242,84,45,0.38)] hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-200"
            >
              {isAuthenticated ? "Nouvelle facture" : "Essai gratuit"}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-white text-[#18181B] border border-[#E7E7E9] hover:bg-[#FAF7F4] transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden animate-fade-in-down border-t border-[#E7E7E9] bg-white px-4 py-4 space-y-2">
            <a
              href="#comment-ca-marche"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-[14px] font-medium text-[#18181B] hover:bg-[#FAF7F4]"
            >
              Comment ça marche
            </a>
            <a
              href="#fonctionnalites"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-[14px] font-medium text-[#18181B] hover:bg-[#FAF7F4]"
            >
              Fonctionnalités
            </a>
            <a
              href="#tarifs"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-[14px] font-medium text-[#18181B] hover:bg-[#FAF7F4]"
            >
              Tarifs en FCFA
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-[14px] font-medium text-[#18181B] hover:bg-[#FAF7F4]"
            >
              Questions fréquentes
            </a>
            <div className="pt-2 border-t border-[#E7E7E9] flex flex-col gap-2">
              <Link
                href={primaryHref}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center min-h-[44px] rounded-lg bg-[#F2542D] text-white text-[14px] font-semibold"
              >
                {isAuthenticated
                  ? "Accéder à mon espace"
                  : "Créer un compte gratuit"}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 2. HERO (Mobile-first vertical -> Desktop 2 columns) */}
        <section className="bg-[#FAF7F4] border-b border-[#E7E7E9]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & Conversion CTAs */}
            <div className="lg:col-span-6 flex flex-col gap-5">
              <div className="inline-flex items-center gap-2 w-fit px-3.5 py-1.5 rounded-full bg-[#FFF1EB] border border-[#FBD5C5] text-[#C93B18]">
                <span className="text-[12px] font-semibold tracking-tight">
                  🇸🇳 🇨🇮 🇲🇱 Conçu pour la zone UEMOA
                </span>
              </div>

              <h1 className="font-display text-[38px] leading-[42px] sm:text-[50px] sm:leading-[54px] lg:text-[56px] lg:leading-[60px] font-bold tracking-[-1.2px] text-[#18181B] text-balance">
                Facturez en FCFA. Faites-vous payer sur Wave.
              </h1>

              <p className="text-[15.5px] sm:text-[17px] leading-[26px] text-[#52525B] text-pretty max-w-xl">
                Créez une facture professionnelle en 2 minutes, envoyez-la en
                PDF avec votre logo et suivez chaque franc encaissé :{" "}
                <strong className="font-semibold text-[#18181B]">
                  Wave Business, Orange Money, virement ou espèces
                </strong>
                .
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href={newInvoiceHref}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-lg bg-[#F2542D] hover:bg-[#E04420] text-white text-[15px] font-semibold shadow-[0_8px_24px_-4px_rgba(242,84,45,0.4)] hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-200"
                >
                  Créer ma première facture
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setSampleOpen(true)}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-lg bg-white hover:bg-[#FAFAFA] text-[#18181B] border border-[#E7E7E9] hover:border-[#D4D4D8] text-[14.5px] font-semibold active:scale-[0.98] transition-all duration-200"
                >
                  <FileText className="w-4 h-4 text-[#71717A]" />
                  Voir une facture exemple
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] text-[#71717A] pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" />
                  Gratuit pour commencer
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" />
                  Sans carte bancaire
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" />
                  100 % en français
                </span>
              </div>

              {/* Micro Social Proof */}
              <div className="pt-3 border-t border-[#E7E7E9]/80 flex items-center gap-3">
                <div className="flex -space-x-2">
                  {["MN", "AK", "IT", "FD"].map((ini) => (
                    <span
                      key={ini}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FAF7F4] bg-[#1F1F1F] text-[10.5px] font-semibold text-white"
                    >
                      {ini}
                    </span>
                  ))}
                </div>
                <div className="text-[12.5px]">
                  <div className="flex items-center gap-1 text-[#F2542D]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="w-3.5 h-3.5 fill-[#F2542D] text-[#F2542D]"
                      />
                    ))}
                    <span className="ml-1 font-semibold text-[#18181B] tabular-nums">
                      4,9/5
                    </span>
                  </div>
                  <p className="text-[#71717A]">
                    Adopté par des freelances, agences &amp; PME de l&apos;UEMOA
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Live A4 Invoice Sheet + PAYÉE Stamp + Notifications */}
            <div className="lg:col-span-6 flex flex-col gap-3">
              <div className="relative bg-white border border-[#E7E7E9] rounded-t-2xl shadow-[0_14px_40px_-14px_rgba(24,24,27,0.12)] pt-6 px-5 sm:px-7 pb-10 perforated-edge-bottom">
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E7E7E9]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded-md bg-[#F2542D] text-white text-[10px] font-bold flex items-center justify-center">
                        AK
                      </span>
                      <p className="text-[14px] font-semibold text-[#18181B]">
                        Atelier Kora
                      </p>
                    </div>
                    <p className="text-[12.5px] text-[#71717A] mt-1">
                      Facturé à : Studio Teranga, Dakar
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] font-semibold text-[#18181B] tabular-nums">
                      FAC-2026-0042
                    </p>
                    <span className="inline-flex mt-1.5 px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[11.5px] font-semibold">
                      Payée
                    </span>
                  </div>
                </div>

                <div className="py-4 flex flex-col gap-2.5 border-b border-[#E7E7E9] text-[13px]">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#52525B]">Identité visuelle</span>
                    <span className="font-semibold text-[#18181B] tabular-nums">
                      450 000 FCFA
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#52525B]">
                      Maquettes site vitrine
                    </span>
                    <span className="font-semibold text-[#18181B] tabular-nums">
                      300 000 FCFA
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#52525B]">Gabarits sociaux</span>
                    <span className="font-semibold text-[#18181B] tabular-nums">
                      100 000 FCFA
                    </span>
                  </div>
                </div>

                <div className="pt-4 flex items-baseline justify-between">
                  <span className="text-[12.5px] font-medium text-[#71717A]">
                    Total net à payer
                  </span>
                  <span className="font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-[#18181B] tabular-nums">
                    850 000 FCFA
                  </span>
                </div>

                {/* Tampon PAYÉE */}
                <div
                  aria-hidden="true"
                  className="animate-stamp pointer-events-none absolute top-[72px] right-[18px] sm:right-[28px] select-none"
                >
                  <svg
                    width="142"
                    height="62"
                    viewBox="0 0 168 74"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect
                      x="3"
                      y="3"
                      width="162"
                      height="68"
                      rx="8"
                      stroke="#047857"
                      strokeWidth="4"
                      fill="#ECFDF5"
                      fillOpacity="0.45"
                    />
                    <rect
                      x="8"
                      y="8"
                      width="152"
                      height="58"
                      rx="5"
                      stroke="#047857"
                      strokeWidth="1.2"
                      strokeDasharray="4 2"
                    />
                    <text
                      x="84"
                      y="47"
                      textAnchor="middle"
                      fill="#047857"
                      fontFamily="var(--font-bricolage), sans-serif"
                      fontWeight="800"
                      fontSize="30"
                      letterSpacing="3"
                    >
                      PAYÉE
                    </text>
                  </svg>
                </div>
              </div>

              {/* Compact Payment Notifications */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="bg-white border border-[#E7E7E9] rounded-xl p-3 flex items-center justify-between gap-2 shadow-sm">
                  <span className="text-[12px] font-semibold text-[#18181B]">
                    ✓ Paiement Wave reçu
                  </span>
                  <span className="text-[12.5px] font-bold text-[#047857] tabular-nums whitespace-nowrap">
                    850 000 FCFA
                  </span>
                </div>
                <div className="bg-white border border-[#E7E7E9] rounded-xl p-3 flex items-center justify-between gap-2 shadow-sm">
                  <span className="text-[12px] text-[#52525B] truncate">
                    Acompte 300 000 · Reste 550 000
                  </span>
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] text-[11px] font-semibold">
                    Partiel
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. BANDEAU DE CONFIANCE */}
        <section className="bg-white border-b border-[#E7E7E9] px-4 sm:px-6 py-6">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <div className="flex flex-wrap justify-center md:justify-start gap-2">
              {TRUST_METHODS.map((method) => (
                <span
                  key={method}
                  className="px-3 py-1 rounded-full bg-[#FAF7F4] border border-[#E7E7E9] text-[12px] font-semibold text-[#18181B]"
                >
                  {method}
                </span>
              ))}
            </div>
            <p className="text-[12.5px] text-[#71717A] tabular-nums">
              Numéros +221, +225, +223… · Dates JJ/MM/AAAA · NINEA &amp; RCCM
            </p>
          </div>
        </section>

        {/* 4. AVANT / APRÈS */}
        <section className="bg-white border-b border-[#E7E7E9] px-4 sm:px-6 py-14 sm:py-20">
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="max-w-2xl">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[#F2542D]">
                Fini le bricolage
              </span>
              <h2 className="mt-2 font-display text-[30px] leading-[36px] sm:text-[40px] sm:leading-[46px] font-bold tracking-tight text-[#18181B]">
                Du carnet à souches à la facture nette.
              </h2>
            </div>

            <div className="rounded-2xl border border-[#E7E7E9] overflow-hidden grid grid-cols-1 md:grid-cols-2">
              <div className="p-6 sm:p-8 bg-[#FAF7F4] border-b-2 md:border-b-0 md:border-r-2 border-dashed border-[#E7E7E9] space-y-4">
                <span className="inline-flex px-2.5 py-1 rounded-md bg-[#F4F4F5] border border-[#E4E4E7] text-[#52525B] text-[12px] font-semibold">
                  Avant
                </span>
                <ul className="space-y-3 text-[14px] text-[#71717A]">
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
                    Modèle Word bricolé qui se décale à chaque ligne
                  </li>
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
                    Numéros de factures en double ou oubliés
                  </li>
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
                    Captures Wave perdues dans vos discussions WhatsApp
                  </li>
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
                    Difficile de savoir qui vous doit encore un solde
                  </li>
                </ul>
              </div>

              <div className="p-6 sm:p-8 bg-white space-y-4">
                <span className="inline-flex px-2.5 py-1 rounded-md bg-[#FFF1EB] border border-[#FBD5C5] text-[#C93B18] text-[12px] font-semibold">
                  Avec IziFacture
                </span>
                <ul className="space-y-3 text-[14px] text-[#18181B] font-medium">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    Numérotation automatique sans doublon (FAC-2026-0001)
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    Aperçu imprimable en direct à côté de votre formulaire
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    Acomptes &amp; reste à payer calculés automatiquement
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    PDF pro avec logo, NINEA, RCCM et numéros de paiement
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. COMMENT ÇA MARCHE */}
        <section
          id="comment-ca-marche"
          className="bg-[#FAF7F4] border-b border-[#E7E7E9] px-4 sm:px-6 py-14 sm:py-20"
        >
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="max-w-xl">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[#F2542D]">
                Prise en main immédiate
              </span>
              <h2 className="mt-2 font-display text-[30px] leading-[36px] sm:text-[40px] sm:leading-[46px] font-bold tracking-tight text-[#18181B]">
                Trois gestes. Deux minutes.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              <article className="bg-white border border-[#E7E7E9] rounded-2xl p-6 flex flex-col gap-3 shadow-card">
                <span className="font-display text-[28px] font-bold text-[#C93B18]">
                  01
                </span>
                <h3 className="text-[17px] font-semibold text-[#18181B]">
                  Choisissez votre client
                </h3>
                <p className="text-[13.5px] leading-relaxed text-[#71717A]">
                  Nom, entreprise, téléphone (+221, +225…) et ville en 1 tap.
                  Même sans email client.
                </p>
              </article>

              <article className="bg-white border border-[#E7E7E9] rounded-2xl p-6 flex flex-col gap-3 shadow-card">
                <span className="font-display text-[28px] font-bold text-[#C93B18]">
                  02
                </span>
                <h3 className="text-[17px] font-semibold text-[#18181B]">
                  Ajoutez vos lignes
                </h3>
                <p className="text-[13.5px] leading-relaxed text-[#71717A]">
                  Quantité × prix unitaire en FCFA entiers, échéance en 1 clic
                  (+15 j, +30 j, +45 j).
                </p>
              </article>

              <article className="bg-white border border-[#E7E7E9] rounded-2xl p-6 flex flex-col gap-3 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[28px] font-bold text-[#C93B18]">
                    03
                  </span>
                  <span className="px-2 py-0.5 rounded border-2 border-[#047857] text-[#047857] font-display text-[11px] font-bold -rotate-[8deg]">
                    PAYÉE
                  </span>
                </div>
                <h3 className="text-[17px] font-semibold text-[#18181B]">
                  Validez et encaissez
                </h3>
                <p className="text-[13.5px] leading-relaxed text-[#71717A]">
                  Payée totalement ou avec acompte (25 % / 50 % / 100 %), puis
                  PDF prêt à envoyer.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 6. FONCTIONNALITÉS (Bento Grid responsive) */}
        <section
          id="fonctionnalites"
          className="bg-white border-b border-[#E7E7E9] px-4 sm:px-6 py-14 sm:py-20"
        >
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="max-w-2xl">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[#F2542D]">
                Pensé pour votre quotidien
              </span>
              <h2 className="mt-2 font-display text-[30px] leading-[36px] sm:text-[40px] sm:leading-[46px] font-bold tracking-tight text-[#18181B]">
                Tout ce qu&apos;il faut pour facturer sérieusement.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              <article className="bg-[#FAF7F4] border border-[#E7E7E9] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1EB] border border-[#FBD5C5] text-[#F2542D]">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#18181B]">
                    Aperçu en direct
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#71717A]">
                    Remplissez vos lignes à gauche, votre facture prête à
                    imprimer se met à jour en direct à droite.
                  </p>
                </div>
              </article>

              <article className="bg-white border border-[#E7E7E9] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309]">
                    <PieChart className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] text-[11.5px] font-semibold">
                    Partiel
                  </span>
                </div>
                <div className="space-y-2.5">
                  <h3 className="text-[16px] font-semibold text-[#18181B]">
                    Acomptes &amp; reste à payer
                  </h3>
                  <div className="w-full h-2 rounded-full bg-[#E7E7E9] overflow-hidden">
                    <div className="h-full w-3/5 bg-[#B45309] rounded-full" />
                  </div>
                  <p className="text-[12.5px] font-semibold text-[#18181B] tabular-nums">
                    Reçu 300 000 FCFA · Reste 200 000 FCFA
                  </p>
                </div>
              </article>

              <article className="bg-white border border-[#E7E7E9] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857]">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#18181B]">
                    Factures payées verrouillées
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#71717A]">
                    Une facture payée est protégée contre toute modification.
                    Vos comptes restent propres et fiables.
                  </p>
                </div>
              </article>

              <article className="bg-white border border-[#E7E7E9] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F4F5] border border-[#E7E7E9] text-[#18181B]">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#18181B]">
                    PDF professionnel
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#71717A]">
                    Logo, NINEA, RCCM et vos numéros Wave Business / Orange
                    Money imprimés proprement.
                  </p>
                </div>
              </article>

              <article className="bg-white border border-[#E7E7E9] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]">
                  <BellRing className="w-5 h-5" />
                </div>
                <div className="space-y-2.5">
                  <h3 className="text-[16px] font-semibold text-[#18181B]">
                    Relances des retards
                  </h3>
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#FAF7F4] border border-[#E7E7E9]">
                    <span className="text-[12.5px] text-[#18181B] font-medium">
                      FAC-2026-0031 · Abidjan
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[11px] font-semibold tabular-nums">
                      +12 j
                    </span>
                  </div>
                </div>
              </article>

              <article className="bg-white border border-[#E7E7E9] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1EB] border border-[#FBD5C5] text-[#F2542D]">
                  <Hash className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#18181B]">
                    Numérotation automatique
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#71717A] tabular-nums">
                    FAC-2026-0001 → 0002 → 0003 avec votre préfixe personnalisé
                    et sans aucun doublon.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 7. SECTION SOMBRE : APERÇU DU TABLEAU DE BORD */}
        <section className="bg-[#1F1F1F] bogolan-pattern px-4 sm:px-6 py-14 sm:py-20 text-white">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-xl">
                <span className="text-[12px] font-semibold uppercase tracking-wider text-[#F2542D]">
                  Tableau de bord en temps réel
                </span>
                <h2 className="mt-2 font-display text-[30px] leading-[36px] sm:text-[40px] sm:leading-[46px] font-bold tracking-tight text-white">
                  Sachez exactement où en est votre argent.
                </h2>
                <p className="mt-2 text-[14.5px] sm:text-[15.5px] text-[#A1A1AA]">
                  Filtrez par semaine, par mois ou par date sur votre téléphone
                  Android comme sur votre ordinateur.
                </p>
              </div>
              <Link
                href={primaryHref}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#F2542D] hover:text-white transition-colors shrink-0"
              >
                Ouvrir mon tableau de bord
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 4 KPI Cards (2x2 mobile -> 4 cols desktop) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-[#2A2A2A] border border-[#363638] rounded-xl p-4 sm:p-5">
                <p className="text-[12px] font-medium text-[#A1A1AA]">
                  Facturé
                </p>
                <p className="text-[18px] sm:text-[22px] font-bold text-white tabular-nums mt-1">
                  4 250 000 FCFA
                </p>
              </div>
              <div className="bg-[#2A2A2A] border border-[#363638] rounded-xl p-4 sm:p-5">
                <p className="text-[12px] font-medium text-[#A1A1AA]">
                  Encaissé
                </p>
                <p className="text-[18px] sm:text-[22px] font-bold text-[#A7F3D0] tabular-nums mt-1">
                  3 100 000 FCFA
                </p>
              </div>
              <div className="bg-[#2A2A2A] border border-[#363638] rounded-xl p-4 sm:p-5">
                <p className="text-[12px] font-medium text-[#A1A1AA]">
                  En attente
                </p>
                <p className="text-[18px] sm:text-[22px] font-bold text-[#FED7AA] tabular-nums mt-1">
                  850 000 FCFA
                </p>
              </div>
              <div className="bg-[#2A2A2A] border border-[#363638] rounded-xl p-4 sm:p-5">
                <p className="text-[12px] font-medium text-[#A1A1AA]">
                  En retard
                </p>
                <p className="text-[18px] sm:text-[22px] font-bold text-[#FECACA] tabular-nums mt-1">
                  300 000 FCFA
                </p>
              </div>
            </div>

            {/* Zebra-striped Preview List */}
            <div className="bg-white text-[#18181B] rounded-2xl divide-y divide-[#E7E7E9] overflow-hidden shadow-xl">
              <div className="p-4 sm:px-6 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[14px] font-semibold">Studio Teranga</p>
                  <p className="text-[12.5px] text-[#71717A] tabular-nums">
                    FAC-2026-0042 · Wave Business · 850 000 FCFA
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[11.5px] font-semibold shrink-0">
                  Payée
                </span>
              </div>
              <div className="p-4 sm:px-6 flex items-center justify-between gap-3 bg-[#FAF7F4]">
                <div>
                  <p className="text-[14px] font-semibold">Ivoire Bâtiment</p>
                  <p className="text-[12.5px] text-[#71717A] tabular-nums">
                    FAC-2026-0041 · Reste : 200 000 FCFA / 500 000 FCFA
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] text-[11.5px] font-semibold shrink-0">
                  Partiel
                </span>
              </div>
              <div className="p-4 sm:px-6 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[14px] font-semibold">Boutique Sahel</p>
                  <p className="text-[12.5px] text-[#71717A] tabular-nums">
                    FAC-2026-0031 · +12 j de retard · 300 000 FCFA
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[11.5px] font-semibold shrink-0">
                  En retard
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 8. POUR QUI ? + TÉMOIGNAGES */}
        <section className="bg-[#FAF7F4] border-b border-[#E7E7E9] py-14 sm:py-20">
          <div className="max-w-6xl mx-auto space-y-10">
            <div className="px-4 sm:px-6">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[#F2542D]">
                Adapté à votre métier
              </span>
              <h2 className="mt-2 font-display text-[30px] leading-[36px] sm:text-[40px] sm:leading-[46px] font-bold tracking-tight text-[#18181B]">
                Pour qui ?
              </h2>
            </div>

            {/* Snap scroll on mobile, 5-column grid on desktop */}
            <div className="flex lg:grid lg:grid-cols-5 gap-4 overflow-x-auto lg:overflow-visible snap-x px-4 sm:px-6 pb-2 lg:pb-0">
              {AUDIENCES.map((item) => (
                <article
                  key={item.title}
                  className="snap-start shrink-0 w-[250px] lg:w-auto bg-white border border-[#E7E7E9] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-card"
                >
                  <div>
                    <h3 className="text-[15.5px] font-semibold text-[#18181B]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#71717A]">
                      {item.desc}
                    </p>
                  </div>
                  <p className="text-[13px] font-semibold text-[#C93B18] tabular-nums">
                    {item.example}
                  </p>
                </article>
              ))}
            </div>

            {/* Testimonials */}
            <div className="px-4 sm:px-6 pt-4 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {TESTIMONIALS.map((t) => (
                <article
                  key={t.author}
                  className="bg-white border border-[#E7E7E9] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-card"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-0.5 text-[#F2542D]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className="w-3.5 h-3.5 fill-[#F2542D] text-[#F2542D]"
                        />
                      ))}
                    </div>
                    <p className="text-[13.5px] leading-relaxed text-[#18181B]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 pt-3 border-t border-[#F4F4F5]">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF1EB] border border-[#FBD5C5] text-[11px] font-bold text-[#C93B18]">
                      {t.initials}
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-[#18181B]">
                        {t.author}
                      </p>
                      <p className="text-[11.5px] text-[#71717A]">{t.role}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 9. TARIFS EN FCFA */}
        <section
          id="tarifs"
          className="bg-white border-b border-[#E7E7E9] px-4 sm:px-6 py-14 sm:py-20"
        >
          <div className="max-w-6xl mx-auto space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
              <div>
                <span className="text-[12px] font-semibold uppercase tracking-wider text-[#F2542D]">
                  Tarifs transparents
                </span>
                <h2 className="mt-2 font-display text-[30px] leading-[36px] sm:text-[40px] sm:leading-[46px] font-bold tracking-tight text-[#18181B]">
                  Des tarifs clairs, en FCFA.
                </h2>
                <p className="mt-1.5 text-[14.5px] text-[#71717A]">
                  Commencez gratuitement aujourd&apos;hui, passez à Pro quand
                  votre activité décolle.
                </p>
              </div>

              {/* Monthly / Annual Billing Switch */}
              <div className="inline-flex items-center rounded-xl bg-[#F4F4F5] p-1 border border-[#E7E7E9] self-start">
                <button
                  type="button"
                  onClick={() => setBillingCycle("monthly")}
                  className={cn(
                    "px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-all",
                    billingCycle === "monthly"
                      ? "bg-white text-[#18181B] shadow-sm"
                      : "text-[#71717A] hover:text-[#18181B]"
                  )}
                >
                  Mensuel
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("annual")}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-all",
                    billingCycle === "annual"
                      ? "bg-white text-[#18181B] shadow-sm"
                      : "text-[#71717A] hover:text-[#18181B]"
                  )}
                >
                  Annuel
                  <span className="rounded-full bg-[#FFF1EB] border border-[#FBD5C5] px-2 py-0.5 text-[10.5px] font-bold text-[#C93B18]">
                    -20 %
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {/* Gratuit */}
              <article className="bg-white border border-[#E7E7E9] rounded-2xl p-6 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <h3 className="font-display text-[22px] font-bold text-[#18181B]">
                    Gratuit
                  </h3>
                  <p className="font-display text-[32px] font-bold text-[#18181B] tabular-nums">
                    0 FCFA{" "}
                    <span className="font-sans text-[13px] font-normal text-[#71717A]">
                      / mois
                    </span>
                  </p>
                  <p className="text-[13.5px] text-[#71717A]">
                    Pour démarrer et envoyer vos premières factures pro.
                  </p>
                  <ul className="space-y-2.5 pt-2 text-[13.5px] text-[#18181B]">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#047857] shrink-0" />
                      Jusqu&apos;à 5 factures / mois
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#047857] shrink-0" />
                      Clients illimités
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#047857] shrink-0" />
                      Export PDF &amp; aperçu imprimable
                    </li>
                  </ul>
                </div>

                <Link
                  href={primaryHref}
                  className="w-full inline-flex items-center justify-center min-h-[44px] rounded-lg border border-[#E7E7E9] bg-[#FAFAFA] hover:bg-[#F4F4F5] text-[#18181B] text-[14px] font-semibold transition-colors"
                >
                  Commencer gratuitement
                </Link>
              </article>

              {/* Pro */}
              <article className="relative bg-white border-2 border-[#F2542D] rounded-2xl p-6 flex flex-col justify-between gap-6 shadow-[0_14px_34px_-12px_rgba(242,84,45,0.25)]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-[22px] font-bold text-[#18181B]">
                      Pro
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF1EB] border border-[#FBD5C5] text-[#C93B18] text-[11.5px] font-semibold">
                      <Sparkles className="w-3 h-3" />
                      Le plus choisi
                    </span>
                  </div>
                  <p className="font-display text-[32px] font-bold text-[#18181B] tabular-nums">
                    {proPrice} FCFA{" "}
                    <span className="font-sans text-[13px] font-normal text-[#71717A]">
                      / mois
                    </span>
                  </p>
                  <p className="text-[13.5px] text-[#71717A]">
                    Pour les entrepreneurs actifs qui veulent tout suivre.
                  </p>
                  <ul className="space-y-2.5 pt-2 text-[13.5px] text-[#18181B]">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#047857] shrink-0" />
                      Factures &amp; clients illimités
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#047857] shrink-0" />
                      Logo, NINEA, RCCM &amp; Wave/OM sur PDF
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#047857] shrink-0" />
                      Gestion des acomptes &amp; relances
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#047857] shrink-0" />
                      Tableau de bord complet &amp; filtres
                    </li>
                  </ul>
                </div>

                <Link
                  href={primaryHref}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-lg bg-[#F2542D] hover:bg-[#E04420] text-white text-[14px] font-semibold shadow-[0_6px_18px_-3px_rgba(242,84,45,0.4)] transition-all"
                >
                  Choisir l&apos;offre Pro
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </article>

              {/* Équipe */}
              <article className="bg-white border border-[#E7E7E9] rounded-2xl p-6 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <h3 className="font-display text-[22px] font-bold text-[#18181B]">
                    Équipe
                  </h3>
                  <p className="font-display text-[32px] font-bold text-[#18181B] tabular-nums">
                    {teamPrice} FCFA{" "}
                    <span className="font-sans text-[13px] font-normal text-[#71717A]">
                      / mois
                    </span>
                  </p>
                  <p className="text-[13.5px] text-[#71717A]">
                    Pour les cabinets, agences et PME multi-collaborateurs.
                  </p>
                  <ul className="space-y-2.5 pt-2 text-[13.5px] text-[#18181B]">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#047857] shrink-0" />
                      Tout le forfait Pro inclus
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#047857] shrink-0" />
                      Plusieurs utilisateurs &amp; rôles
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#047857] shrink-0" />
                      Catalogue produits &amp; support prioritaire
                    </li>
                  </ul>
                </div>

                <Link
                  href={primaryHref}
                  className="w-full inline-flex items-center justify-center min-h-[44px] rounded-lg border border-[#E7E7E9] bg-[#FAFAFA] hover:bg-[#F4F4F5] text-[#18181B] text-[14px] font-semibold transition-colors"
                >
                  Démarrer avec Équipe
                </Link>
              </article>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-[#71717A]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#047857]" />
                Paiement de l&apos;abonnement par Wave ou Orange Money
              </span>
              <span>· Sans engagement · Annulable en 1 clic</span>
            </div>
          </div>
        </section>

        {/* 10. FAQ */}
        <section id="faq" className="bg-[#FAF7F4] px-4 sm:px-6 py-14 sm:py-20">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center">
              <h2 className="font-display text-[30px] leading-[36px] sm:text-[38px] sm:leading-[44px] font-bold tracking-tight text-[#18181B]">
                Questions fréquentes
              </h2>
              <p className="mt-1.5 text-[14px] text-[#71717A]">
                Tout ce qu&apos;il faut savoir avant de créer votre compte.
              </p>
            </div>

            <div className="flex flex-col divide-y divide-[#E7E7E9] border border-[#E7E7E9] rounded-2xl bg-white overflow-hidden">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-3 min-h-[56px] px-5 py-3.5 text-left hover:bg-[#FAF7F4]/60 transition-colors"
                    >
                      <span className="text-[14px] font-semibold text-[#18181B]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={cn(
                          "w-4 h-4 text-[#71717A] shrink-0 transition-transform duration-200",
                          isOpen && "rotate-180 text-[#F2542D]"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-[13.5px] leading-relaxed text-[#71717A]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 11. CTA FINAL (Ticket perforé orange) */}
        <section className="relative bg-[#F2542D] overflow-hidden px-4 sm:px-6 py-16 sm:py-20 text-center">
          <div
            className="absolute top-0 left-0 right-0 h-3 perforated-ticket-top"
            aria-hidden="true"
          />
          <div
            className="absolute bottom-0 left-0 right-0 h-3 perforated-ticket-bottom"
            aria-hidden="true"
          />
          <div className="relative max-w-2xl mx-auto flex flex-col items-center gap-5">
            <h2 className="font-display text-[30px] leading-[36px] sm:text-[42px] sm:leading-[48px] font-bold tracking-tight text-white">
              Votre prochaine facture mérite mieux qu&apos;un modèle Word.
            </h2>
            <p className="text-[15px] text-white/90">
              Créez votre compte en 30 secondes et envoyez votre première
              facture FCFA dès aujourd&apos;hui.
            </p>
            <Link
              href={primaryHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[50px] px-7 py-3 rounded-lg bg-white hover:bg-[#FAF7F4] text-[#18181B] text-[15px] font-semibold shadow-lg hover:-translate-y-[1px] active:scale-[0.98] transition-all"
            >
              {isAuthenticated
                ? "Accéder à mon espace"
                : "Créer mon compte gratuit"}
              <ArrowRight className="w-4 h-4 text-[#F2542D]" />
            </Link>
          </div>
        </section>
      </main>

      {/* 12. FOOTER */}
      <footer className="bg-[#1F1F1F] text-white px-4 sm:px-6 py-12 pb-24 md:pb-12">
        <div className="max-w-6xl mx-auto flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-md bg-[#F2542D] flex items-center justify-center text-white">
                  <ReceiptText className="w-3.5 h-3.5" />
                </span>
                <p className="font-display text-[20px] font-bold">IziFacture</p>
              </div>
              <p className="text-[13px] text-[#A1A1AA] mt-2 max-w-xs">
                La facturation simple en FCFA pour les entrepreneurs d&apos;Afrique
                de l&apos;Ouest.
              </p>
            </div>

            <div className="space-y-2 text-[13px]">
              <p className="font-semibold text-white">Navigation</p>
              <div className="flex flex-col gap-1.5 text-[#A1A1AA]">
                <a href="#comment-ca-marche" className="hover:text-white">
                  Comment ça marche
                </a>
                <a href="#fonctionnalites" className="hover:text-white">
                  Fonctionnalités
                </a>
                <a href="#tarifs" className="hover:text-white">
                  Tarifs FCFA
                </a>
                <Link href="/login" className="hover:text-white">
                  Connexion
                </Link>
              </div>
            </div>

            <div className="space-y-2 text-[13px]">
              <p className="font-semibold text-white">Support &amp; Zone UEMOA</p>
              <p className="inline-flex items-center gap-1.5 text-[#A1A1AA]">
                <MessageCircle className="w-4 h-4 text-[#F2542D]" />
                WhatsApp : +221 77 450 20 26 · Dakar
              </p>
              <p className="text-[#A1A1AA] leading-relaxed">
                Sénégal · Côte d&apos;Ivoire · Mali · Bénin · Burkina Faso · Togo
                · Niger · Guinée-Bissau
              </p>
            </div>
          </div>

          <div className="border-t border-[#363638] pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12.5px] text-[#A1A1AA]">
            <p>© 2026 IziFacture · Fait à Dakar</p>
            <p>Montants en FCFA (XOF) · Paiements Wave &amp; Orange Money</p>
          </div>
        </div>
      </footer>

      {/* STICKY MOBILE BOTTOM CTA BAR */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 p-2.5 bg-white/95 backdrop-blur-md border-t border-[#E7E7E9]">
        <Link
          href={newInvoiceHref}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#F2542D] text-white shadow-[0_8px_24px_-4px_rgba(242,84,45,0.38)] text-[14.5px] font-semibold active:scale-[0.98] transition-transform"
        >
          {isAuthenticated ? "Nouvelle facture" : "Créer ma facture"}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* SAMPLE INVOICE PREVIEW MODAL */}
      {sampleOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sample-invoice-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setSampleOpen(false)}
          />
          <div className="animate-fade-in-up relative z-10 w-full max-w-lg rounded-2xl bg-white border border-[#E7E7E9] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E7E7E9] bg-[#FAF7F4]">
              <div>
                <h3
                  id="sample-invoice-title"
                  className="text-[15.5px] font-semibold text-[#18181B]"
                >
                  Exemple de facture PDF IziFacture
                </h3>
                <p className="text-[12px] text-[#71717A]">
                  Générée automatiquement en FCFA avec logo &amp; infos Wave
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSampleOpen(false)}
                aria-label="Fermer l'aperçu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#71717A] hover:bg-white hover:text-[#18181B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-[13px]">
              <div className="flex items-start justify-between border-b border-[#ECECEF] pb-3">
                <div>
                  <p className="font-semibold text-[#18181B]">Atelier Kora</p>
                  <p className="text-[12px] text-[#71717A]">
                    NINEA 008492104 2G3 · Dakar
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold tabular-nums">FAC-2026-0042</p>
                  <span className="inline-flex mt-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[11px] font-semibold">
                    Payée
                  </span>
                </div>
              </div>

              <div className="flex justify-between text-[12px] text-[#71717A]">
                <div>
                  <span className="block font-semibold text-[#18181B]">
                    Facturé à : Studio Teranga
                  </span>
                  <span>+221 77 645 12 80 · Dakar</span>
                </div>
                <div className="text-right tabular-nums">
                  <span className="block">Émise : 10/12/2026</span>
                  <span>Échéance : 25/12/2026</span>
                </div>
              </div>

              <div className="rounded-xl border border-[#E7E7E9] overflow-hidden text-[12.5px]">
                <div className="bg-[#F4F4F5] px-3 py-2 font-semibold text-[#52525B] flex justify-between">
                  <span>Prestation</span>
                  <span>Montant</span>
                </div>
                <div className="divide-y divide-[#ECECEF]">
                  <div className="px-3 py-2 flex justify-between bg-white">
                    <span>Identité visuelle complète</span>
                    <span className="font-semibold tabular-nums">
                      450 000 FCFA
                    </span>
                  </div>
                  <div className="px-3 py-2 flex justify-between bg-[#F7F7F9]">
                    <span>Maquettes site vitrine</span>
                    <span className="font-semibold tabular-nums">
                      300 000 FCFA
                    </span>
                  </div>
                  <div className="px-3 py-2 flex justify-between bg-white">
                    <span>Gabarits réseaux sociaux</span>
                    <span className="font-semibold tabular-nums">
                      100 000 FCFA
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[#71717A]">Wave : +221 77 450 20 26</span>
                <span className="font-display text-[20px] font-bold text-[#18181B] tabular-nums">
                  Total : 850 000 FCFA
                </span>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <Link
                  href={newInvoiceHref}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg bg-[#F2542D] hover:bg-[#E04420] text-white font-semibold"
                >
                  Créer la mienne maintenant
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSampleOpen(false)}
                  className="min-h-[44px] px-4 rounded-lg border border-[#E7E7E9] bg-white text-[#18181B] font-medium hover:bg-[#FAFAFA]"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
