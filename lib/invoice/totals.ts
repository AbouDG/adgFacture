/**
 * Pure invoice calculation utilities.
 * All FCFA monetary values are stored and computed as integers (no floats for money).
 */

export interface InvoiceLineInput {
  quantity: number;
  unitPrice: number;
}

export interface ComputeTotalsInput {
  items: InvoiceLineInput[];
  discount?: number;
  taxEnabled?: boolean;
  taxRate?: number;
}

export interface ComputedTotals {
  subtotal: number;
  discount: number;
  taxableBase: number;
  taxAmount: number;
  total: number;
}

/**
 * Computes line total using unique rounding rule: round(qty * unitPrice).
 */
export function computeLineTotal(quantity: number, unitPrice: number): number {
  return Math.round(quantity * unitPrice);
}

/**
 * Computes invoice subtotal, discount, 18% VAT (or custom rate), and TTC total.
 */
export function computeTotals({
  items,
  discount = 0,
  taxEnabled = true,
  taxRate = 18,
}: ComputeTotalsInput): ComputedTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + computeLineTotal(item.quantity, item.unitPrice),
    0
  );
  const safeDiscount = Math.max(0, Math.min(Math.round(discount), subtotal));
  const taxableBase = subtotal - safeDiscount;
  const taxAmount = taxEnabled ? Math.round((taxableBase * taxRate) / 100) : 0;
  const total = taxableBase + taxAmount;

  return {
    subtotal,
    discount: safeDiscount,
    taxableBase,
    taxAmount,
    total,
  };
}
