import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CartLine, FulfilmentMode, GroupOrderState, PartnerStatus, StudentOrder } from '../types';
import { DEMO_PARTNER_ORDERS, PICKUP_WINDOWS, ZONES, getMeal, getWindow } from './catalogue';
import { priceLines } from './pricing';
import { uniqueCode } from './codes';
import { splitGroup } from './group';

export const ORDER_FLOW: PartnerStatus[] = ['Pooling', 'Confirmed', 'Preparing', 'Ready for pickup', 'Collected'];
export const STUDENT_FLOW: PartnerStatus[] = ['Confirmed', 'Preparing', 'Ready for pickup', 'Collected'];

export function nextStatus(status: string): PartnerStatus | null {
  const i = ORDER_FLOW.indexOf(status as PartnerStatus);
  if (i < 0 || i >= ORDER_FLOW.length - 1) return null;
  return ORDER_FLOW[i + 1];
}

/** Human label for a status given the fulfilment mode. */
export function statusLabel(status: string, mode: FulfilmentMode | string): string {
  const isDelivery = mode === 'delivery' || mode === 'Delivery';
  if (isDelivery && status === 'Ready for pickup') return 'Ready for handover';
  if (isDelivery && status === 'Collected') return 'Delivered (simulated)';
  return status;
}

export interface DemoState {
  version: 1;
  city: string;
  zone: string;
  cart: CartLine[];
  cartMode: FulfilmentMode;
  cartWindowId: string;
  orders: StudentOrder[];
  group: GroupOrderState | null;
  demoStatus: Record<string, string>;
  tourSeen: boolean;
}

const STORAGE_KEY = 'swiggy-campus-demo-v1';

export function initialState(): DemoState {
  return {
    version: 1,
    city: 'Bengaluru',
    zone: ZONES[0],
    cart: [],
    cartMode: 'delivery',
    cartWindowId: PICKUP_WINDOWS[0].id,
    orders: [],
    group: null,
    demoStatus: Object.fromEntries(DEMO_PARTNER_ORDERS.map((o) => [o.id, o.status])),
    tourSeen: false,
  };
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState();
    const parsed = JSON.parse(raw) as DemoState;
    if (parsed?.version !== 1) return initialState();
    return { ...initialState(), ...parsed };
  } catch {
    return initialState();
  }
}

function nextOrderId(orders: StudentOrder[]): string {
  // Continues the demo order sequence from data/demo_orders.json (SC-1048 is the latest).
  const max = Math.max(1048, ...orders.map((o) => Number(o.id.replace('SC-', '')) || 0));
  return `SC-${max + 1}`;
}

