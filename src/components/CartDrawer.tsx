import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, ShoppingBag, Trash2 } from 'lucide-react';
import { Drawer } from './Drawer';
import { EmptyState, FoodImage, PriceBreakdown, QtyStepper, SegmentedMode, DemoNote } from './ui';
import { useStore } from '../lib/store';
import { useUi } from '../lib/ui';
import { PICKUP_WINDOWS, getMeal, getWindow } from '../lib/catalogue';
import { formatINR, priceLines } from '../lib/pricing';

export function CartDrawer() {
  const { state, cartCount, setCartQty, clearCart, setCartMode, setCartWindow, placeCartOrder } = useStore();
  const { cartOpen, setCartOpen, toast } = useUi();
  const navigate = useNavigate();
  const [step, setStep] = useState<'cart' | 'review'>('cart');

  useEffect(() => {
    if (!cartOpen) setStep('cart');
  }, [cartOpen]);
  useEffect(() => {
    if (state.cart.length === 0) setStep('cart');
  }, [state.cart.length]);

  const ineligible = state.cart.map((l) => getMeal(l.mealId)).filter((m) => m && !m.campusDropEligible);
  const dropDisabled =
    ineligible.length > 0 ? `Campus Drop unavailable: ${ineligible.map((m) => m!.restaurantName).join(', ')} is delivery-only in this demo.` : false;
  const mode = dropDisabled ? 'delivery' : state.cartMode;
  const price = priceLines(state.cart, mode);
  const win = getWindow(state.cartWindowId);

  const confirm = () => {
    if (mode !== state.cartMode) setCartMode(mode);
    const order = placeCartOrder();
    if (!order) {
      toast('Could not place the demo order — please check your cart', 'warning');
      return;
    }
    setCartOpen(false);
    toast(`Demo order ${order.id} confirmed — no payment collected`);
    navigate(`/orders/${order.id}`);
  };

  const footer =
    state.cart.length === 0 ? null : step === 'cart' ? (
      <button type="button" className="btn-primary w-full !py-3 text-base" onClick={() => setStep('review')}>
        Review order · {formatINR(price.total)}
      </button>
    ) : (
      <div className="space-y-2">
        <button type="button" className="btn-primary w-full !py-3 text-base" onClick={confirm}>
          Confirm simulated order · {formatINR(price.total)}
        </button>
        <p className="text-center text-xs text-muted">Simulated checkout — no payment details requested or collected.</p>
      </div>
    );

  return (
    <Drawer
      open={cartOpen}
      onClose={() => setCartOpen(false)}
      title={step === 'cart' ? 'Your cart' : 'Review & confirm'}
      subtitle={step === 'cart' ? `${cartCount} item${cartCount === 1 ? '' : 's'} · demo catalogue` : 'Check the total before confirming'}
      footer={footer}
    >
      {state.cart.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag size={26} aria-hidden />}
          title="Your cart is empty"
          body="Browse budget picks, healthy bowls and Campus Drop meals to get started."
          action={
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setCartOpen(false);
                navigate('/explore');
              }}
            >
              Explore meals
            </button>
          }
        />
      ) : step === 'cart' ? (
        <div className="space-y-4">
          <ul className="card divide-y divide-line">
            {state.cart.map((l) => {
              const m = getMeal(l.mealId);
              if (!m) return null;
              return (
                <li key={l.mealId} className="flex items-center gap-3 p-3">
                  <FoodImage src={m.image} alt="" className="h-14 w-14 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{m.name}</p>
                    <p className="truncate text-xs text-muted">{m.restaurantName}</p>
                    <p className="mt-0.5 text-sm font-semibold tabular-nums">{formatINR(m.price * l.qty)}</p>
                  </div>
                  <QtyStepper qty={l.qty} size="sm" label={m.name} onChange={(q) => setCartQty(m.id, q)} />
                </li>
              );
            })}
          </ul>
          <div className="flex justify-end">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline"
              onClick={() => {
                clearCart();
                toast('Cart cleared', 'info');
              }}
            >
              <Trash2 size={14} aria-hidden /> Clear cart
            </button>
          </div>

          <section className="card p-4">
            <h3 className="mb-3 text-sm font-bold">How would you like it?</h3>
            <SegmentedMode name="cart-mode" value={mode} onChange={setCartMode} dropDisabled={dropDisabled} />
            {mode === 'campusDrop' && (
              <div className="mt-3">
                <label htmlFor="cart-window" className="text-xs font-bold uppercase tracking-wide text-muted">
                  Pickup window (demo)
                </label>
                <select
                  id="cart-window"
                  value={state.cartWindowId}
                  onChange={(e) => setCartWindow(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium"
                >
                  {PICKUP_WINDOWS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.time} · {w.pickupPoint}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </section>

          <section className="card p-4">
            <PriceBreakdown price={price} mode={mode} />
          </section>
        </div>
      ) : (
        <div className="space-y-4">
          <button type="button" className="btn-ghost -ml-2" onClick={() => setStep('cart')}>
            <ArrowLeft size={16} aria-hidden /> Edit cart
          </button>
          <section className="card p-4">
            <h3 className="text-sm font-bold">Fulfilment</h3>
            {mode === 'campusDrop' && win ? (
              <p className="mt-1 flex items-start gap-2 text-sm">
                <MapPin size={16} className="mt-0.5 shrink-0 text-brand-600" aria-hidden />
                <span>
                  <strong>Campus Drop</strong> · {win.time} at <strong>{win.pickupPoint}</strong>
                  <span className="block text-xs text-muted">{win.zone} · simulated pickup window</span>
                </span>
              </p>
            ) : (
              <p className="mt-1 text-sm">
                <strong>Delivery</strong> to {state.zone} (campus gate area) · {state.city}
                <span className="block text-xs text-muted">Simulated — no real dispatch or rider tracking</span>
              </p>
            )}
          </section>
          <section className="card p-4">
            <h3 className="mb-2 text-sm font-bold">Items</h3>
            <ul className="space-y-1 text-sm">
              {state.cart.map((l) => {
                const m = getMeal(l.mealId)!;
                return (
                  <li key={l.mealId} className="flex justify-between gap-3">
                    <span>
                      {m.name} × {l.qty}
                    </span>
                    <span className="tabular-nums">{formatINR(m.price * l.qty)}</span>
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="card p-4">
            <PriceBreakdown price={price} mode={mode} />
          </section>
          <DemoNote>Demo checkout — confirming creates a local demo order only. Nothing is charged or sent to a restaurant.</DemoNote>
        </div>
      )}
    </Drawer>
  );
}
