import { describe, expect, it } from 'vitest';
import { MEALS } from './catalogue';
import { priceFor, priceLines } from './pricing';
import { splitGroup } from './group';
import { recommend } from './ai';
import { EMPTY_FILTERS, filterMeals } from './filters';
import { uniqueCode } from './codes';

describe('pricing', () => {
  it('returns zeroed summary for empty subtotal', () => {
    expect(priceFor(0, 'delivery')).toEqual({ subtotal: 0, fulfilmentFee: 0, platformFee: 0, taxes: 0, total: 0 });
  });

  it('calculates delivery and campus drop totals accurately', () => {
    const del = priceLines([{ mealId: 'm1', qty: 1 }], 'delivery'); // 179 + 30 + 6 + 8.95 = 223.95
    expect(del.subtotal).toBe(179);
    expect(del.fulfilmentFee).toBe(30);
    expect(del.platformFee).toBe(6);
    expect(del.taxes).toBe(8.95);
    expect(del.total).toBe(223.95);

    const drop = priceLines([{ mealId: 'm1', qty: 1 }], 'campusDrop'); // 179 + 10 + 6 + 8.95 = 203.95
    expect(drop.fulfilmentFee).toBe(10);
    expect(drop.total).toBe(203.95);
  });
});

describe('group order split', () => {
  it('splits fees equally across active participants and sums exactly to group total', () => {
    const split = splitGroup(
      [
        { id: 'p1', label: 'You', isHost: true, lines: [{ mealId: 'm1', qty: 1 }] }, // 179
        { id: 'p2', label: 'Friend 1', isHost: false, lines: [{ mealId: 'm3', qty: 1 }] }, // 129
        { id: 'p3', label: 'Friend 2', isHost: false, lines: [{ mealId: 'm8', qty: 1 }] }, // 89
        { id: 'p4', label: 'Friend 3', isHost: false, lines: [] }, // 0
      ],
      'delivery',
    );
    expect(split.activeCount).toBe(3);
    expect(split.rows[3].payable).toBe(0);
    const sumPayablePaise = split.rows.reduce((s, r) => s + Math.round(r.payable * 100), 0);
    expect(sumPayablePaise).toBe(Math.round(split.price.total * 100));
  });
});

describe('Campus AI prototype assistant', () => {
  it('only recommends meals present in the local catalogue', () => {
    const ids = new Set(MEALS.map((m) => m.id));
    const res = recommend('veg meal under ₹150', 'Central Campus Zone');
    expect(res.noMatch).toBe(false);
    expect(res.results.length).toBeGreaterThan(0);
    for (const r of res.results) {
      expect(ids.has(r.meal.id)).toBe(true);
      expect(r.meal.isVeg).toBe(true);
      expect(r.meal.price).toBeLessThanOrEqual(150);
      expect(r.reasons.length).toBeGreaterThan(0);
    }
  });

  it('returns an honest no-match response when nothing fits', () => {
    const res = recommend('non-veg under ₹100', 'Central Campus Zone');
    expect(res.noMatch).toBe(true);
    expect(res.results).toEqual([]);
    expect(res.hint).toContain('Grilled Chicken Wrap');
  });
});

describe('filters and codes', () => {
  it('filters by search, diet, high-protein and Campus Drop', () => {
    expect(filterMeals(MEALS, { ...EMPTY_FILTERS, veg: true, highProtein: true }).map((m) => m.id)).toEqual(['m1']);
    expect(filterMeals(MEALS, { ...EMPTY_FILTERS, mode: 'campusDrop' }).every((m) => m.campusDropEligible)).toBe(true);
  });

  it('generates unique prefixed codes', () => {
    const code = uniqueCode('CD', 4, ['CD-AAAA']);
    expect(code).toMatch(/^CD-[A-Z2-9]{4}$/);
    expect(code).not.toBe('CD-AAAA');
  });
});
