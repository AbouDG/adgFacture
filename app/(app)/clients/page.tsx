"use client";

import { useMemo, useState } from "react";
import {
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatFCFA, getInitials } from "@/lib/format";
import {
  getInvoiceTotals,
  useMockStore,
  type ClientFormPayload,
  type ClientRecord,
} from "@/lib/data/mock-store";

interface ClientModalProps {
  open: boolean;
  editingClient: ClientRecord | null;
  onClose: () => void;
  onSave: (payload: ClientFormPayload) => Promise<void>;
}

function ClientFormModal({
  open,
  editingClient,
  onClose,
  onSave,
}: ClientModalProps) {
  const [name, setName] = useState(editingClient?.name ?? "");
  const [company, setCompany] = useState(editingClient?.company ?? "");
  const [email, setEmail] = useState(editingClient?.email ?? "");
  const [phone, setPhone] = useState(editingClient?.phone ?? "");
  const [address, setAddress] = useState(editingClient?.address ?? "");
  const [city, setCity] = useState(editingClient?.city ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Le nom du client est obligatoire.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSave({
        name: name.trim(),
        company: company.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim() || "Dakar",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer le client."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <div className="animate-fade-in-up relative z-10 w-full max-w-lg rounded-2xl bg-white border border-[#E7E7E9] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E7E7E9] bg-[#FAFAFA]">
          <div>
            <h2
              id="client-modal-title"
              className="text-[16px] font-semibold text-[#18181B]"
            >
              {editingClient ? "Modifier le client" : "Ajouter un client"}
            </h2>
            <p className="text-[12px] text-[#71717A] mt-0.5">
              Renseignez les coordonnées de facturation du client.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#71717A] hover:bg-white hover:text-[#18181B] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="client-name"
                className="block text-[12.5px] font-medium text-[#18181B] mb-1"
              >
                Nom complet *
              </label>
              <input
                id="client-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex : Aminata Ndiaye"
                className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D]"
              />
            </div>

            <div>
              <label
                htmlFor="client-company"
                className="block text-[12.5px] font-medium text-[#18181B] mb-1"
              >
                Entreprise
              </label>
              <input
                id="client-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Ex : Teranga Market SARL"
                className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="client-email"
                className="block text-[12.5px] font-medium text-[#18181B] mb-1"
              >
                Email (optionnel)
              </label>
              <input
                id="client-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@entreprise.sn"
                className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D]"
              />
            </div>

            <div>
              <label
                htmlFor="client-phone"
                className="block text-[12.5px] font-medium text-[#18181B] mb-1"
              >
                Téléphone
              </label>
              <input
                id="client-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+221 77 458 21 90"
                className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] tabular-nums placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label
                htmlFor="client-address"
                className="block text-[12.5px] font-medium text-[#18181B] mb-1"
              >
                Adresse
              </label>
              <input
                id="client-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Sacré-Cœur 3, Villa n° 42"
                className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D]"
              />
            </div>

            <div>
              <label
                htmlFor="client-city"
                className="block text-[12.5px] font-medium text-[#18181B] mb-1"
              >
                Ville
              </label>
              <input
                id="client-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Dakar"
                className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#ECECEF] flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={onClose}
              disabled={submitting}
            >
              Annuler
            </Button>
            <Button type="submit" variant="primary" size="md" disabled={submitting}>
              {submitting
                ? "Enregistrement..."
                : editingClient
                  ? "Enregistrer les modifications"
                  : "Ajouter le client"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ClientsPage() {
  const { clients, invoices, addClient, updateClient, deleteClient } =
    useMockStore();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);
  const [clientToDelete, setClientToDelete] = useState<ClientRecord | null>(
    null
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const clientStats = useMemo(() => {
    const map = new Map<string, { count: number; totalInvoiced: number }>();
    for (const inv of invoices) {
      const totals = getInvoiceTotals(inv);
      const current = map.get(inv.clientId) ?? { count: 0, totalInvoiced: 0 };
      map.set(inv.clientId, {
        count: current.count + 1,
        totalInvoiced: current.totalInvoiced + totals.total,
      });
    }
    return map;
  }, [invoices]);

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [clients, search]);

  const openCreateModal = () => {
    setEditingClient(null);
    setModalOpen(true);
  };

  const openEditModal = (client: ClientRecord) => {
    setEditingClient(client);
    setModalOpen(true);
  };

  const handleSaveClient = async (payload: ClientFormPayload) => {
    setActionError(null);
    if (editingClient) {
      await updateClient(editingClient.id, payload);
    } else {
      await addClient(payload);
    }
    setModalOpen(false);
    setEditingClient(null);
  };

  const handleConfirmDelete = async () => {
    if (!clientToDelete) return;
    setActionError(null);
    try {
      await deleteClient(clientToDelete.id);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Impossible de supprimer ce client."
      );
    } finally {
      setClientToDelete(null);
    }
  };

  return (
    <AppShell searchQuery={search} onSearchChange={setSearch}>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-[20px] font-semibold tracking-tight text-[#18181B]">
                Clients
              </h1>
              <span className="rounded-full bg-[#F4F4F5] border border-[#E7E7E9] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#52525B] tabular-nums">
                {clients.length}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[#71717A]">
              Gérez vos contacts clients, leurs coordonnées UEMOA et suivez leur chiffre d&apos;affaires.
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={openCreateModal}
          >
            <Plus className="h-4 w-4" />
            Ajouter un client
          </Button>
        </div>

        {actionError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
            {actionError}
          </div>
        )}

        {/* Clients List Container */}
        <section className="animate-fade-in-up rounded-xl border border-[#E7E7E9] bg-white overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E7E7E9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[#18181B]">
                Répertoire clients
              </h2>
              <p className="text-[12.5px] text-[#71717A] mt-0.5">
                {filteredClients.length}{" "}
                {filteredClients.length > 1 ? "clients enregistrés" : "client enregistré"}
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#A1A1AA]" />
              <input
                id="clients-search"
                name="clients-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un client, ville, tél..."
                aria-label="Rechercher un client"
                className="h-9 w-full rounded-lg border border-[#E7E7E9] bg-[#FAFAFA] pl-9 pr-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#F2542D] focus:bg-white transition-colors"
              />
            </div>
          </div>

          {filteredClients.length === 0 ? (
            <div className="py-14 px-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#71717A]">
                <Users className="h-5 w-5" />
              </div>
              <p className="mt-3 text-[14px] font-semibold text-[#18181B]">
                Aucun client trouvé
              </p>
              <p className="mt-1 text-[13px] text-[#71717A]">
                Ajoutez un nouveau client pour commencer à facturer.
              </p>
              <div className="mt-4">
                <Button variant="primary" size="sm" onClick={openCreateModal}>
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter un client
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Zebra Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E7E7E9] bg-[#F4F4F5] text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                      <th className="py-3 pl-4 pr-2.5">Client</th>
                      <th className="py-3 px-2.5">Contact</th>
                      <th className="py-3 px-2.5 hidden xl:table-cell">Adresse</th>
                      <th className="py-3 px-2.5 text-right">Factures</th>
                      <th className="py-3 px-2.5 text-right">Total facturé</th>
                      <th className="py-3 pl-2.5 pr-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECECEF] text-[13px]">
                    {filteredClients.map((client) => {
                      const stats = clientStats.get(client.id) ?? {
                        count: 0,
                        totalInvoiced: 0,
                      };
                      const displayTitle = client.company || client.name;

                      return (
                        <tr
                          key={client.id}
                          className="group odd:bg-white even:bg-[#F7F7F9] hover:bg-[#FFF1EB]/65 transition-colors duration-150"
                        >
                          <td className="py-3 pl-4 pr-2.5 align-middle">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-[#18181B] border border-[#E2E2E6]">
                                {getInitials(displayTitle)}
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-[#18181B] truncate max-w-[160px] 2xl:max-w-[210px]">
                                  {client.name}
                                </p>
                                {client.company && (
                                  <p className="text-[12px] text-[#71717A] truncate max-w-[160px] 2xl:max-w-[210px]">
                                    {client.company}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-2.5 align-middle">
                            <p className="text-[#18181B] flex items-center gap-1.5">
                              <Mail className="h-3.5 w-3.5 text-[#71717A] shrink-0" />
                              <span
                                className={`truncate max-w-[175px] 2xl:max-w-[220px] ${
                                  client.email ? "" : "text-[#A1A1AA]"
                                }`}
                              >
                                {client.email || "—"}
                              </span>
                            </p>
                            <p className="text-[12px] text-[#71717A] flex items-center gap-1.5 tabular-nums mt-0.5">
                              <Phone className="h-3.5 w-3.5 text-[#A1A1AA] shrink-0" />
                              <span className="whitespace-nowrap">
                                {client.phone || "—"}
                              </span>
                            </p>
                          </td>

                          <td className="py-3 px-2.5 align-middle text-[#52525B] hidden xl:table-cell">
                            <p className="truncate max-w-[170px] 2xl:max-w-[220px]">
                              {client.address || "—"}
                            </p>
                            <p className="text-[11.5px] text-[#71717A] flex items-center gap-1 mt-0.5">
                              <MapPin className="h-3 w-3 text-[#A1A1AA]" />
                              {client.city}
                            </p>
                          </td>

                          <td className="py-3 px-2.5 align-middle text-right tabular-nums whitespace-nowrap">
                            <span className="inline-flex items-center rounded-md bg-white border border-[#E7E7E9] px-2 py-0.5 text-[12px] font-medium text-[#18181B]">
                              {stats.count}
                            </span>
                          </td>

                          <td className="py-3 px-2.5 align-middle text-right font-semibold text-[#18181B] tabular-nums whitespace-nowrap">
                            {formatFCFA(stats.totalInvoiced)}
                          </td>

                          <td className="py-3 pl-2.5 pr-4 align-middle text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditModal(client)}
                                aria-label={`Modifier ${client.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#71717A] hover:bg-white hover:border-[#E7E7E9] hover:text-[#18181B] hover:scale-105 active:scale-95 transition-all duration-150"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setClientToDelete(client)}
                                aria-label={`Supprimer ${client.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#71717A] hover:bg-red-50 hover:border-red-200 hover:text-red-600 hover:scale-105 active:scale-95 transition-all duration-150"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List (zebra-striped) */}
              <div className="md:hidden divide-y divide-[#ECECEF]">
                {filteredClients.map((client) => {
                  const stats = clientStats.get(client.id) ?? {
                    count: 0,
                    totalInvoiced: 0,
                  };
                  return (
                    <div
                      key={client.id}
                      className="p-4 odd:bg-white even:bg-[#F7F7F9] hover:bg-[#FFF1EB]/65 transition-colors space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-[#18181B] truncate">
                            {client.name}
                          </p>
                          {client.company && (
                            <p className="text-[12px] text-[#71717A] truncate">
                              {client.company}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditModal(client)}
                            aria-label={`Modifier ${client.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7E7E9] bg-white text-[#71717A]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setClientToDelete(client)}
                            aria-label={`Supprimer ${client.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="text-[12px] text-[#52525B] space-y-1">
                        {client.email && <p>{client.email}</p>}
                        <p className="tabular-nums">{client.phone || "—"}</p>
                        <p className="text-[#71717A]">
                          {client.address ? `${client.address}, ` : ""}
                          {client.city}
                        </p>
                      </div>

                      <div className="pt-1 flex items-center justify-between text-[12px] border-t border-[#ECECEF]">
                        <span className="text-[#71717A] tabular-nums">
                          {stats.count} {stats.count > 1 ? "factures" : "facture"}
                        </span>
                        <span className="font-semibold text-[#18181B] tabular-nums">
                          {formatFCFA(stats.totalInvoiced)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Add / Edit Modal (key resets state when switching client) */}
      {modalOpen && (
        <ClientFormModal
          key={editingClient?.id ?? "new-client"}
          open={modalOpen}
          editingClient={editingClient}
          onClose={() => {
            setModalOpen(false);
            setEditingClient(null);
          }}
          onSave={handleSaveClient}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(clientToDelete)}
        title="Supprimer ce client ?"
        description={
          clientToDelete
            ? `${clientToDelete.name}${clientToDelete.company ? ` (${clientToDelete.company})` : ""} sera retiré de votre répertoire clients.`
            : ""
        }
        confirmLabel="Supprimer le client"
        onConfirm={handleConfirmDelete}
        onCancel={() => setClientToDelete(null)}
      />
    </AppShell>
  );
}
