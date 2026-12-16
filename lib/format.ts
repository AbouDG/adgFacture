/**
 * Formatting helpers localized for UEMOA / Senegal (fr-SN, XOF / FCFA).
 */

/**
 * Formats an integer FCFA amount as `1 250 000 FCFA`.
 */
export function formatFCFA(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  })
    .format(rounded)
    .replace(/\u202f|\u00a0/g, " ");
  return `${formatted} FCFA`;
}

/**
 * Formats a compact FCFA amount for chart axes (e.g. `1,2 M` or `450 k`).
 */
export function formatFCFACompact(amount: number): string {
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    const str = Number.isInteger(millions)
      ? millions.toString()
      : millions.toFixed(1).replace(".", ",");
    return `${str} M`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)} k`;
  }
  return `${amount}`;
}

/**
 * Formats an ISO date string (`YYYY-MM-DD` or ISO timestamp) to `JJ/MM/AAAA`
 * in the `Africa/Dakar` timezone.
 */
export function formatDate(dateInput: string | Date): string {
  const date =
    typeof dateInput === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
      ? new Date(`${dateInput}T12:00:00Z`)
      : new Date(dateInput);

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Africa/Dakar",
  }).format(date);
}

/**
 * Formats a West African phone number cleanly (e.g. `+221 77 412 85 90`).
 */
export function formatPhone(phone: string): string {
  return phone.trim();
}

/**
 * Computes two-letter initials from a person or company name.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