interface StoreApi {
  state: DemoState;
  cartCount: number;
  setLocation: (city: string, zone: string) => void;
  addToCart: (mealId: string, qty?: number) => void;
  setCartQty: (mealId: string, qty: number) => void;
  clearCart: () => void;
  setCartMode: (mode: FulfilmentMode) => void;
  setCartWindow: (id: string) => void;
  placeCartOrder: () => StudentOrder | null;
  placeDropOrder: (mealId: string, qty: number, windowId: string) => StudentOrder | null;
  advanceOrder: (orderId: string) => void;
  advanceDemoOrder: (orderId: string) => void;
  startGroup: () => void;
  addParticipant: () => void;
  removeParticipant: (id: string) => void;
  setGroupQty: (participantId: string, mealId: string, qty: number) => void;
  addGroupItem: (participantId: string, mealId: string) => void;
  setGroupMode: (mode: FulfilmentMode) => void;
  setGroupWindow: (id: string) => void;
  placeGroupOrder: () => StudentOrder | null;
  endGroup: () => void;
  markTourSeen: () => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreApi | null>(null);

function setLineQty(lines: CartLine[], mealId: string, qty: number): CartLine[] {
  const safe = Math.max(0, Math.min(20, Math.floor(qty)));
  if (safe === 0) return lines.filter((l) => l.mealId !== mealId);
  if (lines.some((l) => l.mealId === mealId)) return lines.map((l) => (l.mealId === mealId ? { ...l, qty: safe } : l));
  return [...lines, { mealId, qty: safe }];
}

function allCodes(s: DemoState): string[] {
  return [...s.orders.map((o) => o.pickupCode ?? ''), s.group?.inviteCode ?? ''];
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(loadState);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable — demo still works in memory */
    }
  }, [state]);

  const update = useCallback((fn: (s: DemoState) => DemoState) => {
    const next = fn(stateRef.current);
    stateRef.current = next;
    setState(next);
  }, []);

  const api = useMemo<StoreApi>(() => {
    const createOrder = (s: DemoState, partial: Omit<StudentOrder, 'id' | 'createdAt' | 'city' | 'zone' | 'status'> & { zone?: string }): StudentOrder => ({
      id: nextOrderId(s.orders),
      createdAt: Date.now(),
      city: s.city,
      status: 'Confirmed',
      ...partial,
      zone: partial.zone ?? s.zone,
    });

    return {
      state,
      cartCount: state.cart.reduce((n, l) => n + l.qty, 0),
      setLocation: (city, zone) => update((s) => ({ ...s, city, zone })),
      addToCart: (mealId, qty = 1) =>
        update((s) => {
          const current = s.cart.find((l) => l.mealId === mealId)?.qty ?? 0;
          let cartMode = s.cartMode;
          const meal = getMeal(mealId);
          if (cartMode === 'campusDrop' && meal && !meal.campusDropEligible) cartMode = 'delivery';
          return { ...s, cartMode, cart: setLineQty(s.cart, mealId, current + qty) };
        }),
      setCartQty: (mealId, qty) => update((s) => ({ ...s, cart: setLineQty(s.cart, mealId, qty) })),
      clearCart: () => update((s) => ({ ...s, cart: [] })),
      setCartMode: (mode) => update((s) => ({ ...s, cartMode: mode })),
      setCartWindow: (id) => update((s) => ({ ...s, cartWindowId: id })),
      placeCartOrder: () => {
        const s = stateRef.current;
        if (s.cart.length === 0) return null;
        const mode = s.cartMode;
        if (mode === 'campusDrop' && s.cart.some((l) => !getMeal(l.mealId)?.campusDropEligible)) return null;
        const w = mode === 'campusDrop' ? getWindow(s.cartWindowId) : undefined;
        const order = createOrder(s, {
          mode,
          source: 'cart',
          lines: s.cart.map((l) => {
            const m = getMeal(l.mealId)!;
            return { mealId: l.mealId, name: m.name, price: m.price, qty: l.qty };
          }),
          price: priceLines(s.cart, mode),
          zone: w?.zone,
          windowId: w?.id,
          windowTime: w?.time ?? 'ASAP',
          pickupPoint: w?.pickupPoint,
          pickupCode: w ? uniqueCode('CD', 4, allCodes(s)) : undefined,
        });
        update((st) => ({ ...st, cart: [], orders: [order, ...st.orders] }));
        return order;
      },
      placeDropOrder: (mealId, qty, windowId) => {
        const s = stateRef.current;
        const m = getMeal(mealId);
        const w = getWindow(windowId);
        if (!m || !w || !m.campusDropEligible || qty < 1) return null;
        const lines = [{ mealId, qty }];
        const order = createOrder(s, {
          mode: 'campusDrop',
          source: 'campusDrop',
          lines: [{ mealId, name: m.name, price: m.price, qty }],
          price: priceLines(lines, 'campusDrop'),
          zone: w.zone,
          windowId: w.id,
          windowTime: w.time,
          pickupPoint: w.pickupPoint,
          pickupCode: uniqueCode('CD', 4, allCodes(s)),
        });
        update((st) => ({ ...st, orders: [order, ...st.orders] }));
        return order;
      },
      advanceOrder: (orderId) =>
        update((s) => ({
          ...s,
          orders: s.orders.map((o) => {
            if (o.id !== orderId) return o;
            const n = nextStatus(o.status);
            return n ? { ...o, status: n } : o;
          }),
        })),
      advanceDemoOrder: (orderId) =>
        update((s) => {
          const n = nextStatus(s.demoStatus[orderId]);
          return n ? { ...s, demoStatus: { ...s.demoStatus, [orderId]: n } } : s;
        }),
      startGroup: () =>
        update((s) => ({
          ...s,
          group: {
            inviteCode: uniqueCode('GRP', 5, allCodes(s)),
            mode: 'delivery',
            windowId: (PICKUP_WINDOWS.find((w) => w.zone === s.zone) ?? PICKUP_WINDOWS[0]).id,
            participants: [{ id: 'p-host', label: 'You (host)', isHost: true, lines: [] }],
            nextFriend: 1,
          },
        })),
      addParticipant: () =>
        update((s) => {
          if (!s.group || s.group.participants.length >= 8) return s;
          const n = s.group.nextFriend;
          return {
            ...s,
            group: {
              ...s.group,
              nextFriend: n + 1,
              participants: [...s.group.participants, { id: `p-${n}-${Date.now()}`, label: `Friend ${n}`, isHost: false, lines: [] }],
            },
          };
        }),
      removeParticipant: (id) =>
        update((s) =>
          s.group ? { ...s, group: { ...s.group, participants: s.group.participants.filter((p) => p.id !== id || p.isHost) } } : s,
        ),
      setGroupQty: (pid, mealId, qty) =>
        update((s) =>
          s.group
            ? {
                ...s,
                group: {
                  ...s.group,
                  participants: s.group.participants.map((p) => (p.id === pid ? { ...p, lines: setLineQty(p.lines, mealId, qty) } : p)),
                },
              }
            : s,
        ),
      addGroupItem: (pid, mealId) =>
        update((s) => {
          if (!s.group) return s;
          const meal = getMeal(mealId);
          let mode = s.group.mode;
          if (mode === 'campusDrop' && meal && !meal.campusDropEligible) mode = 'delivery';
          return {
            ...s,
            group: {
              ...s.group,
              mode,
              participants: s.group.participants.map((p) => {
                if (p.id !== pid) return p;
                const cur = p.lines.find((l) => l.mealId === mealId)?.qty ?? 0;
                return { ...p, lines: setLineQty(p.lines, mealId, cur + 1) };
              }),
            },
          };
        }),
      setGroupMode: (mode) => update((s) => (s.group ? { ...s, group: { ...s.group, mode } } : s)),
      setGroupWindow: (id) => update((s) => (s.group ? { ...s, group: { ...s.group, windowId: id } } : s)),
      placeGroupOrder: () => {
        const s = stateRef.current;
        const g = s.group;
        if (!g) return null;
        const split = splitGroup(g.participants, g.mode);
        if (split.price.total <= 0) return null;
        if (g.mode === 'campusDrop' && g.participants.some((p) => p.lines.some((l) => !getMeal(l.mealId)?.campusDropEligible))) return null;
        const w = g.mode === 'campusDrop' ? getWindow(g.windowId) : undefined;
        const order = createOrder(s, {
          mode: g.mode,
          source: 'group',
          groupCode: g.inviteCode,
          lines: g.participants.flatMap((p) =>
            p.lines.map((l) => {
              const m = getMeal(l.mealId)!;
              return { mealId: l.mealId, name: m.name, price: m.price, qty: l.qty, participant: p.label };
            }),
          ),
          price: split.price,
          zone: w?.zone,
          windowId: w?.id,
          windowTime: w?.time ?? 'ASAP',
          pickupPoint: w?.pickupPoint,
          pickupCode: w ? uniqueCode('CD', 4, allCodes(s)) : undefined,
        });
        update((st) => ({ ...st, group: null, orders: [order, ...st.orders] }));
        return order;
      },
      endGroup: () => update((s) => ({ ...s, group: null })),
      markTourSeen: () => update((s) => ({ ...s, tourSeen: true })),
      resetDemo: () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
        update(() => ({ ...initialState(), tourSeen: true }));
      },
    };
  }, [state, update]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreApi {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
