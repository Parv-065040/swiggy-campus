import { useState, type ReactNode } from 'react';
import { AlertCircle, Info, Minus, Plus, UtensilsCrossed } from 'lucide-react';
import type { Meal, PriceSummary, FulfilmentMode } from '../types';
import { formatINR, fulfilmentFeeLabel, DEMO_FEES } from '../lib/pricing';

export function FoodImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`grid place-items-center bg-gradient-to-br from-brand-100 via-cream to-amber-100 text-brand-600 ${className}`}
      >
        <UtensilsCrossed size={32} aria-hidden />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}

export function VegMark({ meal }: { meal: Meal }) {
  const veg = meal.isVeg;
  return (
    <span
      className={`inline-grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border-[1.5px] ${veg ? 'border-success' : 'border-red-700'}`}
      title={meal.diet}
      aria-label={meal.diet}
      role="img"
    >
      <span className={`h-2 w-2 rounded-full ${veg ? 'bg-success' : 'bg-red-700'}`} />
    </span>
  );
}

export function MealTags({ meal, max = 3 }: { meal: Meal; max?: number }) {
  const tags: { label: string; cls: string }[] = [];
  if (meal.campusDropEligible) tags.push({ label: 'Campus Drop', cls: 'bg-brand-50 text-brand-700' });
  if (meal.isHighProtein) tags.push({ label: 'High protein', cls: 'bg-sky-50 text-sky-800' });
  else if (meal.isHealthy) tags.push({ label: 'Healthy', cls: 'bg-emerald-50 text-emerald-800' });
  if (meal.isBudget) tags.push({ label: 'Budget', cls: 'bg-amber-50 text-amber-800' });
  if (meal.diet === 'Vegan') tags.push({ label: 'Vegan', cls: 'bg-emerald-50 text-emerald-800' });
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.slice(0, max).map((t) => (
        <span key={t.label} className={`tag ${t.cls}`}>
          {t.label}
        </span>
      ))}
    </div>
  );
}

export function QtyStepper({
  qty,
  onChange,
  label,
  size = 'md',
}: {
  qty: number;
  onChange: (q: number) => void;
  label: string;
  size?: 'sm' | 'md';
}) {
  const pad = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  return (
    <div className="inline-flex items-center rounded-xl border border-line bg-white" role="group" aria-label={`Quantity for ${label}`}>
      <button
        type="button"
        className={`${pad} grid place-items-center rounded-l-xl text-brand-700 hover:bg-brand-50`}
        onClick={() => onChange(qty - 1)}
        aria-label={qty <= 1 ? `Remove ${label}` : `Decrease ${label}`}
      >
        <Minus size={16} aria-hidden />
      </button>
      <span className="min-w-8 text-center text-sm font-bold tabular-nums" aria-live="polite">
        {qty}
      </span>
      <button
        type="button"
        className={`${pad} grid place-items-center rounded-r-xl text-brand-700 hover:bg-brand-50 disabled:opacity-40`}
        onClick={() => onChange(qty + 1)}
        disabled={qty >= 20}
        aria-label={`Increase ${label}`}
      >
        <Plus size={16} aria-hidden />
      </button>
    </div>
  );
}

export function PriceBreakdown({ price, mode, compact = false }: { price: PriceSummary; mode: FulfilmentMode; compact?: boolean }) {
  const row = (label: ReactNode, value: number) => (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold tabular-nums">{formatINR(value)}</dd>
    </div>
  );
  return (
    <div>
      <dl className={`space-y-1.5 text-sm ${compact ? '' : ''}`}>
        {row('Item subtotal', price.subtotal)}
        {row(fulfilmentFeeLabel(mode), price.fulfilmentFee)}
        {row('Platform fee', price.platformFee)}
        {row(`Taxes (${Math.round(DEMO_FEES.taxRate * 100)}% illustrative)`, price.taxes)}
        <div className="flex items-center justify-between border-t border-dashed border-line pt-2 text-base">
          <dt className="font-bold">Total</dt>
          <dd className="font-extrabold tabular-nums">{formatINR(price.total)}</dd>
        </div>
      </dl>
      <p className="mt-2 flex items-start gap-1.5 text-xs text-muted">
        <Info size={13} className="mt-0.5 shrink-0" aria-hidden />
        All fees are illustrative demo values, shown before confirmation. No payment is collected.
      </p>
    </div>
  );
}

export function DemoNote({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900 ${className}`}>
      <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-700" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">{icon}</div>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SegmentedMode({
  value,
  onChange,
  dropDisabled,
  name,
}: {
  value: FulfilmentMode;
  onChange: (m: FulfilmentMode) => void;
  dropDisabled?: string | false;
  name: string;
}) {
  const opts: { v: FulfilmentMode; label: string; sub: string }[] = [
    { v: 'delivery', label: 'Delivery', sub: `${formatINR(DEMO_FEES.delivery.amount)} demo fee` },
    { v: 'campusDrop', label: 'Campus Drop pickup', sub: `${formatINR(DEMO_FEES.campusDrop.amount)} demo fee` },
  ];
  return (
    <fieldset>
      <legend className="sr-only">Fulfilment mode</legend>
      <div className="grid grid-cols-2 gap-2">
        {opts.map((o) => {
          const disabled = o.v === 'campusDrop' && Boolean(dropDisabled);
          const checked = value === o.v;
          return (
            <label
              key={o.v}
              className={`relative flex cursor-pointer flex-col rounded-xl border-2 px-3 py-2.5 text-sm transition focus-within:outline focus-within:outline-3 focus-within:outline-brand-500 ${
                checked ? 'border-brand-500 bg-brand-50' : 'border-line bg-white hover:border-brand-200'
              } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              <input
                type="radio"
                name={name}
                value={o.v}
                checked={checked}
                disabled={disabled}
                onChange={() => onChange(o.v)}
                className="sr-only"
              />
              <span className="font-bold">{o.label}</span>
              <span className="text-xs text-muted">{o.sub}</span>
            </label>
          );
        })}
      </div>
      {dropDisabled && <p className="mt-2 text-xs font-medium text-warn">{dropDisabled}</p>}
    </fieldset>
  );
}
