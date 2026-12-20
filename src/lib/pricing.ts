import type { CartLine, FulfilmentMode, PriceSummary } from '../types';
import { getMeal } from './catalogue';

/**
 * Illustrative demo fees only. These are not real Swiggy fees and do not
 * represent validated savings or unit economics.
 */
export const DEMO_FEES = {
  delivery: { label: 'Delivery fee', amount: 30 },
  campusDrop: { label: 'Campus Drop pickup fee', amount: 10 },
  platformFee: 6,
  taxRate: 0.05,
} as const;

/** Illustrative demo difference shown on Campus Drop (not a validated saving). */
export const ILLUSTRATIVE_DROP_OFFER = DEMO_FEES.delivery.amount - DEMO_FEES.campusDrop.amount;

export function fulfilmentFee(mode: FulfilmentMode): number {
  return mode === 'campusDrop' ? DEMO_FEES.campusDrop.amount : DEMO_FEES.delivery.amount;
}

export function fulfilmentFeeLabel(mode: FulfilmentMode): string {
  return mode === 'campusDrop' ? DEMO_FEES.campusDrop.label : DEMO_FEES.delivery.label;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function linesSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + (getMeal(l.mealId)?.price ?? 0) * l.qty, 0);
}

export function priceFor(subtotal: number, mode: FulfilmentMode): PriceSummary {
  if (subtotal <= 0) {
    return { subtotal: 0, fulfilmentFee: 0, platformFee: 0, taxes: 0, total: 0 };
  }
  const fee = fulfilmentFee(mode);
  const platformFee = DEMO_FEES.platformFee;
  const taxes = round2(subtotal * DEMO_FEES.taxRate);
  return {
    subtotal,
    fulfilmentFee: fee,
    platformFee,
    taxes,
    total: round2(subtotal + fee + platformFee + taxes),
  };
}

export function priceLines(lines: CartLine[], mode: FulfilmentMode): PriceSummary {
  return priceFor(linesSubtotal(lines), mode);
}

export function formatINR(n: number): string {
  const hasPaise = Math.round(n * 100) % 100 !== 0;
  return `₹${n.toLocaleString('en-IN', {
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}
