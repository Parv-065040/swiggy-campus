import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Copy, KeyRound, MapPin, Package, Truck, Users } from 'lucide-react';
import { useState } from 'react';
import { STUDENT_FLOW, nextStatus, statusLabel, useStore } from '../lib/store';
import { useUi } from '../lib/ui';
import { StatusTracker } from '../components/StatusTracker';
import { DemoNote, EmptyState, PriceBreakdown } from '../components/ui';
import { formatINR } from '../lib/pricing';

export default function OrderStatus() {
  const { id = '' } = useParams();
  const { state, advanceOrder } = useStore();
  const { toast } = useUi();
  const [copied, setCopied] = useState(false);

  const order = state.orders.find((o) => o.id === id);

  if (!order) {
    return (
      <EmptyState
        icon={<Package size={26} aria-hidden />}
        title="Demo order not found"
        body="This order may have been cleared when the demo was reset."
        action={
          <Link to="/profile" className="btn-primary">
            View demo orders
          </Link>
        }
      />
    );
  }

  const steps = STUDENT_FLOW.map((s) => statusLabel(s, order.mode));
  const rawIdx = STUDENT_FLOW.indexOf(order.status);
  const currentIdx = rawIdx >= 0 ? rawIdx : 0;
  const upcoming = nextStatus(order.status);

  const copyPickup = async () => {
    if (!order.pickupCode) return;
    try {
      await navigator.clipboard.writeText(order.pickupCode);
      setCopied(true);
      toast(`Copied demo pickup code ${order.pickupCode}`, 'info');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast(`Demo pickup code: ${order.pickupCode}`, 'info');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link to="/" className="btn-ghost -ml-2">
          <ArrowLeft size={16} aria-hidden /> Back to home
        </Link>
        <span className="demo-pill">Simulated order · {order.id}</span>
      </div>

      {/* Pickup code card (Campus Drop) */}
      {order.mode === 'campusDrop' && order.pickupCode && (
        <section className="overflow-hidden rounded-3xl bg-charcoal p-6 text-white shadow-lift md:p-8" aria-labelledby="pickup-code-title">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-500">
                <KeyRound size={14} aria-hidden /> Demo pickup code
              </p>
              <h1 id="pickup-code-title" className="mt-2 font-mono text-4xl font-black tracking-widest md:text-5xl">
                {order.pickupCode}
              </h1>
              <p className="mt-3 flex items-center gap-2 text-sm text-white/80">
                <MapPin size={16} className="shrink-0 text-brand-500" aria-hidden />
                <span>
                  <strong>{order.pickupPoint}</strong> · {order.windowTime} ({order.zone})
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={copyPickup}
              className="btn-secondary !border-white/20 !bg-white/10 !text-white hover:!bg-white/20"
            >
              {copied ? <CheckCircle2 size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
              {copied ? 'Copied' : 'Copy code'}
            </button>
          </div>
        </section>
      )}

      {/* Delivery header if not Campus Drop */}
      {order.mode === 'delivery' && (
        <section className="card p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
              <Truck size={24} aria-hidden />
            </span>
            <div>
              <h1 className="text-2xl font-black tracking-tight">Simulated delivery · {order.id}</h1>
              <p className="text-sm text-muted">
                {order.zone} · {order.city} · No real dispatch or rider tracking
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Status tracker */}
      <section className="card p-6" aria-labelledby="tracker-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="tracker-title" className="text-lg font-extrabold">
              Status: {statusLabel(order.status, order.mode)}
            </h2>
            <p className="text-xs text-muted">Demo progression — advance the state below to test the full flow.</p>
          </div>
          {upcoming ? (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                advanceOrder(order.id);
                toast(`Simulated status updated to “${statusLabel(upcoming, order.mode)}”`, 'info');
              }}
            >
              Simulate: {statusLabel(upcoming, order.mode)} <ArrowRight size={16} aria-hidden />
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-success">
              <CheckCircle2 size={15} aria-hidden /> Completed (simulated)
            </span>
          )}
        </div>

        <div className="mt-6">
          <StatusTracker steps={steps} current={currentIdx} />
        </div>
      </section>

      <DemoNote>
        <strong>Demo experience — pickup windows and fulfilment are simulated.</strong> Status updates happen locally in your browser; nothing is sent
        to a restaurant or delivery partner.
      </DemoNote>

      {/* Items & breakdown */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-base font-extrabold">
            {order.source === 'group' && <Users size={16} className="text-brand-600" aria-hidden />}
            Order items
            {order.groupCode && <span className="ml-auto font-mono text-xs text-muted">{order.groupCode}</span>}
          </h2>
          <ul className="mt-3 divide-y divide-line text-sm">
            {order.lines.map((l, idx) => (
              <li key={`${l.mealId}-${idx}`} className="flex items-center justify-between gap-3 py-2">
                <div>
                  <p className="font-semibold">
                    {l.name} × {l.qty}
                  </p>
                  {l.participant && <p className="text-xs text-muted">For {l.participant}</p>}
                </div>
                <span className="font-semibold tabular-nums">{formatINR(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5">
          <h2 className="mb-3 text-base font-extrabold">Illustrative bill</h2>
          <PriceBreakdown price={order.price} mode={order.mode} />
        </section>
      </div>
    </div>
  );
}
