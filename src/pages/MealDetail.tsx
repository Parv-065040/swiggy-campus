import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Package, ShoppingBag, Star, Truck, Users } from 'lucide-react';
import { MEALS, PICKUP_WINDOWS, getMeal } from '../lib/catalogue';
import { FoodImage, MealTags, QtyStepper, VegMark, EmptyState, DemoNote } from '../components/ui';
import { MealCard } from '../components/MealCard';
import { formatINR, DEMO_FEES } from '../lib/pricing';
import { useStore } from '../lib/store';
import { useUi } from '../lib/ui';

export default function MealDetail() {
  const { id = '' } = useParams();
  const meal = getMeal(id);
  const navigate = useNavigate();
  const { state, addToCart } = useStore();
  const { toast, setCartOpen } = useUi();
  const [qty, setQty] = useState(1);

  if (!meal) {
    return (
      <EmptyState
        icon={<ShoppingBag size={26} aria-hidden />}
        title="Meal not found"
        body="This item isn't in the demo catalogue."
        action={
          <Link to="/explore" className="btn-primary">
            Back to Explore
          </Link>
        }
      />
    );
  }

  const inCart = state.cart.find((l) => l.mealId === meal.id)?.qty ?? 0;
  const more = MEALS.filter((m) => m.id !== meal.id && (m.restaurantId === meal.restaurantId || m.cuisine === meal.cuisine)).concat(
    MEALS.filter((m) => m.id !== meal.id && m.restaurantId !== meal.restaurantId && m.isHealthy === meal.isHealthy),
  );
  const similar = Array.from(new Map(more.map((m) => [m.id, m])).values()).slice(0, 4);
  const allTags = Array.from(new Set([meal.diet, ...meal.tags, ...meal.restaurantTags]));

  return (
    <div>
      <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/explore'))} className="btn-ghost -ml-2 mb-3">
        <ArrowLeft size={16} aria-hidden /> Back
      </button>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
        <div className="overflow-hidden rounded-3xl shadow-lift">
          <FoodImage src={meal.image} alt={`${meal.name} — illustrative food photo`} className="aspect-[4/3] w-full" />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <VegMark meal={meal} />
            <span className="text-sm font-semibold text-muted">{meal.diet}</span>
          </div>
          <h1 className="mt-2 text-3xl font-black tracking-tight md:text-4xl">{meal.name}</h1>
          <p className="mt-1 text-muted">
            by{' '}
            <Link to={`/explore?q=${encodeURIComponent(meal.restaurantName)}`} className="font-semibold text-charcoal underline-offset-2 hover:text-brand-700 hover:underline">
              {meal.restaurantName}
            </Link>{' '}
            · {meal.cuisine}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1 font-semibold">
              <Star size={15} className="fill-success text-success" aria-hidden /> {meal.rating} demo rating
            </span>
            <span className="inline-flex items-center gap-1 text-muted">
              <Clock size={15} aria-hidden /> ~{meal.etaMin} min est.
            </span>
            <span className="inline-flex items-center gap-1 text-muted">
              <MapPin size={15} aria-hidden /> {meal.zone}
            </span>
          </div>

          <p className="mt-5 text-lg leading-relaxed">{meal.description}</p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {allTags.map((t) => (
              <span key={t} className="tag border border-line bg-white text-charcoal">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-2">
            <MealTags meal={meal} max={4} />
          </div>

          <div className="card mt-6 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-3xl font-black tabular-nums">{formatINR(meal.price)}</p>
                <p className="text-xs text-muted">Item price · fees shown in cart before confirming</p>
              </div>
              <QtyStepper qty={qty} label={meal.name} onChange={(q) => setQty(Math.max(1, q))} />
            </div>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                className="btn-primary flex-1 !py-3 text-base"
                onClick={() => {
                  addToCart(meal.id, qty);
                  toast(`${qty} × ${meal.name} added to cart`);
                  setQty(1);
                }}
              >
                <ShoppingBag size={18} aria-hidden /> Add to cart · {formatINR(meal.price * qty)}
              </button>
              {inCart > 0 && (
                <button type="button" className="btn-secondary !py-3" onClick={() => setCartOpen(true)}>
                  View cart ({inCart} in cart)
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="flex items-center gap-2 text-sm font-bold">
                <Truck size={16} className="text-brand-600" aria-hidden /> Delivery
              </p>
              <p className="mt-1 text-xs text-muted">
                {formatINR(DEMO_FEES.delivery.amount)} illustrative demo fee · ~{meal.etaMin} min est.
              </p>
            </div>
            <div className={`rounded-2xl border p-4 ${meal.campusDropEligible ? 'border-brand-200 bg-brand-50' : 'border-line bg-white'}`}>
              <p className="flex items-center gap-2 text-sm font-bold">
                <Package size={16} className="text-brand-600" aria-hidden /> Campus Drop
              </p>
              {meal.campusDropEligible ? (
                <>
                  <p className="mt-1 text-xs text-muted">
                    {formatINR(DEMO_FEES.campusDrop.amount)} demo pickup fee · windows from {PICKUP_WINDOWS[0].time}
                  </p>
                  <Link to={`/campus-drop?meal=${meal.id}`} className="mt-2 inline-flex text-xs font-bold text-brand-700 hover:underline">
                    Schedule a pickup →
                  </Link>
                </>
              ) : (
                <p className="mt-1 text-xs text-muted">Not available for this partner in the demo (delivery only).</p>
              )}
            </div>
          </div>
          <Link to="/group" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
            <Users size={15} aria-hidden /> Ordering with friends? Start a group order
          </Link>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-12" aria-labelledby="similar-title">
          <h2 id="similar-title" className="section-title mb-4">
            You might also like
          </h2>
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
            {similar.map((m) => (
              <MealCard key={m.id} meal={m} />
            ))}
          </div>
        </section>
      )}

      <DemoNote className="mt-8">Food photo is an illustrative image. Item, price, rating and times are fictional demo data.</DemoNote>
    </div>
  );
}
