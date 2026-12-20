import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarClock, Check, KeyRound, MapPin, Package, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import { MEALS, PICKUP_WINDOWS, getMeal, getWindow } from '../lib/catalogue';
import { DemoNote, FoodImage, PriceBreakdown, QtyStepper, VegMark } from '../components/ui';
import { DEMO_FEES, ILLUSTRATIVE_DROP_OFFER, formatINR, priceLines } from '../lib/pricing';
import { statusLabel, useStore } from '../lib/store';
import { useUi } from '../lib/ui';

const STEPS = [
  { icon: UtensilsCrossed, title: 'Choose an eligible meal', body: 'Pick from partners that support scheduled pickup in the demo.' },
  { icon: CalendarClock, title: 'Pick a pickup window', body: 'Orders are pooled by partner, zone and time when feasible.' },
  { icon: KeyRound, title: 'Collect with your code', body: 'Get a ready alert, then show your pickup code at the point.' },
];

export default function CampusDrop() {
  const { state, placeDropOrder } = useStore();
  const { toast } = useUi();
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const eligible = useMemo(() => MEALS.filter((m) => m.campusDropEligible), []);
  const initialMeal = getMeal(sp.get('meal') ?? '')?.campusDropEligible ? (sp.get('meal') as string) : '';
  const [mealId, setMealId] = useState(initialMeal);
  const [qty, setQty] = useState(1);
  const zoneWindow = PICKUP_WINDOWS.find((w) => w.zone === state.zone) ?? PICKUP_WINDOWS[0];
  const [windowId, setWindowId] = useState('');

  useEffect(() => {
    if (initialMeal) document.getElementById('drop-window')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [initialMeal]);

  const meal = getMeal(mealId);
  const win = getWindow(windowId);
  const price = priceLines(meal ? [{ mealId: meal.id, qty }] : [], 'campusDrop');
  const active = state.orders.filter((o) => o.mode === 'campusDrop' && o.status !== 'Collected');

  const confirm = () => {
    if (!meal || !win) return;
    const order = placeDropOrder(meal.id, qty, win.id);
    if (!order) {
      toast('Could not create the demo order', 'warning');
      return;
    }
    toast(`Campus Drop confirmed · pickup code ${order.pickupCode}`);
    navigate(`/orders/${order.id}`);
  };

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-charcoal text-white shadow-lift">
        <div className="grid gap-6 p-6 md:grid-cols-[1.2fr_1fr] md:p-10">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-charcoal">
              <Package size={13} aria-hidden /> Campus Drop
            </span>
            <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight md:text-5xl">Scheduled pickup, built for campus life.</h1>
            <p className="mt-3 max-w-xl text-white/75">
              Order ahead for a set window. Where it works operationally, orders are pooled by partner, zone and time, prepared as a batch and brought to
              a campus pickup point.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs text-white/85">
              <ShieldCheck size={14} className="text-brand-500" aria-hidden />
              Illustrative demo offer: {formatINR(DEMO_FEES.campusDrop.amount)} pickup fee vs {formatINR(DEMO_FEES.delivery.amount)} delivery fee (
              {formatINR(ILLUSTRATIVE_DROP_OFFER)} lower) — not a validated or guaranteed saving.
            </p>
          </div>
          <ol className="grid gap-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex items-start gap-3 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500 text-charcoal">
                  <s.icon size={20} aria-hidden />
                </span>
                <span>
                  <span className="block text-xs font-bold text-brand-500">Step {i + 1}</span>
                  <span className="block font-bold">{s.title}</span>
                  <span className="block text-sm text-white/70">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <DemoNote>
        <strong>Demo experience — pickup windows and fulfilment are simulated.</strong> Pickup points are generic placeholders, not verified locations.
        No real order is sent and no payment is collected.
      </DemoNote>

      {active.length > 0 && (
        <section className="card flex flex-wrap items-center justify-between gap-3 border-brand-200 p-4">
          <div>
            <p className="text-sm font-bold">You have {active.length} active Campus Drop order{active.length > 1 ? 's' : ''}</p>
            <p className="text-sm text-muted">
              {active[0].id} · {active[0].pickupPoint} · {statusLabel(active[0].status, 'campusDrop')}
            </p>
          </div>
          <Link to={`/orders/${active[0].id}`} className="btn-secondary">
            Track order <ArrowRight size={16} aria-hidden />
          </Link>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          {/* Step 1 */}
          <section aria-labelledby="drop-meal-title">
            <StepHeader n={1} id="drop-meal-title" title="Choose a meal" done={Boolean(meal)} sub={`${eligible.length} Campus Drop–eligible demo meals`} />
            <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-labelledby="drop-meal-title">
              {eligible.map((m) => {
                const sel = m.id === mealId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    onClick={() => {
                      setMealId(m.id);
                      setQty(1);
                    }}
                    className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-3 text-left transition ${
                      sel ? 'border-brand-500 shadow-lift' : 'border-transparent shadow-card hover:border-brand-200'
                    }`}
                  >
                    <FoodImage src={m.image} alt="" className="h-16 w-16 shrink-0 rounded-xl" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <VegMark meal={m} />
                        <span className="truncate text-sm font-bold">{m.name}</span>
                      </span>
                      <span className="block truncate text-xs text-muted">{m.restaurantName}</span>
                      <span className="mt-0.5 block text-sm font-bold tabular-nums">{formatINR(m.price)}</span>
                    </span>
                    <span
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${sel ? 'border-brand-500 bg-brand-500 text-white' : 'border-line'}`}
                      aria-hidden
                    >
                      {sel && <Check size={14} />}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted">Wrap Station is delivery-only in this demo configuration.</p>
          </section>

          {/* Step 2 */}
          <section id="drop-window" aria-labelledby="drop-window-title" className="scroll-mt-28">
            <StepHeader n={2} id="drop-window-title" title="Pick a pickup window" done={Boolean(win)} sub="Simulated windows from the demo operations data" />
            <div className="mt-4 grid gap-3 md:grid-cols-3" role="radiogroup" aria-labelledby="drop-window-title">
              {PICKUP_WINDOWS.map((w) => {
                const sel = w.id === windowId;
                return (
                  <button
                    key={w.id}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    onClick={() => setWindowId(w.id)}
                    className={`relative rounded-2xl border-2 bg-white p-4 text-left transition ${
                      sel ? 'border-brand-500 shadow-lift' : 'border-transparent shadow-card hover:border-brand-200'
                    }`}
                  >
                    {w.id === zoneWindow.id && (
                      <span className="absolute right-3 top-3 rounded-md bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand-700">Your zone</span>
                    )}
                    <CalendarClock size={20} className="text-brand-600" aria-hidden />
                    <p className="mt-2 text-lg font-extrabold">{w.time}</p>
                    <p className="mt-1 flex items-start gap-1 text-sm font-semibold">
                      <MapPin size={14} className="mt-0.5 shrink-0 text-muted" aria-hidden />
                      {w.pickupPoint}
                    </p>
                    <p className="text-xs text-muted">{w.zone}</p>
                    <p className="mt-2 text-xs text-muted">{w.orders} demo orders in this pool</p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Step 3 summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start" aria-labelledby="drop-summary-title">
          <div className="card p-5">
            <StepHeader n={3} id="drop-summary-title" title="Confirm" done={false} />
            {meal ? (
              <div className="mt-4 flex items-center gap-3">
                <FoodImage src={meal.image} alt="" className="h-14 w-14 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{meal.name}</p>
                  <p className="text-xs text-muted">{meal.restaurantName}</p>
                </div>
                <QtyStepper qty={qty} size="sm" label={meal.name} onChange={(q) => setQty(Math.max(1, q))} />
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-cream p-3 text-sm text-muted">Select a meal to continue.</p>
            )}
            {win ? (
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-cream p-3 text-sm">
                <MapPin size={16} className="mt-0.5 shrink-0 text-brand-600" aria-hidden />
                <span>
                  <strong>{win.pickupPoint}</strong>
                  <span className="block text-xs text-muted">
                    {win.time} · {win.zone}
                  </span>
                </span>
              </p>
            ) : (
              <p className="mt-3 rounded-xl bg-cream p-3 text-sm text-muted">Select a pickup window.</p>
            )}
            {meal && (
              <div className="mt-4">
                <PriceBreakdown price={price} mode="campusDrop" />
              </div>
            )}
            <button type="button" className="btn-primary mt-4 w-full !py-3 text-base" disabled={!meal || !win} onClick={confirm}>
              {meal && win ? `Confirm demo order · ${formatINR(price.total)}` : 'Choose a meal and window'}
            </button>
            <p className="mt-2 text-center text-xs text-muted">Simulated — generates a demo pickup code. No payment.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StepHeader({ n, title, sub, done, id }: { n: number; title: string; sub?: string; done: boolean; id: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-black ${done ? 'bg-success text-white' : 'bg-charcoal text-white'}`}
        aria-hidden
      >
        {done ? <Check size={16} /> : n}
      </span>
      <div>
        <h2 id={id} className="text-lg font-extrabold">
          {title}
        </h2>
        {sub && <p className="text-xs text-muted">{sub}</p>}
      </div>
    </div>
  );
}
