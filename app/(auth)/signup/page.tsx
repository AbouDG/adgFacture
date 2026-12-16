"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Lock, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        router.push("/onboarding");
        router.refresh();
      } else {
        setNeedsEmailConfirmation(true);
      }
    } catch {
      setError("Impossible de créer le compte pour le moment.");
    } finally {
      setLoading(false);
    }
  };

  if (needsEmailConfirmation) {
    return (
      <div className="rounded-2xl bg-white border border-[#E7E7E9] shadow-card p-6 sm:p-7 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="text-[19px] font-semibold text-[#18181B]">
          Vérifiez votre boîte email
        </h1>
        <p className="text-[13px] text-[#71717A] leading-relaxed">
          Un lien de confirmation vient d&apos;être envoyé à{" "}
          <strong className="font-semibold text-[#18181B]">{email}</strong>.
          Cliquez dessus pour activer votre compte et configurer votre entreprise.
        </p>
        <Link href="/login" className="inline-block pt-1">
          <Button variant="secondary" size="md">
            Retour à la connexion
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-[#E7E7E9] shadow-card p-6 sm:p-7 space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-[#18181B]">
          Créer votre compte IziFacture
        </h1>
        <p className="mt-1 text-[13px] text-[#71717A]">
          Facturez en FCFA et suivez vos encaissements en quelques clics.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="signup-name"
            className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
          >
            Nom complet
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
            <input
              id="signup-name"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Moussa Diop"
              className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white pl-9 pr-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
          >
            Adresse email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
            <input
              id="signup-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@entreprise.sn"
              className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white pl-9 pr-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
          >
            Mot de passe (8 caractères min.)
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
            <input
              id="signup-password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white pl-9 pr-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-confirm-password"
            className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
          >
            Confirmer le mot de passe
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
            <input
              id="signup-confirm-password"
              name="confirmPassword"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className={`h-10 w-full rounded-lg border bg-white pl-9 pr-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none ${
                confirmPassword.length > 0 && password !== confirmPassword
                  ? "border-red-300 focus:border-red-500"
                  : "border-[#E7E7E9] focus:border-[#F2542D]"
              }`}
            />
          </div>
          {confirmPassword.length > 0 && password !== confirmPassword && (
            <p className="mt-1 text-[11.5px] text-red-600">
              Les deux mots de passe ne correspondent pas.
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={loading}
          className="w-full"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Créer mon compte
        </Button>
      </form>

      <p className="text-center text-[12.5px] text-[#71717A] pt-2 border-t border-[#F4F4F5]">
        Déjà inscrit ?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#F2542D] hover:text-[#E04420]"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}
