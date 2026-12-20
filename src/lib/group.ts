import type { FulfilmentMode, GroupParticipant, PriceSummary } from '../types';
import { DEMO_FEES, fulfilmentFee, linesSubtotal } from './pricing';

export interface SplitRow {
  id: string;
  label: string;
  itemCount: number;
  subtotal: number;
  taxes: number;
  feeShare: number;
  payable: number;
}

export interface GroupSplit {
  rows: SplitRow[];
  price: PriceSummary;
  activeCount: number;
}

/**
 * Split rule (demo): everyone pays for their own items plus 5% illustrative tax
 * on those items. Shared fees (fulfilment + platform) are split equally among
 * participants who have at least one item. Calculated in paise so that the
 * individual payable amounts always add up exactly to the group total.
 */
export function splitGroup(participants: GroupParticipant[], mode: FulfilmentMode): GroupSplit {
  const base = participants.map((p) => {
    const subtotal = linesSubtotal(p.lines);
    const taxesPaise = Math.round(subtotal * 100 * DEMO_FEES.taxRate);
    return {
      id: p.id,
      label: p.label,
      itemCount: p.lines.reduce((s, l) => s + l.qty, 0),
      subtotalPaise: subtotal * 100,
      taxesPaise,
    };
  });

  const active = base.filter((b) => b.subtotalPaise > 0);
  const activeCount = active.length;
  const feePaise = activeCount > 0 ? (fulfilmentFee(mode) + DEMO_FEES.platformFee) * 100 : 0;
  const each = activeCount > 0 ? Math.floor(feePaise / activeCount) : 0;
  let remainder = activeCount > 0 ? feePaise - each * activeCount : 0;

  const rows: SplitRow[] = base.map((b) => {
    let sharePaise = 0;
    if (b.subtotalPaise > 0) {
      sharePaise = each;
      if (remainder > 0) {
        sharePaise += remainder;
        remainder = 0;
      }
    }
    const payablePaise = b.subtotalPaise + b.taxesPaise + sharePaise;
    return {
      id: b.id,
      label: b.label,
      itemCount: b.itemCount,
      subtotal: b.subtotalPaise / 100,
      taxes: b.taxesPaise / 100,
      feeShare: sharePaise / 100,
      payable: payablePaise / 100,
    };
  });

  const subtotalPaise = base.reduce((s, b) => s + b.subtotalPaise, 0);
  const taxesPaise = base.reduce((s, b) => s + b.taxesPaise, 0);
  const price: PriceSummary =
    subtotalPaise === 0
      ? { subtotal: 0, fulfilmentFee: 0, platformFee: 0, taxes: 0, total: 0 }
      : {
          subtotal: subtotalPaise / 100,
          fulfilmentFee: fulfilmentFee(mode),
          platformFee: DEMO_FEES.platformFee,
          taxes: taxesPaise / 100,
          total: (subtotalPaise + taxesPaise + feePaise) / 100,
        };

  return { rows, price, activeCount };
}
