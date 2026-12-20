import { useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, Clock, Leaf, MapPin, Package, Search, Sparkles, Star, Users, Wallet, X } from 'lucide-react';
import { MEALS, RESTAURANTS, imageUrl, CUISINES } from '../lib/catalogue';
import { filterMeals, type MealFilters, EMPTY_FILTERS } from '../lib/filters';
import { MealCard } from '../components/MealCard';
import { EmptyState, FoodImage } from '../components/ui';
import { useStore } from '../lib/store';
import { useUi } from '../lib/ui';
import { formatINR, ILLUSTRATIVE_DROP_OFFER, DEMO_FEES } from '../lib/pricing';

type ChipKey = 'all' | 'budget' | 'healthy' | 'veg' | 'drop' | string;

const CHIPS: { key: ChipKey; label: string; apply: Partial<MealFilters> }[] = [
  { key: 'all', label: 'All', apply: {} },
  { key: 'budget', label: 'Budget picks', apply: { price: 'budget' } },
  { key: 'healthy', label: 'Healthy', apply: { healthy: true } },
  { key: 'veg', label: 'Veg', apply: { veg: true } },
  { key: 'drop', label: 'Campus Drop', apply: { mode: 'campusDrop' } },
  ...CUISINES.map((c) => ({ key: `c:${c}`, label: c, apply: { cuisine: c } })),
];

