import type { Meal } from '../types';
import { MEALS, PICKUP_WINDOWS } from './catalogue';
import { formatINR } from './pricing';

/**
 * Campus AI — prototype assistant.
 * A transparent rule-based recommender. It only ever returns items that exist
 * in data/demo_catalogue.json and never invents items, prices or availability.
 */

export interface Criteria {
  maxPrice?: number;
  cheapest?: boolean;
  veg?: boolean;
  vegan?: boolean;
  nonVeg?: boolean;
  highProtein?: boolean;
  healthy?: boolean;
  pickup?: boolean;
  delivery?: boolean;
  quick?: boolean;
  keywords: string[];
}

export interface Recommendation {
  meal: Meal;
  reasons: string[];
}

export interface AIResponse {
  criteria: Criteria;
  understood: boolean;
  noMatch: boolean;
  message: string;
  results: Recommendation[];
  hint?: string;
}

const KEYWORDS: { terms: string[]; label: string; test: (m: Meal) => boolean }[] = [
  { terms: ['south indian', 'dosa', 'idli', 'sambar'], label: 'South Indian', test: (m) => m.cuisine === 'South Indian' },
  { terms: ['wrap', 'roll'], label: 'wraps & rolls', test: (m) => m.cuisine === 'Wraps and rolls' },
  { terms: ['bowl'], label: 'bowls', test: (m) => /bowl/i.test(m.name) },
  { terms: ['paneer'], label: 'paneer', test: (m) => /paneer/i.test(m.name) || /paneer/i.test(m.description) },
  { terms: ['rajma'], label: 'rajma', test: (m) => /rajma/i.test(m.name) },
  { terms: ['dal', 'roti'], label: 'dal & roti', test: (m) => /dal|roti/i.test(m.name + ' ' + m.description) },
  { terms: ['north indian', 'indian meal', 'thali', 'tiffin', 'home style', 'homestyle'], label: 'Indian meals', test: (m) => m.cuisine === 'Indian meals' },
  { terms: ['chickpea', 'chana'], label: 'chickpea', test: (m) => /chickpea/i.test(m.name + ' ' + m.description) },
];

export function parseQuery(raw: string): Criteria {
  const text = raw.toLowerCase().replace(/rs\./g, 'rs ');
  const c: Criteria = { keywords: [] };

  const pricePatterns = [
    /(?:under|below|less than|within|max(?:imum)?|up ?to|upto|<=?|budget(?: of| is)?)\s*(?:rs|inr|₹)?\s*(\d{2,4})/,
    /(?:₹|rs|inr)\s*(\d{2,4})/,
    /(\d{2,4})\s*(?:rs|rupees|inr|₹|bucks)/,
  ];
  for (const p of pricePatterns) {
    const m = text.match(p);
    if (m) {
      c.maxPrice = Number(m[1]);
      break;
    }
  }
  if (/\b(cheap|cheapest|budget|affordable|low cost|inexpensive|broke|save money)\b/.test(text)) c.cheapest = true;

  const nonVegRe = /non[\s-]?veg(etarian)?|chicken|meat|\begg\b/;
  if (nonVegRe.test(text)) c.nonVeg = true;
  const withoutNonVeg = text.replace(new RegExp(nonVegRe, 'g'), ' ');
  if (/\bvegan\b|plant[\s-]?based|dairy[\s-]?free/.test(withoutNonVeg)) c.vegan = true;
  if (/\b(veg|vegetarian|veggie|pure veg|jain)\b/.test(withoutNonVeg)) c.veg = true;
  if (c.vegan) c.veg = true;
  if (c.veg && c.nonVeg) c.nonVeg = false; // conflicting: prefer the stricter dietary filter

  if (/protein|gym|muscle|workout|bulk/.test(text)) c.highProtein = true;
  if (/health|light|fit\b|fitness|clean eating|nutritious|salad/.test(text)) c.healthy = true;
  if (/pick ?up|campus drop|collect|scheduled|schedule|drop point/.test(text)) c.pickup = true;
  if (/deliver/.test(text) && !c.pickup) c.delivery = true;
  if (/quick|fast|hurry|asap|soon/.test(text)) c.quick = true;

  for (const k of KEYWORDS) {
    if (k.terms.some((t) => text.includes(t))) c.keywords.push(k.label);
  }
  return c;
}

function hasCriteria(c: Criteria): boolean {
  return Boolean(
    c.maxPrice || c.cheapest || c.veg || c.vegan || c.nonVeg || c.highProtein || c.healthy || c.pickup || c.delivery || c.quick || c.keywords.length,
  );
}

function matches(m: Meal, c: Criteria, ignoreBudget = false): boolean {
  if (!ignoreBudget && c.maxPrice !== undefined && m.price > c.maxPrice) return false;
  if (c.vegan && m.diet !== 'Vegan') return false;
  if (c.veg && !m.isVeg) return false;
  if (c.nonVeg && m.isVeg) return false;
  if (c.highProtein && !m.isHighProtein) return false;
  if (c.healthy && !m.isHealthy) return false;
  if (c.pickup && !m.campusDropEligible) return false;
  for (const label of c.keywords) {
    const k = KEYWORDS.find((x) => x.label === label);
    if (k && !k.test(m)) return false;
  }
  return true;
}

