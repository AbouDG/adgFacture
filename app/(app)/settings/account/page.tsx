"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  KeyRound,
  Loader2,
  LogOut,
  Save,
  User,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { SettingsNav } from "@/components/settings/settings-nav";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/format";
import { useMockStore } from "@/lib/data/mock-store";
import { createClient } from "@/lib/supabase/client";
import { signOutAction } from "@/lib/actions/auth";

export default function AccountSettingsPage() {
  const { account, updateAccount } = useMockStore();

  const [fullName, setFullName] = useState(account.fullName);
  const [email, setEmail] = useState(account.email);
  const [notifyOverdue, setNotifyOverdue] = useState(account.notifyOverdue);
  const [notifyPayments, setNotifyPayments] = useState(account.notifyPayments);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setFullName(account.fullName);
    setEmail(account.email);
    setNotifyOverdue(account.notifyOverdue);
    setNotifyPayments(account.notifyPayments);
  }, [account]);

  const showSuccess = (msg: string) => {
    setErrorMessage(null);
    setSavedMessage(msg);
    window.setTimeout(() => setSavedMessage(null), 3500);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setErrorMessage("Le nom complet et l'email sont obligatoires.");
      return;
    }
    setSavingProfile(true);
    setErrorMessage(null);
    try {
      await updateAccount({
        fullName: fullName.trim(),
        email: email.trim(),
        notifyOverdue,
        notifyPayments,
      });
      showSuccess("Profil et préférences enregistrés sur Supabase.");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Impossible de mettre à jour le profil."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setErrorMessage(
        "Le nouveau mot de passe doit contenir au moins 8 caractères."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Les deux nouveaux mots de passe ne correspondent pas.");
      return;
    }

    setSavingPassword(true);
    setErrorMessage(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setNewPassword("");
      setConfirmPassword("");
      showSuccess("Mot de passe mis à jour avec succès.");
    } catch {
      setErrorMessage("Impossible de modifier le mot de passe.");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <SettingsNav />

        {savedMessage && (
          <div className="animate-fade-in-down flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            {savedMessage}
          </div>
        )}

        {errorMessage && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Column */}
          <div className="xl:col-span-8 space-y-5 animate-fade-in-up">
            {/* Profile & Notifications Form */}
            <form
              onSubmit={handleSaveProfile}
              className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-5"
            >
              <div className="flex items-center gap-3 pb-3 border-b border-[#F4F4F5]">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#F2542D] to-[#C93B18] text-[14px] font-semibold text-white shrink-0">
                  {getInitials(fullName || "IF")}
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-[#18181B]">
                    Profil utilisateur
                  </h2>
                  <p className="text-[12px] text-[#71717A]">
                    Affiché dans la barre supérieure et synchronisé avec votre compte.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="account-fullname"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Nom complet *
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
                    <input
                      id="account-fullname"
                      name="account-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white pl-9 pr-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="account-email"
                    className="block text-[12.5px] font-medium text-[#18181B] mb-1.5"
                  >
                    Adresse email *
                  </label>
                  <input
                    id="account-email"
                    name="account-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                  />
                </div>
              </div>

              {/* Notification Toggles */}
              <div className="pt-2 border-t border-[#F4F4F5] space-y-3">
                <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#18181B]">
                  <Bell className="h-4 w-4 text-[#F2542D]" />
                  Alertes & Notifications
                </div>

                <label className="flex items-center justify-between gap-3 rounded-lg border border-[#E7E7E9] bg-[#FAFAFA] px-3.5 py-2.5 cursor-pointer">
                  <div>
                    <span className="block text-[13px] font-medium text-[#18181B]">
                      Rappels factures en retard
                    </span>
                    <span className="block text-[12px] text-[#71717A]">
                      Signaler dès qu&apos;une échéance est dépassée.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifyOverdue}
                    onChange={(e) => setNotifyOverdue(e.target.checked)}
                    className="h-4 w-4 accent-[#F2542D] rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-lg border border-[#E7E7E9] bg-[#FAFAFA] px-3.5 py-2.5 cursor-pointer">
                  <div>
                    <span className="block text-[13px] font-medium text-[#18181B]">
                      Encaissements Wave & Orange Money
                    </span>
                    <span className="block text-[12px] text-[#71717A]">
                      Afficher un badge lors d&apos;un paiement reçu ou partiel.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifyPayments}
                    onChange={(e) => setNotifyPayments(e.target.checked)}
                    className="h-4 w-4 accent-[#F2542D] rounded cursor-pointer"
                  />
                </label>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={savingProfile}
                >
                  {savingProfile ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {savingProfile
                    ? "Enregistrement..."
                    : "Enregistrer le profil"}
                </Button>
              </div>
            </form>

            {/* Password Section */}
            <form
              onSubmit={handleSavePassword}
              className="rounded-xl border border-[#E7E7E9] bg-white p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#F4F4F5]">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#18181B]">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-[#18181B]">
                    Mot de passe & Sécurité
                  </h2>
                  <p className="text-[12px] text-[#71717A]">
                    Mettez à jour votre mot de passe Supabase Auth à tout moment.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="new-pwd"
                    className="block text-[12px] font-medium text-[#18181B] mb-1"
                  >
                    Nouveau mot de passe
                  </label>
                  <input
                    id="new-pwd"
                    name="new-pwd"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="8 caractères min."
                    className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirm-pwd"
                    className="block text-[12px] font-medium text-[#18181B] mb-1"
                  >
                    Confirmer
                  </label>
                  <input
                    id="confirm-pwd"
                    name="confirm-pwd"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] focus:outline-none focus:border-[#F2542D]"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  variant="secondary"
                  size="md"
                  disabled={savingPassword}
                >
                  {savingPassword && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Mettre à jour le mot de passe
                </Button>
              </div>
            </form>
          </div>

          {/* Right Column: Session */}
          <aside
            className="xl:col-span-4 space-y-4 animate-fade-in-up"
            style={{ animationDelay: "60ms" }}
          >
            <div className="rounded-xl border border-[#E7E7E9] bg-[#FAFAFA] p-4 sm:p-5 space-y-3">
              <h3 className="text-[14px] font-semibold text-[#18181B]">
                Session & Déconnexion
              </h3>
              <p className="text-[12.5px] text-[#71717A] leading-relaxed">
                Toutes vos données sont enregistrées en temps réel sur votre base Supabase PostgreSQL sécurisée par RLS.
              </p>
              <form action={signOutAction}>
                <Button
                  type="submit"
                  variant="secondary"
                  size="md"
                  className="w-full"
                >
                  <LogOut className="h-4 w-4 text-[#71717A]" />
                  Se déconnecter
                </Button>
              </form>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