export default function Home() {
  const { state } = useStore();
  const { openAi, setTourOpen } = useUi();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [chip, setChip] = useState<ChipKey>('all');

  const filtering = q.trim() !== '' || chip !== 'all';
  const results = useMemo(() => {
    const c = CHIPS.find((x) => x.key === chip)!;
    return filterMeals(MEALS, { ...EMPTY_FILTERS, ...c.apply, q });
  }, [q, chip]);

  const budget = MEALS.filter((m) => m.isBudget).sort((a, b) => a.price - b.price);
  const healthy = MEALS.filter((m) => m.isHealthy).sort((a, b) => b.rating - a.rating);
  const popular = MEALS.filter((m) => m.tags.includes('Popular') || m.rating >= 4.4).sort((a, b) => b.rating - a.rating);
  const partners = [...RESTAURANTS].sort((a, b) => Number(b.zone === state.zone) - Number(a.zone === state.zone) || b.rating - a.rating);

  return (
    <div className="space-y-10 md:space-y-14">
      {/* Hero */}
      <section className="grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-stretch">
        <div className="flex flex-col justify-center">
          <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-muted shadow-card">
            <MapPin size={13} className="text-brand-600" aria-hidden /> {state.zone} · {state.city}
          </p>
          <h1 className="mt-4 text-[34px] font-black leading-[1.05] tracking-tight md:text-5xl">
            Better food experiences
            <br className="hidden sm:block" /> for <span className="text-brand-600">every campus.</span>
          </h1>
          <p className="mt-3 max-w-lg text-base text-muted md:text-lg">
            Budget meals, healthier choices, easy group orders and scheduled campus pickup — with the total price shown upfront.
          </p>

          <form
            role="search"
            className="mt-6"
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById('home-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            <label htmlFor="home-search" className="sr-only">
              Search meals, cuisines or partners
            </label>
            <div className="relative">
              <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
              <input
                id="home-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search “paneer”, “dosa”, “bowls”…"
                className="w-full rounded-2xl border border-line bg-white py-4 pl-12 pr-12 text-base shadow-card placeholder:text-muted focus:border-brand-500 focus:outline-none"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:bg-cream"
                  aria-label="Clear search"
                >
                  <X size={18} aria-hidden />
                </button>
              )}
            </div>
          </form>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <QuickAction icon={<Package size={20} />} label="Campus Drop" sub="Scheduled pickup" onClick={() => navigate('/campus-drop')} accent />
            <QuickAction icon={<Users size={20} />} label="Group Order" sub="Split the bill" onClick={() => navigate('/group')} />
            <QuickAction icon={<Wallet size={20} />} label="Under ₹130" sub="Budget picks" onClick={() => navigate('/explore?price=budget')} />
            <QuickAction icon={<Bot size={20} />} label="Campus AI" sub="Ask for a meal" onClick={() => openAi()} />
          </div>
        </div>

        {/* Campus Drop hero card */}
        <div className="relative overflow-hidden rounded-3xl bg-charcoal text-white shadow-lift">
          <FoodImage src={imageUrl('hero-campus-drop')} alt="Packed food bags waiting on a pickup shelf" className="absolute inset-0 h-full w-full opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/80 to-charcoal/20" aria-hidden />
          <div className="relative flex h-full min-h-[380px] flex-col justify-end p-6 md:p-8">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-charcoal">
              <Sparkles size={13} aria-hidden /> Signature · Campus Drop
            </span>
            <h2 className="mt-3 text-2xl font-black leading-tight md:text-3xl">Order ahead. Collect at a campus pickup point.</h2>
            <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
              {['Choose an eligible meal', 'Pick a scheduled window', 'Collect with your code'].map((s, i) => (
                <li key={s} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 backdrop-blur">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-xs font-black text-charcoal">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link to="/campus-drop" className="btn-primary !bg-brand-500 !px-5 !py-3 !text-charcoal hover:!bg-brand-200">
                Try Campus Drop <ArrowRight size={16} aria-hidden />
              </Link>
              <p className="text-xs text-white/80">
                Illustrative demo offer: {formatINR(DEMO_FEES.campusDrop.amount)} pickup fee vs {formatINR(DEMO_FEES.delivery.amount)} delivery fee (
                {formatINR(ILLUSTRATIVE_DROP_OFFER)} lower). Not a validated saving.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Filterable results */}
      <section id="home-results" aria-labelledby="home-results-title" className="scroll-mt-28">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="home-results-title" className="section-title">
              {filtering ? 'Matching demo meals' : 'What are you craving?'}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {filtering ? `${results.length} result${results.length === 1 ? '' : 's'} from the demo catalogue` : 'Tap a category or search to filter meals.'}
            </p>
          </div>
          {filtering && (
            <button
              type="button"
              className="btn-ghost text-brand-700"
              onClick={() => {
                setQ('');
                setChip('all');
              }}
            >
              <X size={16} aria-hidden /> Clear filters
            </button>
          )}
        </div>
        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Meal categories">
          {CHIPS.map((c) => (
            <button key={c.key} type="button" className="chip" aria-pressed={chip === c.key} onClick={() => setChip(c.key)}>
              {c.label}
            </button>
          ))}
        </div>
        {filtering && (
          <div className="mt-5">
            {results.length === 0 ? (
              <EmptyState
                icon={<Search size={26} aria-hidden />}
                title="No demo meals match"
                body="Try another search term or category — or ask Campus AI for a suggestion."
                action={
                  <button type="button" className="btn-primary" onClick={() => openAi(q || 'Veg meal under ₹150')}>
                    <Bot size={16} aria-hidden /> Ask Campus AI
                  </button>
                }
              />
            ) : (
              <MealGrid>
                {results.map((m) => (
                  <MealCard key={m.id} meal={m} />
                ))}
              </MealGrid>
            )}
          </div>
        )}
      </section>

      {!filtering && (
        <>
          <Shelf
            title="Budget Picks"
            sub={`Meals at ${formatINR(130)} or less, or tagged “Budget pick”`}
            icon={<Wallet size={20} />}
            link="/explore?price=budget"
          >
            {budget.map((m) => (
              <MealCard key={m.id} meal={m} />
            ))}
          </Shelf>

          <Shelf title="Healthy Choices" sub="Tagged healthy or high-protein in the demo catalogue" icon={<Leaf size={20} />} link="/explore?healthy=1">
            {healthy.map((m) => (
              <MealCard key={m.id} meal={m} />
            ))}
          </Shelf>

          <Shelf title="Popular meals" sub="Popular tags and top demo ratings" icon={<Star size={20} />} link="/explore?sort=rating">
            {popular.map((m) => (
              <MealCard key={m.id} meal={m} />
            ))}
          </Shelf>

          <section aria-labelledby="partners-title">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 id="partners-title" className="section-title">
                  Nearby demo partners
                </h2>
                <p className="mt-1 text-sm text-muted">Fictional food partners · sorted with your zone first</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {partners.map((r) => {
                const first = MEALS.find((m) => m.restaurantId === r.id)!;
                const inZone = r.zone === state.zone;
                return (
                  <Link
                    key={r.id}
                    to={`/explore?q=${encodeURIComponent(r.name)}`}
                    className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift"
                  >
                    <div className="relative">
                      <FoodImage src={first.image} alt="" className="aspect-[16/9] w-full" />
                      {inZone && (
                        <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-2 py-1 text-[11px] font-bold text-brand-700">In your zone</span>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-bold group-hover:text-brand-700">{r.name}</h3>
                        <span className="inline-flex items-center gap-1 rounded-md bg-success px-1.5 py-0.5 text-xs font-bold text-white">
                          <Star size={11} className="fill-white" aria-hidden /> {r.rating}
                        </span>
                      </div>
                      <p className="text-sm text-muted">{r.cuisine}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} aria-hidden /> ~{r.eta_min} min
                        </span>
                        <span>{r.price_band}</span>
                        <span>{r.zone}</span>
                      </p>
                      <p className="mt-2 text-xs font-semibold">
                        {first.campusDropEligible ? (
                          <span className="text-brand-700">Delivery + Campus Drop</span>
                        ) : (
                          <span className="text-muted">Delivery only (demo)</span>
                        )}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-3" aria-label="Demo offers and shortcuts">
            <PromoCard
              tone="orange"
              title="Order together, split clearly"
              body="Start a group order, add friends and see everyone's share — fees split equally, items paid individually."
              cta="Start a group order"
              to="/group"
            />
            <PromoCard
              tone="dark"
              title="Not sure what to eat?"
              body="Campus AI suggests meals from the demo catalogue by budget, diet and pickup — and explains why."
              cta="Ask Campus AI"
              onClick={() => openAi()}
            />
            <PromoCard
              tone="cream"
              title="New here? Take the demo tour"
              body="A quick guided path through marketplace, Campus Drop, Group Order and the Partner view."
              cta="Start demo walkthrough"
              onClick={() => setTourOpen(true)}
            />
          </section>
        </>
      )}
    </div>
  );
}

function QuickAction({ icon, label, sub, onClick, accent }: { icon: ReactNode; label: string; sub: string; onClick: () => void; accent?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-lift ${
        accent ? 'border-brand-200 bg-brand-50' : 'border-line bg-white shadow-card'
      }`}
    >
      <span className={`grid h-9 w-9 place-items-center rounded-xl ${accent ? 'bg-brand-600 text-white' : 'bg-cream text-brand-700'}`} aria-hidden>
        {icon}
      </span>
      <span>
        <span className="block text-sm font-bold">{label}</span>
        <span className="block text-xs text-muted">{sub}</span>
      </span>
    </button>
  );
}

function MealGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>;
}

function Shelf({ title, sub, icon, link, children }: { title: string; sub: string; icon: ReactNode; link: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-card" aria-hidden>
            {icon}
          </span>
          <div>
            <h2 className="section-title">{title}</h2>
            <p className="text-sm text-muted">{sub}</p>
          </div>
        </div>
        <Link to={link} className="btn-ghost shrink-0 text-brand-700">
          See all <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 xl:grid-cols-4 [&>*]:w-[260px] [&>*]:shrink-0 [&>*]:snap-start md:[&>*]:w-auto">
        {children}
      </div>
    </section>
  );
}

function PromoCard({
  tone,
  title,
  body,
  cta,
  to,
  onClick,
}: {
  tone: 'orange' | 'dark' | 'cream';
  title: string;
  body: string;
  cta: string;
  to?: string;
  onClick?: () => void;
}) {
  const cls =
    tone === 'orange' ? 'bg-brand-500 text-charcoal' : tone === 'dark' ? 'bg-charcoal text-white' : 'border border-line bg-white text-charcoal';
  const btnCls =
    tone === 'dark' ? 'bg-white text-charcoal hover:bg-brand-50' : tone === 'orange' ? 'bg-charcoal text-white hover:bg-black' : 'bg-brand-600 text-white hover:bg-brand-700';
  const inner = (
    <>
      {cta} <ArrowRight size={16} aria-hidden />
    </>
  );
  return (
    <div className={`flex flex-col rounded-3xl p-6 shadow-card ${cls}`}>
      <h3 className="text-lg font-extrabold">{title}</h3>
      <p className={`mt-1.5 flex-1 text-sm ${tone === 'dark' ? 'text-white/75' : tone === 'orange' ? 'text-charcoal/80' : 'text-muted'}`}>{body}</p>
      {to ? (
        <Link to={to} className={`mt-5 inline-flex w-fit items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${btnCls}`}>
          {inner}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={`mt-5 inline-flex w-fit items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${btnCls}`}>
          {inner}
        </button>
      )}
    </div>
  );
}
