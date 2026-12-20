import type { Meal } from '../types';
import { BUDGET_MAX } from './catalogue';

export type PriceFilter = 'any' | 'budget' | 'under100' | '100to150' | '150plus';
export type ModeFilter = 'any' | 'delivery' | 'campusDrop';
export type SortKey = 'recommended' | 'priceAsc' | 'priceDesc' | 'rating' | 'eta';

export interface MealFilters {
  q: string;
  cuisine: string;
  price: PriceFilter;
  veg: boolean;
  healthy: boolean;
  highProtein: boolean;
  mode: ModeFilter;
  sort: SortKey;
}

export const EMPTY_FILTERS: MealFilters = {
  q: '',
  cuisine: '',
  price: 'any',
  veg: false,
  healthy: false,
  highProtein: false,
  mode: 'any',
  sort: 'recommended',
};

export const PRICE_OPTIONS: { value: PriceFilter; label: string }[] = [
  { value: 'any', label: 'Any price' },
  { value: 'budget', label: `Budget (≤ ₹${BUDGET_MAX})` },
  { value: 'under100', label: 'Under ₹100' },
  { value: '100to150', label: '₹100–₹150' },
  { value: '150plus', label: 'Above ₹150' },
];

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'priceAsc', label: 'Price: low to high' },
  { value: 'priceDesc', label: 'Price: high to low' },
  { value: 'rating', label: 'Rating' },
  { value: 'eta', label: 'Fastest (est.)' },
];

function matchesQuery(m: Meal, q: string): boolean {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const hay = [m.name, m.description, m.cuisine, m.restaurantName, m.diet, ...m.tags, ...m.restaurantTags].join(' ').toLowerCase();
  return terms.every((t) => hay.includes(t));
}

export function filterMeals(meals: Meal[], f: MealFilters): Meal[] {
  const out = meals.filter((m) => {
    if (!matchesQuery(m, f.q)) return false;
    if (f.cuisine && m.cuisine !== f.cuisine) return false;
    if (f.price === 'budget' && !m.isBudget) return false;
    if (f.price === 'under100' && m.price >= 100) return false;
    if (f.price === '100to150' && (m.price < 100 || m.price > 150)) return false;
    if (f.price === '150plus' && m.price <= 150) return false;
    if (f.veg && !m.isVeg) return false;
    if (f.healthy && !m.isHealthy) return false;
    if (f.highProtein && !m.isHighProtein) return false;
    if (f.mode === 'campusDrop' && !m.campusDropEligible) return false;
    // All demo partners offer delivery, so 'delivery' keeps every item.
    return true;
  });
  const sorted = [...out];
  switch (f.sort) {
    case 'priceAsc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'priceDesc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || a.price - b.price);
      break;
    case 'eta':
      sorted.sort((a, b) => a.etaMin - b.etaMin || a.price - b.price);
      break;
    default:
      break;
  }
  return sorted;
}

export function activeFilterCount(f: MealFilters): number {
  return (
    (f.q.trim() ? 1 : 0) +
    (f.cuisine ? 1 : 0) +
    (f.price !== 'any' ? 1 : 0) +
    (f.veg ? 1 : 0) +
    (f.healthy ? 1 : 0) +
    (f.highProtein ? 1 : 0) +
    (f.mode !== 'any' ? 1 : 0)
  );
}
