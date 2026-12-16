"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const safeNext =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "auth_callback"
      ? "Le lien de confirmation a expiré ou est invalide."
      : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(
          signInError.message === "Invalid login credentials"
            ? "Email ou mot de passe incorrect."
            : signInError.message
        );
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Une erreur est survenue lors de la connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#E7E7E9] shadow-card p-6 sm:p-7 space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-[#18181B]">
          Connexion à IziFacture
        </h1>
        <p className="mt-1 text-[13px] text-[#71717A]">
          Accédez à vos factures en FCFA, clients et encaissements Supabase.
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
            htmlFor="login-email"
            className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
          >
            Adresse email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
            <input
              id="login-email"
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
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="text-[12.5px] font-medium text-[#18181B]"
            >
              Mot de passe
            </label>
            <Link
              href="/forgot-password"
              className="text-[12px] font-medium text-[#F2542D] hover:text-[#E04420]"
            >
              Mot de passe oublié ?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
            <input
              id="login-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white pl-9 pr-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D]"
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={loading}
          className="w-full"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Se connecter
        </Button>
      </form>

      <p className="text-center text-[12.5px] text-[#71717A] pt-2 border-t border-[#F4F4F5]">
        Pas encore de compte ?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[#F2542D] hover:text-[#E04420]"
        >
          Créer un compte
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl bg-white border border-[#E7E7E9] p-8 text-center text-[13px] text-[#71717A]">
          Chargement...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