function reasonsFor(m: Meal, c: Criteria, zone: string): string[] {
  const r: string[] = [];
  if (c.maxPrice !== undefined) r.push(`${formatINR(m.price)} — within your ${formatINR(c.maxPrice)} budget`);
  else if (c.cheapest) r.push(`Budget-friendly at ${formatINR(m.price)}`);
  if (c.vegan) r.push('Vegan (listed diet in demo catalogue)');
  else if (c.veg) r.push(`Vegetarian (listed as ${m.diet})`);
  if (c.nonVeg) r.push('Non-vegetarian option');
  if (c.highProtein) r.push('Tagged “High protein” in the demo catalogue');
  if (c.healthy && !c.highProtein) {
    r.push(m.tags.includes('Healthy') ? 'Tagged “Healthy” in the demo catalogue' : `From ${m.restaurantName}, tagged Healthy / High protein`);
  }
  if (c.pickup) {
    const w = PICKUP_WINDOWS.find((x) => x.zone === zone) ?? PICKUP_WINDOWS[0];
    r.push(`Campus Drop eligible — e.g. demo window ${w.time} at ${w.pickupPoint}`);
  }
  if (c.delivery) r.push(`Available for demo delivery · est. ${m.etaMin} min`);
  if (c.quick) r.push(`Among the quickest demo estimates (${m.etaMin} min)`);
  for (const label of c.keywords) r.push(`Matches “${label}”`);
  r.push(`${m.restaurantName} · rated ${m.rating} (demo rating)`);
  return r;
}

function describe(c: Criteria): string {
  const parts: string[] = [];
  if (c.vegan) parts.push('vegan');
  else if (c.veg) parts.push('vegetarian');
  if (c.nonVeg) parts.push('non-veg');
  if (c.highProtein) parts.push('high-protein');
  if (c.healthy) parts.push('healthy');
  if (c.keywords.length) parts.push(c.keywords.join(', '));
  let s = parts.length ? parts.join(', ') + ' meals' : 'meals';
  if (c.maxPrice !== undefined) s += ` under ${formatINR(c.maxPrice)}`;
  else if (c.cheapest) s = 'budget ' + s;
  if (c.pickup) s += ' available on Campus Drop';
  if (c.delivery) s += ' for delivery';
  if (c.quick) s += ' that arrive quickly';
  return s;
}

export function recommend(query: string, zone: string, catalogue: Meal[] = MEALS, limit = 3): AIResponse {
  const criteria = parseQuery(query);

  if (!hasCriteria(criteria)) {
    const top = [...catalogue].sort((a, b) => b.rating - a.rating).slice(0, limit);
    return {
      criteria,
      understood: false,
      noMatch: false,
      message:
        'I can filter the demo catalogue by budget, vegetarian/vegan, high-protein, healthy, cuisine or Campus Drop pickup. Meanwhile, here are the top-rated demo items:',
      results: top.map((meal) => ({ meal, reasons: [`Top-rated in the demo catalogue (${meal.rating})`, `${formatINR(meal.price)} · ${meal.restaurantName}`] })),
    };
  }

  const pool = catalogue.filter((m) => matches(m, criteria));
  const sorted = [...pool].sort((a, b) => {
    if (criteria.quick && a.etaMin !== b.etaMin) return a.etaMin - b.etaMin;
    if ((criteria.cheapest || criteria.maxPrice !== undefined) && a.price !== b.price) return a.price - b.price;
    if (b.rating !== a.rating) return b.rating - a.rating;
    return a.price - b.price;
  });

  if (sorted.length === 0) {
    let hint = 'Try raising your budget or removing a filter (for example, drop “high protein” or “pickup”).';
    if (criteria.maxPrice !== undefined) {
      const overBudget = catalogue.filter((m) => matches(m, criteria, true)).sort((a, b) => a.price - b.price)[0];
      if (overBudget) {
        hint = `Closest real option without the budget limit: ${overBudget.name} at ${formatINR(overBudget.price)} (${overBudget.restaurantName}). Try a budget of ${formatINR(overBudget.price)} or more.`;
      }
    }
    return {
      criteria,
      understood: true,
      noMatch: true,
      message: `No suitable demo item is available for ${describe(criteria)}.`,
      results: [],
      hint,
    };
  }

  const results = sorted.slice(0, limit).map((meal) => ({ meal, reasons: reasonsFor(meal, criteria, zone) }));
  return {
    criteria,
    understood: true,
    noMatch: false,
    message: `Found ${pool.length} demo item${pool.length === 1 ? '' : 's'} for ${describe(criteria)}${pool.length > limit ? ` — showing the best ${limit}` : ''}:`,
    results,
  };
}

export const SUGGESTED_PROMPTS = [
  'Veg meal under ₹150',
  'High-protein food',
  'Healthy pickup option',
  'Cheapest South Indian',
  'Non-veg under ₹120',
];
