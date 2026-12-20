import { Link } from 'react-router-dom';
import { Clock, Plus, Star } from 'lucide-react';
import type { Meal } from '../types';
import { FoodImage, MealTags, QtyStepper, VegMark } from './ui';
import { formatINR } from '../lib/pricing';
import { useStore } from '../lib/store';
import { useUi } from '../lib/ui';

export function MealCard({ meal, highlight }: { meal: Meal; highlight?: string }) {
  const { state, addToCart, setCartQty } = useStore();
  const { toast } = useUi();
  const qty = state.cart.find((l) => l.mealId === meal.id)?.qty ?? 0;

  return (
    <article className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift">
      <Link to={`/meal/${meal.id}`} className="relative block rounded-none focus-visible:rounded-2xl" aria-label={`${meal.name} from ${meal.restaurantName}, ${formatINR(meal.price)}. View details`}>
        <FoodImage src={meal.image} alt="" className="aspect-[4/3] w-full transition duration-300 group-hover:scale-[1.03]" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-xs font-bold text-charcoal shadow-sm">
          <Star size={12} className="fill-success text-success" aria-hidden />
          {meal.rating}
        </span>
        {highlight && (
          <span className="absolute right-3 top-3 rounded-lg bg-charcoal/90 px-2 py-1 text-[11px] font-bold text-white">{highlight}</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-2">
          <VegMark meal={meal} />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15px] font-bold leading-snug">
              <Link to={`/meal/${meal.id}`} className="hover:text-brand-700" tabIndex={-1}>
                {meal.name}
              </Link>
            </h3>
            <p className="truncate text-xs text-muted">
              {meal.restaurantName} · {meal.cuisine}
            </p>
          </div>
        </div>
        <div className="mt-2.5">
          <MealTags meal={meal} />
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="text-lg font-extrabold leading-none tabular-nums">{formatINR(meal.price)}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted">
              <Clock size={12} aria-hidden /> ~{meal.etaMin} min (demo)
            </p>
          </div>
          {qty > 0 ? (
            <QtyStepper qty={qty} label={meal.name} size="sm" onChange={(q) => setCartQty(meal.id, q)} />
          ) : (
            <button
              type="button"
              className="btn-secondary !px-3 !py-2 text-brand-700"
              onClick={() => {
                addToCart(meal.id);
                toast(`${meal.name} added to cart`);
              }}
              aria-label={`Add ${meal.name} to cart`}
            >
              <Plus size={16} aria-hidden /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
