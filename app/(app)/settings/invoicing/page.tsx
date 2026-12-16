"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  FileText,
  Landmark,
  Loader2,
  Save,
  Smartphone,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { SettingsNav } from "@/components/settings/settings-nav";
import { Button } from "@/components/ui/button";
import { useMockStore } from "@/lib/data/mock-store";

export default function InvoicingSettingsPage() {
  const { company, updateCompany } = useMockStore();

  const [invoicePrefix, setInvoicePrefix] = useState(company.invoicePrefix);
  const [paymentTermsDays, setPaymentTermsDays] = useState(
    company.paymentTermsDays
  );
  const [defaultNotes, setDefaultNotes] = useState(company.defaultNotes);
  const [wave, setWave] = useState(company.paymentInfo.wave);
  const [orangeMoney, setOrangeMoney] = useState(
    company.paymentInfo.orangeMoney
  );
  const [bank, setBank] = useState(company.paymentInfo.bank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setInvoicePrefix(company.invoicePrefix);
    setPaymentTermsDays(company.paymentTermsDays);
    setDefaultNotes(company.defaultNotes);
    setWave(company.paymentInfo.wave);
    setOrangeMoney(company.paymentInfo.orangeMoney);
    setBank(company.paymentInfo.bank);
  }, [company]);

  const cleanPrefix = (invoicePrefix.trim() || "FAC").toUpperCase();
  const sampleNumber = `${cleanPrefix}-${new Date().getFullYear()}-0028`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await updateCompany({
        invoicePrefix: cleanPrefix,
        paymentTermsDays: Math.max(
          1,
          Math.min(365, Math.round(paymentTermsDays))
        ),
        defaultNotes: defaultNotes.trim(),
        paymentInfo: {
          wave: wave.trim(),
          orangeMoney: orangeMoney.trim(),
          bank: bank.trim(),
        },
      });
      setSavedBanner(true);
      window.setTimeout(() => setSavedBanner(false), 3500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer la facturation."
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
            Paramètres de facturation et moyens de paiement enregistrés.
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
        >
          <div className="xl:col-span-8 space-y-5 animate-fade-in-up">
            {/* Numbering & Default Terms */}
            <section className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#F4F4F5]">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF1EB] text-[#F2542D]">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-[#18181B]">
                    Numérotation & Conditions
                  </h2>
                  <p className="text-[12px] text-[#71717A]">
                    Valeurs par défaut appliquées à chaque nouvelle facture en FCFA (sans TVA).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="invoice-prefix"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Préfixe des numéros de facture
                  </label>
                  <input
                    id="invoice-prefix"
                    name="invoice-prefix"
                    type="text"
                    maxLength={10}
                    value={invoicePrefix}
                    onChange={(e) => setInvoicePrefix(e.target.value)}
                    placeholder="FAC"
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] font-semibold uppercase text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                  />
                  <p className="mt-1.5 text-[11.5px] text-[#71717A] tabular-nums">
                    Exemple :{" "}
                    <strong className="font-semibold text-[#18181B]">
                      {sampleNumber}
                    </strong>
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="payment-terms-days"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Délai d&apos;échéance par défaut (jours)
                  </label>
                  <input
                    id="payment-terms-days"
                    name="payment-terms-days"
                    type="number"
                    min="1"
                    max="365"
                    step="1"
                    value={paymentTermsDays}
                    onChange={(e) =>
                      setPaymentTermsDays(
                        Math.max(1, Math.round(Number(e.target.value) || 30))
                      )
                    }
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D]"
                  />
                  <div className="mt-1.5 flex items-center gap-1.5">
                    {[15, 30, 45, 60].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setPaymentTermsDays(d)}
                        className="rounded px-2 py-0.5 text-[11px] font-medium bg-[#F4F4F5] text-[#71717A] hover:bg-[#FFF1EB] hover:text-[#C93B18] transition-colors"
                      >
                        {d} jours
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="default-notes"
                  className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                >
                  Notes & conditions par défaut
                </label>
                <textarea
                  id="default-notes"
                  name="default-notes"
                  rows={3}
                  value={defaultNotes}
                  onChange={(e) => setDefaultNotes(e.target.value)}
                  className="w-full rounded-lg border border-[#E7E7E9] bg-white p-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                />
              </div>
            </section>

            {/* Payment Methods (Wave, Orange Money, Bank) */}
            <section className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#F4F4F5]">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#18181B]">
                  <Smartphone className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-[#18181B]">
                    Moyens d&apos;encaissement affichés
                  </h2>
                  <p className="text-[12px] text-[#71717A]">
                    Ces coordonnées apparaissent au bas de chaque facture pour faciliter le règlement client.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="pay-wave"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Numéro Wave Business
                  </label>
                  <input
                    id="pay-wave"
                    name="pay-wave"
                    type="tel"
                    value={wave}
                    onChange={(e) => setWave(e.target.value)}
                    placeholder="+221 77 645 12 80"
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pay-orange"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Numéro Orange Money
                  </label>
                  <input
                    id="pay-orange"
                    name="pay-orange"
                    type="tel"
                    value={orangeMoney}
                    onChange={(e) => setOrangeMoney(e.target.value)}
                    placeholder="+221 77 645 12 80"
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="pay-bank"
                  className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                >
                  RIB / IBAN bancaire
                </label>
                <div className="relative">
                  <Landmark className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
                  <input
                    id="pay-bank"
                    name="pay-bank"
                    type="text"
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                    placeholder="CBAO • SN012 01201 036184290012 45"
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white pl-9 pr-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D]"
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
                  {saving ? "Enregistrement..." : "Enregistrer la facturation"}
                </Button>
              </div>
            </section>
          </div>

          {/* Right: Payment Footer Preview */}
          <aside
            className="xl:col-span-4 space-y-4 animate-fade-in-up"
            style={{ animationDelay: "60ms" }}
          >
            <div className="rounded-xl border border-[#E7E7E9] bg-[#FAFAFA] p-4 sm:p-5 space-y-3">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#71717A]">
                Aperçu pied de facture
              </p>

              <div className="rounded-xl bg-white border border-[#E7E7E9] p-4 space-y-3 shadow-card text-[12px]">
                <div>
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Prochain numéro
                  </span>
                  <p className="font-semibold text-[#18181B] tabular-nums mt-0.5">
                    {sampleNumber}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#ECECEF] space-y-2">
                  <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Informations de paiement
                  </span>
                  <div>
                    <span className="text-[#71717A]">Wave Business : </span>
                    <strong className="text-[#18181B] tabular-nums">
                      {wave || "Non renseigné"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#71717A]">Orange Money : </span>
                    <strong className="text-[#18181B] tabular-nums">
                      {orangeMoney || "Non renseigné"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#71717A]">Virement : </span>
                    <strong className="text-[#18181B] tabular-nums break-all">
                      {bank || "Non renseigné"}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </AppShell>
  );
}
