"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Receipt,
  Save,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { SettingsNav } from "@/components/settings/settings-nav";
import { Button } from "@/components/ui/button";
import { useMockStore } from "@/lib/data/mock-store";
import { createClient } from "@/lib/supabase/client";

const UEMOA_COUNTRIES = [
  "Sénégal",
  "Côte d'Ivoire",
  "Mali",
  "Bénin",
  "Burkina Faso",
  "Togo",
  "Niger",
  "Guinée-Bissau",
];

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/png", "image/jpeg", "image/svg+xml"];

export default function CompanySettingsPage() {
  const { company, companyId, updateCompany } = useMockStore();

  const [name, setName] = useState(company.name);
  const [owner, setOwner] = useState(company.owner);
  const [email, setEmail] = useState(company.email);
  const [phone, setPhone] = useState(company.phone);
  const [address, setAddress] = useState(company.address);
  const [city, setCity] = useState(company.city);
  const [country, setCountry] = useState(company.country);
  const [taxId, setTaxId] = useState(company.taxId);
  const [rccm, setRccm] = useState(company.rccm);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(
    company.logoDataUrl
  );
  const [logoPath, setLogoPath] = useState<string | null>(
    company.logoPath ?? null
  );
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setName(company.name);
    setOwner(company.owner);
    setEmail(company.email);
    setPhone(company.phone);
    setAddress(company.address);
    setCity(company.city);
    setCountry(company.country);
    setTaxId(company.taxId);
    setRccm(company.rccm);
    setLogoDataUrl(company.logoDataUrl);
    setLogoPath(company.logoPath ?? null);
  }, [company]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setError("Format non supporté. Utilisez un fichier PNG, JPG ou SVG.");
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setError("Le logo dépasse la taille maximale autorisée de 2 Mo.");
      return;
    }

    setError(null);
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Le nom de l'entreprise est obligatoire.");
      return;
    }
    if (!email.trim()) {
      setError("L'email de l'entreprise est obligatoire.");
      return;
    }

    setError(null);
    setSaving(true);

    try {
      let nextLogoPath = logoPath;

      if (logoFile) {
        const supabase = createClient();
        const ext =
          logoFile.type === "image/svg+xml"
            ? "svg"
            : logoFile.type === "image/jpeg"
              ? "jpg"
              : "png";
        const uploadPath = `${companyId}/logo-${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("logos")
          .upload(uploadPath, logoFile, { upsert: true });

        if (uploadErr) {
          throw new Error(
            `Échec de l'envoi du logo : ${uploadErr.message}`
          );
        }
        nextLogoPath = uploadPath;
        setLogoFile(null);
      }

      await updateCompany({
        name: name.trim(),
        owner: owner.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        country,
        taxId: taxId.trim(),
        rccm: rccm.trim(),
        logoPath: nextLogoPath,
      });

      setSavedBanner(true);
      window.setTimeout(() => setSavedBanner(false), 3500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer l'entreprise."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <SettingsNav />

        {savedBanner && (
          <div className="animate-fade-in-down flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            Paramètres de l&apos;entreprise enregistrés et appliqués sur vos factures.
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Form */}
          <div className="xl:col-span-8 space-y-5 animate-fade-in-up">
            {/* Logo Card */}
            <section className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#F4F4F5]">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF1EB] text-[#F2542D]">
                  <ImagePlus className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-[#18181B]">
                    Logo de l&apos;entreprise
                  </h2>
                  <p className="text-[12px] text-[#71717A]">
                    Affiché en haut à gauche de vos factures imprimables (PNG, JPG ou SVG, max 2 Mo).
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-[#E7E7E9] bg-[#FAFAFA] overflow-hidden shrink-0">
                  {logoDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoDataUrl}
                      alt="Logo entreprise"
                      className="h-full w-full object-contain p-1.5"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F2542D] text-white">
                      <Receipt className="h-5 w-5" />
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <label
                    htmlFor="company-logo-upload"
                    className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#E7E7E9] bg-white px-3.5 text-[13px] font-medium text-[#18181B] hover:bg-[#FAFAFA] hover:border-[#D4D4D8] transition-all"
                  >
                    <ImagePlus className="h-4 w-4 text-[#71717A]" />
                    Choisir un logo
                  </label>
                  <input
                    id="company-logo-upload"
                    name="company-logo-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml"
                    onChange={handleLogoChange}
                    className="sr-only"
                  />

                  {logoDataUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setLogoDataUrl(null);
                        setLogoPath(null);
                        setLogoFile(null);
                      }}
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Retirer
                    </Button>
                  )}
                </div>
              </div>
            </section>

            {/* Identity & Legal Info */}
            <section className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#F4F4F5]">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#18181B]">
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-[#18181B]">
                    Identité & Coordonnées
                  </h2>
                  <p className="text-[12px] text-[#71717A]">
                    Ces informations apparaissent comme émetteur sur toutes vos factures.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="company-name"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Nom de l&apos;entreprise *
                  </label>
                  <input
                    id="company-name"
                    name="company-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="company-owner"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Dirigeant / Responsable
                  </label>
                  <input
                    id="company-owner"
                    name="company-owner"
                    type="text"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="company-email"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Email professionnel *
                  </label>
                  <input
                    id="company-email"
                    name="company-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="company-phone"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Téléphone (format UEMOA)
                  </label>
                  <input
                    id="company-phone"
                    name="company-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+221 77 645 12 80"
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="company-address"
                  className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                >
                  Adresse complète
                </label>
                <input
                  id="company-address"
                  name="company-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="company-city"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Ville
                  </label>
                  <input
                    id="company-city"
                    name="company-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="company-country"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Pays (zone UEMOA)
                  </label>
                  <select
                    id="company-country"
                    name="company-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                  >
                    {UEMOA_COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F4F4F5]">
                <div>
                  <label
                    htmlFor="company-taxid"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    NINEA / Identifiant fiscal
                  </label>
                  <input
                    id="company-taxid"
                    name="company-taxid"
                    type="text"
                    value={taxId}
                    onChange={(e) => setTaxId(e.target.value)}
                    placeholder="NINEA 008492104 2G3"
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="company-rccm"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    RCCM
                  </label>
                  <input
                    id="company-rccm"
                    name="company-rccm"
                    type="text"
                    value={rccm}
                    onChange={(e) => setRccm(e.target.value)}
                    placeholder="SN-DKR-2023-B-18421"
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D]"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <Button type="submit" variant="primary" size="md" disabled={saving}>
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {saving ? "Enregistrement..." : "Enregistrer l'entreprise"}
                </Button>
              </div>
            </section>
          </div>

          {/* Right: Live Issuer Card Preview */}
          <aside
            className="xl:col-span-4 space-y-4 animate-fade-in-up"
            style={{ animationDelay: "60ms" }}
          >
            <div className="rounded-xl border border-[#E7E7E9] bg-[#FAFAFA] p-4 sm:p-5 space-y-4">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#71717A]">
                Aperçu en-tête de facture
              </p>

              <div className="rounded-xl bg-white border border-[#E7E7E9] p-4 space-y-3 shadow-card">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F2542D] text-white overflow-hidden shrink-0">
                    {logoDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={logoDataUrl}
                        alt="Aperçu logo"
                        className="h-full w-full object-contain bg-white p-1"
                      />
                    ) : (
                      <Receipt className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[#18181B] truncate">
                      {name || "Nom de votre entreprise"}
                    </p>
                    <p className="text-[11.5px] text-[#71717A] truncate">
                      {taxId || "NINEA non renseigné"}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#ECECEF] space-y-0.5 text-[12px] text-[#52525B]">
                  <p>{address || "Adresse"}</p>
                  <p>
                    {city || "Ville"}
                    {country ? `, ${country}` : ""}
                  </p>
                  <p className="tabular-nums">{phone || "Téléphone"}</p>
                  <p>{email || "Email"}</p>
                  {rccm && (
                    <p className="text-[11px] text-[#71717A] pt-1">
                      RCCM : {rccm}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </AppShell>
  );
}
