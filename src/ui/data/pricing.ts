import type { Product } from './products';

/** SauceDemo applies a flat 8% tax, rounded to the cent. */
const TAX_RATE = 0.08;

export interface OrderSummary {
  readonly subtotal: string;
  readonly tax: string;
  readonly total: string;
}

const usd = (cents: number): string => `$${(cents / 100).toFixed(2)}`;

export const formatPrice = (product: Product): string => usd(product.priceCents);

/** Expected totals for an order, computed in integer cents to avoid floating-point drift. */
export function orderSummaryFor(items: readonly Product[]): OrderSummary {
  const subtotal = items.reduce((sum, item) => sum + item.priceCents, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  return { subtotal: usd(subtotal), tax: usd(tax), total: usd(subtotal + tax) };
}
