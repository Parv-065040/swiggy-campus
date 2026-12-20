export type Diet = 'Vegetarian' | 'Vegan' | 'Non-vegetarian' | string;

export interface RawMenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  diet: Diet;
  tags: string[];
}

export interface RawRestaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  eta_min: number;
  price_band: string;
  zone: string;
  tags: string[];
  items: RawMenuItem[];
}

export type FulfilmentMode = 'delivery' | 'campusDrop';

/** A menu item enriched with its partner details and derived demo flags. */
export interface Meal extends RawMenuItem {
  restaurantId: string;
  restaurantName: string;
  cuisine: string;
  rating: number;
  etaMin: number;
  zone: string;
  restaurantTags: string[];
  isVeg: boolean;
  isHealthy: boolean;
  isHighProtein: boolean;
  isBudget: boolean;
  campusDropEligible: boolean;
  image: string;
}

export interface PickupWindow {
  id: string;
  time: string;
  zone: string;
  orders: number;
  status: string;
  pickupPoint: string;
}

export interface CartLine {
  mealId: string;
  qty: number;
}

export type StudentStatus = 'Confirmed' | 'Preparing' | 'Ready for pickup' | 'Collected';

export type PartnerStatus = 'Pooling' | 'Confirmed' | 'Preparing' | 'Ready for pickup' | 'Collected';

export interface OrderLine {
  mealId: string;
  name: string;
  price: number;
  qty: number;
  participant?: string;
}

export interface PriceSummary {
  subtotal: number;
  fulfilmentFee: number;
  platformFee: number;
  taxes: number;
  total: number;
}

export interface StudentOrder {
  id: string;
  createdAt: number;
  mode: FulfilmentMode;
  lines: OrderLine[];
  price: PriceSummary;
  zone: string;
  city: string;
  windowId?: string;
  windowTime?: string;
  pickupPoint?: string;
  pickupCode?: string;
  status: PartnerStatus;
  source: 'cart' | 'campusDrop' | 'group';
  groupCode?: string;
}

export interface DemoPartnerOrder {
  id: string;
  customer: string;
  items: string;
  fulfilment: string;
  window: string;
  zone: string;
  status: string;
  amount: number;
}

export interface GroupParticipant {
  id: string;
  label: string;
  isHost: boolean;
  lines: CartLine[];
}

export interface GroupOrderState {
  inviteCode: string;
  mode: FulfilmentMode;
  windowId: string;
  participants: GroupParticipant[];
  nextFriend: number;
}
