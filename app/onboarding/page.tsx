"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Loader2, LogOut, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { completeOnboardingAction, signOutAction } from "@/lib/actions/auth";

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

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [city, setCity] = useState("Dakar");
  const [country, setCountry] = useState("Sénégal");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [taxId, setTaxId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await completeOnboardingAction({
        name,
        city,
        country,
        phone,
        address,
        taxId,
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Impossible de créer votre entreprise pour le moment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F4F5]">
      <header className="h-14 w-full bg-[#1F1F1F] border-b border-[#2D2D30] px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2542D] text-white shadow-[0_2px_10px_rgba(242,84,45,0.4)]">
            <Receipt className="h-4 w-4 stroke-[2.2]" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-white">
            IziFacture
          </span>
        </div>

        <form action={signOutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2A2A2A] px-3 py-1.5 text-[12px] font-medium text-zinc-300 hover:text-white hover:bg-[#343436] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Déconnexion
          </button>
        </form>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-lg animate-fade-in-up rounded-2xl bg-white border border-[#E7E7E9] shadow-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF1EB] text-[#F2542D] border border-[#FBD5C5]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-[20px] font-semibold tracking-tight text-[#18181B]">
                Configurez votre entreprise
              </h1>
              <p className="text-[13px] text-[#71717A]">
                Dernière étape avant d&apos;accéder à votre tableau de bord FCFA.
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="onb-name"
                className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
              >
                Nom de votre entreprise *
              </label>
              <input
                id="onb-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex : Diop Digital Studio"
                className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="onb-city"
                  className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                >
                  Ville
                </label>
                <input
                  id="onb-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                />
              </div>

              <div>
                <label
                  htmlFor="onb-country"
                  className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                >
                  Pays (UEMOA)
                </label>
                <select
                  id="onb-country"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="onb-phone"
                  className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                >
                  Téléphone
                </label>
                <input
                  id="onb-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+221 77 645 12 80"
                  className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D]"
                />
              </div>

              <div>
                <label
                  htmlFor="onb-taxid"
                  className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                >
                  NINEA (optionnel)
                </label>
                <input
                  id="onb-taxid"
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  placeholder="NINEA 008492104 2G3"
                  className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="onb-address"
                className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
              >
                Adresse
              </label>
              <input
                id="onb-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="14 Rue Carnot, Plateau"
                className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Accéder à mon espace IziFacture
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
