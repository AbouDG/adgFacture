"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        }
      );

      if (resetError) {
        setError(resetError.message);
        return;
      }

      setSent(true);
    } catch {
      setError("Impossible d'envoyer l'email de réinitialisation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#E7E7E9] shadow-card p-6 sm:p-7 space-y-5">
      <div>
        <Link
          href="/login"
          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#71717A] hover:text-[#18181B] mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour à la connexion
        </Link>
        <h1 className="text-[20px] font-semibold tracking-tight text-[#18181B]">
          Mot de passe oublié
        </h1>
        <p className="mt-1 text-[13px] text-[#71717A]">
          Recevez un lien par email pour choisir un nouveau mot de passe.
        </p>
      </div>

      {sent ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3 text-[13px] text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Email envoyé</p>
            <p className="mt-0.5 text-emerald-700">
              Si un compte existe pour <strong>{email}</strong>, vous recevrez
              un lien de réinitialisation dans quelques instants.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="forgot-email"
              className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
            >
              Adresse email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
              <input
                id="forgot-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@entreprise.sn"
                className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white pl-9 pr-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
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
            Envoyer le lien
          </Button>
        </form>
      )}
    </div>
  );
}
