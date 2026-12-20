import catalogueJson from '../../data/demo_catalogue.json';
import ordersJson from '../../data/demo_orders.json';
import type { DemoPartnerOrder, Meal, PickupWindow, RawRestaurant } from '../types';

/**
 * All data in this prototype is fictional demo data loaded from /data.
 * Nothing here represents live Swiggy listings, availability or operations.
 */
export const CATALOGUE_NOTICE: string = catalogueJson.notice;
export const ORDERS_NOTICE: string = ordersJson.notice;

export const ZONES: string[] = catalogueJson.zones;
export const RESTAURANTS: RawRestaurant[] = catalogueJson.restaurants as RawRestaurant[];

/** Generic city list. The demo catalogue is identical in every city. */
export const CITIES = [
  'Bengaluru',
  'Delhi NCR',
  'Mumbai',
  'Pune',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
  'Other city',
];

/**
 * Demo fulfilment configuration (centralised, prototype-only).
 * Campus Drop eligibility mirrors the demo orders file: partners that appear with
 * Campus Drop orders in data/demo_orders.json are configured as Campus Drop partners.
 * Wrap Station only has a Delivery order in the demo data, so it is delivery-only here.
 */
export const CAMPUS_DROP_PARTNER_IDS = ['r1', 'r2', 'r4'];

const IMAGE_SLUGS: Record<string, string> = {
  m1: 'paneer-power-bowl',
  m2: 'chickpea-crunch-bowl',
  m3: 'rajma-rice-combo',
  m4: 'dal-tadka-meal',
  m5: 'paneer-tikka-wrap',
  m6: 'grilled-chicken-wrap',
  m7: 'masala-dosa-combo',
  m8: 'idli-sambar-plate',
};

export const IMAGE_EXT = 'jpg';

export function imageUrl(slug: string): string {
  return `${import.meta.env.BASE_URL}images/${slug}.${IMAGE_EXT}`;
}

/** Budget threshold used by "Budget Picks" (demo rule). */
export const BUDGET_MAX = 130;

export const MEALS: Meal[] = RESTAURANTS.flatMap((r) =>
  r.items.map((item) => {
    const allTags = [...item.tags, ...r.tags].map((t) => t.toLowerCase());
    const isHighProtein = item.tags.some((t) => t.toLowerCase() === 'high protein');
    return {
      ...item,
      restaurantId: r.id,
      restaurantName: r.name,
      cuisine: r.cuisine,
      rating: r.rating,
      etaMin: r.eta_min,
      zone: r.zone,
      restaurantTags: r.tags,
      isVeg: item.diet === 'Vegetarian' || item.diet === 'Vegan',
      isHighProtein,
      isHealthy: isHighProtein || allTags.includes('healthy'),
      isBudget: item.tags.some((t) => t.toLowerCase() === 'budget pick') || item.price <= BUDGET_MAX,
      campusDropEligible: CAMPUS_DROP_PARTNER_IDS.includes(r.id),
      image: imageUrl(IMAGE_SLUGS[item.id] ?? 'placeholder'),
    } satisfies Meal;
  }),
);

export const MEAL_BY_ID: Record<string, Meal> = Object.fromEntries(MEALS.map((m) => [m.id, m]));

export function getMeal(id: string): Meal | undefined {
  return MEAL_BY_ID[id];
}

export const CUISINES: string[] = Array.from(new Set(RESTAURANTS.map((r) => r.cuisine)));

export function pickupPointFor(zone: string): string {
  const prefix = zone.replace(/ Campus Zone$/i, '');
  return `${prefix} campus pickup point`;
}

/** Campus Drop windows come from data/demo_orders.json (demo only). */
export const PICKUP_WINDOWS: PickupWindow[] = ordersJson.windows.map((w, i) => ({
  id: `w${i + 1}`,
  time: w.time,
  zone: w.zone,
  orders: w.orders,
  status: w.status,
  pickupPoint: pickupPointFor(w.zone),
}));

export function getWindow(id: string | undefined): PickupWindow | undefined {
  return PICKUP_WINDOWS.find((w) => w.id === id);
}

export const DEMO_SUMMARY = ordersJson.summary;
export const DEMO_PARTNER_ORDERS: DemoPartnerOrder[] = ordersJson.orders;

export function cuisineOfItemName(name: string): string | undefined {
  return MEALS.find((m) => m.name === name)?.cuisine;
}
