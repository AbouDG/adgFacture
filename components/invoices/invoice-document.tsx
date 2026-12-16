"use client";

import { Receipt } from "lucide-react";
import { formatDate, formatFCFA } from "@/lib/format";
import { computeLineTotal, computeTotals } from "@/lib/invoice/totals";
import {
  useMockStore,
  type ClientRecord,
  type InvoiceItemRecord,
} from "@/lib/data/mock-store";
import type { EffectiveInvoiceStatus } from "@/lib/data/mock-dashboard";
import { StatusBadge } from "@/components/invoices/status-badge";

interface InvoiceDocumentProps {
  number: string | null;
  subject: string;
  issueDate: string;
  dueDate: string;
  client?: ClientRecord;
  items: InvoiceItemRecord[];
  discount?: number;
  taxEnabled?: boolean;
  taxRate?: number;
  notes?: string;
  amountPaid?: number;
  status?: EffectiveInvoiceStatus;
  compact?: boolean;
}

export function InvoiceDocument({
  number,
  subject,
  issueDate,
  dueDate,
  client,
  items,
  discount = 0,
  notes,
  amountPaid = 0,
  status,
  compact = false,
}: InvoiceDocumentProps) {
  const { company } = useMockStore();
  const totals = computeTotals({
    items,
    discount,
    taxEnabled: false,
    taxRate: 0,
  });

  const balanceDue = Math.max(0, totals.total - amountPaid);

  return (
    <article
      className={`print-only-container bg-white rounded-xl border border-[#E7E7E9] shadow-sm text-[#18181B] ${
        compact ? "p-4 sm:p-5 text-[12px]" : "p-6 sm:p-8 text-[13px]"
      }`}
    >
      {/* Document Top Header */}
      <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#ECECEF]">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            {company.logoDataUrl ? (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E7E9] bg-white overflow-hidden shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={company.logoDataUrl}
                  alt={company.name}
                  className="h-full w-full object-contain p-0.5"
                />
              </div>
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F2542D] text-white shadow-[0_2px_8px_rgba(242,84,45,0.3)] print:shadow-none shrink-0">
                <Receipt className="h-4.5 w-4.5 stroke-[2.2]" />
              </div>
            )}
            <div>
              <p className="text-[14px] font-semibold text-[#18181B] leading-tight">
                {company.name}
              </p>
              <p className="text-[11px] text-[#71717A]">
                {company.taxId}
              </p>
            </div>
          </div>

          <div className="pt-1">
            <h2
              className={`font-semibold tracking-tight text-[#18181B] ${
                compact ? "text-[16px]" : "text-[20px]"
              }`}
            >
              {subject.trim() || "Nouvelle facture"}
            </h2>
            <p className="text-[12px] text-[#71717A] mt-0.5 tabular-nums">
              N° de facture :{" "}
              <span className="font-semibold text-[#18181B] whitespace-nowrap">
                {number ?? "Brouillon (attribué à l'envoi)"}
              </span>
            </p>
          </div>
        </div>

        <div className="text-right shrink-0 space-y-1.5">
          <span className="inline-block rounded-md bg-[#F4F4F5] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#18181B] border border-[#E7E7E9]">
            Facture FCFA
          </span>
          {status && (
            <div className="flex items-center justify-end gap-1.5 no-print">
              <StatusBadge status={status} />
              {amountPaid > 0 && balanceDue > 0 && (
                <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200/80 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                  Partiel
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Dates Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 border-b border-[#ECECEF] text-[12px] tabular-nums">
        <div>
          <span className="text-[#71717A]">Date d&apos;émission : </span>
          <span className="font-medium text-[#18181B]">
            {issueDate ? formatDate(issueDate) : "—"}
          </span>
        </div>
        <div>
          <span className="text-[#71717A]">Date d&apos;échéance : </span>
          <span className="font-medium text-[#18181B]">
            {dueDate ? formatDate(dueDate) : "—"}
          </span>
        </div>
      </div>

      {/* Issuer & Client */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-[#ECECEF] text-[12px]">
        <div className="space-y-0.5 min-w-0">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
            Émetteur
          </p>
          <p className="font-semibold text-[#18181B]">{company.name}</p>
          <p className="text-[#71717A]">{company.address}</p>
          <p className="text-[#71717A]">
            {company.city}
            {company.country ? `, ${company.country}` : ""}
          </p>
          <p className="text-[#71717A] tabular-nums">{company.phone}</p>
          <p className="text-[#71717A] break-all">{company.email}</p>
        </div>

        <div className="sm:text-right space-y-0.5 min-w-0">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
            Facturé à
          </p>
          {client ? (
            <>
              <p className="font-semibold text-[#18181B]">
                {client.company || client.name}
              </p>
              {client.company && client.name && (
                <p className="text-[#52525B]">{client.name}</p>
              )}
              {client.address && (
                <p className="text-[#71717A]">{client.address}</p>
              )}
              {client.city && <p className="text-[#71717A]">{client.city}</p>}
              {client.phone && (
                <p className="text-[#71717A] tabular-nums">{client.phone}</p>
              )}
              {client.email && (
                <p className="text-[#71717A] break-all">{client.email}</p>
              )}
            </>
          ) : (
            <p className="italic text-[#A1A1AA]">
              Sélectionnez un client dans le formulaire
            </p>
          )}
        </div>
      </div>

      {/* Line Items Table */}
      <div className="py-4 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr
              className={`border-b border-[#E7E7E9] bg-[#F4F4F5] font-semibold uppercase tracking-wider text-[#52525B] ${
                compact ? "text-[9.5px]" : "text-[10.5px]"
              }`}
            >
              <th className="py-2 pl-2 pr-1.5 w-6">#</th>
              <th className="py-2 px-1.5">Désignation</th>
              <th className="py-2 px-1.5 text-right whitespace-nowrap">Qté</th>
              <th className="py-2 px-1.5 text-right whitespace-nowrap">
                Prix unit.
              </th>
              <th className="py-2 pl-1.5 pr-2 text-right whitespace-nowrap">
                Montant
              </th>
            </tr>
          </thead>
          <tbody
            className={`divide-y divide-[#ECECEF] ${
              compact ? "text-[11px]" : "text-[12px]"
            }`}
          >
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-6 text-center text-[#A1A1AA] italic"
                >
                  Aucune ligne ajoutée
                </td>
              </tr>
            ) : (
              items.map((item, idx) => {
                const lineTotal = computeLineTotal(
                  Number(item.quantity) || 0,
                  Number(item.unitPrice) || 0
                );
                return (
                  <tr
                    key={item.id}
                    className="odd:bg-white even:bg-[#F7F7F9]"
                  >
                    <td className="py-2 pl-2 pr-1.5 text-[#71717A] tabular-nums align-top">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-1.5 font-medium text-[#18181B] break-words">
                      {item.description.trim() || "Prestation / article"}
                    </td>
                    <td className="py-2 px-1.5 text-right text-[#52525B] tabular-nums whitespace-nowrap align-top">
                      {item.quantity}
                    </td>
                    <td className="py-2 px-1.5 text-right text-[#52525B] tabular-nums whitespace-nowrap align-top">
                      {formatFCFA(Number(item.unitPrice) || 0)}
                    </td>
                    <td className="py-2 pl-1.5 pr-2 text-right font-semibold text-[#18181B] tabular-nums whitespace-nowrap align-top">
                      {formatFCFA(lineTotal)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Totals Summary */}
      <div className="flex justify-end pt-2 pb-5 border-b border-[#ECECEF]">
        <div className="w-full sm:w-72 space-y-1.5 text-[12.5px]">
          <div className="flex items-center justify-between text-[#71717A]">
            <span>Sous-total</span>
            <span className="font-medium text-[#18181B] tabular-nums">
              {formatFCFA(totals.subtotal)}
            </span>
          </div>

          {totals.discount > 0 && (
            <div className="flex items-center justify-between text-[#71717A]">
              <span>Remise</span>
              <span className="font-medium text-emerald-700 tabular-nums">
                -{formatFCFA(totals.discount)}
              </span>
            </div>
          )}

          <div className="pt-2 mt-1 border-t border-[#E7E7E9] flex items-center justify-between">
            <span className="font-semibold text-[#18181B]">Total</span>
            <span className="text-[15px] font-bold text-[#18181B] tabular-nums">
              {formatFCFA(totals.total)}
            </span>
          </div>

          {amountPaid > 0 && (
            <div className="flex items-center justify-between text-emerald-700 text-[12px]">
              <span>Déjà encaissé</span>
              <span className="font-medium tabular-nums">
                {formatFCFA(amountPaid)}
              </span>
            </div>
          )}

          {balanceDue > 0 && status !== "draft" ? (
            <div className="flex items-center justify-between rounded-lg bg-[#FFF1EB] border border-[#FBD5C5] px-2.5 py-1.5 text-[#C93B18]">
              <span className="font-semibold text-[12px]">Reste à payer</span>
              <span className="font-bold text-[13.5px] tabular-nums">
                {formatFCFA(balanceDue)}
              </span>
            </div>
          ) : (
            status === "paid" &&
            totals.total > 0 && (
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 border border-emerald-200/80 px-2.5 py-1.5 text-emerald-700">
                <span className="font-semibold text-[12px]">Statut</span>
                <span className="font-bold text-[12.5px]">
                  Réglée intégralement
                </span>
              </div>
            )
          )}
        </div>
      </div>

      {/* Notes & Payment Info */}
      <div className="pt-4 space-y-4 text-[11.5px]">
        {notes && notes.trim() && (
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
              Notes & conditions
            </p>
            <p className="text-[#52525B] leading-relaxed whitespace-pre-line">
              {notes}
            </p>
          </div>
        )}

        <div className="rounded-lg bg-[#FAFAFA] border border-[#E7E7E9] p-3">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#71717A] mb-2">
            Informations de paiement
          </p>
          <div
            className={`grid gap-2.5 text-[11.5px] ${
              compact
                ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
                : "grid-cols-1 sm:grid-cols-3"
            }`}
          >
            <div>
              <span className="block text-[#71717A]">Wave Business</span>
              <span className="font-semibold text-[#18181B] tabular-nums">
                {company.paymentInfo.wave || "—"}
              </span>
            </div>
            <div>
              <span className="block text-[#71717A]">Orange Money</span>
              <span className="font-semibold text-[#18181B] tabular-nums">
                {company.paymentInfo.orangeMoney || "—"}
              </span>
            </div>
            <div>
              <span className="block text-[#71717A]">Virement</span>
              <span className="font-semibold text-[#18181B] tabular-nums break-all">
                {company.paymentInfo.bank || "—"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
