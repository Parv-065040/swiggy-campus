import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ChefHat,
  Clock,
  MapPin,
  Package,
  RotateCcw,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { Wordmark } from '../components/Wordmark';
import { DemoNote } from '../components/ui';
import {
  DEMO_PARTNER_ORDERS,
  DEMO_SUMMARY,
  ORDERS_NOTICE,
  PICKUP_WINDOWS,
  ZONES,
  cuisineOfItemName,
} from '../lib/catalogue';
import { ORDER_FLOW, nextStatus, useStore } from '../lib/store';
import { useUi } from '../lib/ui';
import { formatINR } from '../lib/pricing';

interface UnifiedOrder {
  id: string;
  customer: string;
  items: string;
  fulfilment: string;
  window: string;
  zone: string;
  status: string;
  amount: number;
  isLocal: boolean;
  cuisine: string;
}

const STATUS_BADGE: Record<string, string> = {
  Pooling: 'bg-purple-50 text-purple-800 border-purple-200',
  Confirmed: 'bg-sky-50 text-sky-800 border-sky-200',
  Preparing: 'bg-amber-50 text-amber-900 border-amber-200',
  'Ready for pickup': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Collected: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

export default function Partner() {
  const { state, advanceDemoOrder, advanceOrder, resetDemo } = useStore();
  const { toast } = useUi();
  const [zoneFilter, setZoneFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const allOrders: UnifiedOrder[] = useMemo(() => {
    const local: UnifiedOrder[] = state.orders.map((o) => ({
      id: o.id,
      customer: o.source === 'group' ? 'Group order (local demo)' : 'You (local demo)',
      items: o.lines.map((l) => (l.qty > 1 ? `${l.name} ×${l.qty}` : l.name)).join(', '),
      fulfilment: o.mode === 'campusDrop' ? 'Campus Drop' : 'Delivery',
      window: o.windowTime ?? 'ASAP',
      zone: o.zone,
      status: o.status,
      amount: o.price.total,
      isLocal: true,
      cuisine: cuisineOfItemName(o.lines[0]?.name ?? '') ?? 'Mixed',
    }));

    const seed: UnifiedOrder[] = DEMO_PARTNER_ORDERS.map((o) => ({
      ...o,
      status: state.demoStatus[o.id] ?? o.status,
      isLocal: false,
      cuisine: cuisineOfItemName(o.items) ?? 'Other',
    }));

    return [...local, ...seed];
  }, [state.orders, state.demoStatus]);

  const filteredOrders = useMemo(
    () =>
      allOrders.filter((o) => {
        if (zoneFilter !== 'all' && o.zone !== zoneFilter) return false;
        if (statusFilter !== 'all' && o.status !== statusFilter) return false;
        return true;
      }),
    [allOrders, zoneFilter, statusFilter],
  );

  // KPIs start from data/demo_orders.json summary and reflect local orders/status changes.
  const kpis = useMemo(() => {
    const localCount = state.orders.length;
    const localScheduled = state.orders.filter((o) => o.mode === 'campusDrop').length;
    const seedReadyDelta =
      DEMO_PARTNER_ORDERS.filter((o) => (state.demoStatus[o.id] ?? o.status) === 'Ready for pickup').length -
      DEMO_PARTNER_ORDERS.filter((o) => o.status === 'Ready for pickup').length;
    const localReady = state.orders.filter((o) => o.status === 'Ready for pickup').length;
    return {
      ordersToday: DEMO_SUMMARY.orders_today + localCount,
      scheduled: DEMO_SUMMARY.scheduled_orders + localScheduled,
      ready: Math.max(0, DEMO_SUMMARY.ready_for_pickup + seedReadyDelta + localReady),
      partners: DEMO_SUMMARY.food_partners,
    };
  }, [state.orders, state.demoStatus]);

  const demandPools = useMemo(
    () =>
      PICKUP_WINDOWS.map((w) => {
        const added = state.orders.filter((o) => o.windowId === w.id).length;
        return { ...w, totalOrders: w.orders + added };
      }),
    [state.orders],
  );

  const prepQueue = useMemo(
    () => allOrders.filter((o) => o.status === 'Pooling' || o.status === 'Confirmed' || o.status === 'Preparing'),
    [allOrders],
  );

  const statusCounts = useMemo(
    () =>
      ORDER_FLOW.map((s) => ({
        label: s,
        count: allOrders.filter((o) => o.status === s).length,
      })),
    [allOrders],
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of allOrders) {
      map.set(o.cuisine, (map.get(o.cuisine) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);
  }, [allOrders]);

  const handleAdvance = (o: UnifiedOrder) => {
    const next = nextStatus(o.status);
    if (!next) return;
    if (o.isLocal) advanceOrder(o.id);
    else advanceDemoOrder(o.id);
    toast(`${o.id} moved to “${next}” (demo)`, 'info');
  };

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 md:h-[72px] md:px-6">
          <div className="flex items-center gap-3">
            <Wordmark to="/partner" />
            <span className="hidden rounded-full bg-charcoal px-2.5 py-1 text-xs font-bold text-white sm:inline-flex">Partner Dashboard</span>
            <span className="demo-pill">Demo data</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn-ghost text-red-700"
              onClick={() => {
                resetDemo();
                toast('Demo data reset to initial state', 'info');
              }}
            >
              <RotateCcw size={16} aria-hidden />
              <span className="hidden sm:inline">Reset demo</span>
            </button>
            <Link to="/" className="btn-secondary">
              <ArrowLeft size={16} aria-hidden /> Student view
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] space-y-8 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-black tracking-tight">Campus Partner Operations</h1>
            <p className="mt-1 text-sm text-muted">
              Pooled pickup demand, preparation queue and order status across generic campus zones.
            </p>
          </div>
          <span className="demo-pill">All metrics & records: Demo data</span>
        </div>

        <DemoNote>
          <strong>Demo data:</strong> {ORDERS_NOTICE} Generic campus-zone labels only — no real college names, restaurants or live dispatch.
        </DemoNote>

        {/* KPI Cards */}
        <section aria-label="Demo KPIs" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard icon={<ShoppingBag size={20} />} label="Demo orders today" value={kpis.ordersToday} sub="Demo data" />
          <KpiCard icon={<CalendarClock size={20} />} label="Scheduled orders" value={kpis.scheduled} sub="Campus Drop pools (demo)" accent />
          <KpiCard icon={<Package size={20} />} label="Ready for pickup" value={kpis.ready} sub="Awaiting student code (demo)" />
          <KpiCard icon={<Store size={20} />} label="Participating partners" value={kpis.partners} sub="Fictional demo partners" />
        </section>

        {/* Demand pools + Preparation queue */}
        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <section className="card p-5" aria-labelledby="pools-title">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 id="pools-title" className="text-lg font-extrabold">
                  Demand pools by window & zone
                </h2>
                <p className="text-xs text-muted">Demo data · grouped by scheduled pickup slot</p>
              </div>
              <span className="demo-pill">Demo data</span>
            </div>

            <div className="mt-4 space-y-3">
              {demandPools.map((w) => {
                const maxOrders = Math.max(15, ...demandPools.map((x) => x.totalOrders));
                const pct = Math.min(100, Math.round((w.totalOrders / maxOrders) * 100));
                return (
                  <div key={w.id} className="rounded-2xl border border-line bg-cream/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="flex items-center gap-1.5 text-sm font-extrabold">
                          <Clock size={15} className="text-brand-600" aria-hidden /> {w.time}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                          <MapPin size={13} aria-hidden /> {w.zone} · {w.pickupPoint}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black tabular-nums">{w.totalOrders} orders</span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${STATUS_BADGE[w.status] ?? 'bg-white border-line'}`}>
                          {w.status}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white" aria-hidden>
                      <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card p-5" aria-labelledby="prep-title">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 id="prep-title" className="flex items-center gap-2 text-lg font-extrabold">
                  <ChefHat size={19} className="text-brand-600" aria-hidden /> Preparation queue ({prepQueue.length})
                </h2>
                <p className="text-xs text-muted">Demo data · click to advance status locally</p>
              </div>
              <span className="demo-pill">Demo data</span>
            </div>

            {prepQueue.length === 0 ? (
              <p className="mt-4 rounded-xl bg-cream p-4 text-sm text-muted">
                All demo orders have moved past preparation. Click <strong>Reset demo</strong> to restore the sample queue.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {prepQueue.map((o) => {
                  const next = nextStatus(o.status);
                  return (
                    <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-3.5">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold">
                          {o.id} · <span className="text-brand-700">{o.items}</span>
                        </p>
                        <p className="text-xs text-muted">
                          {o.fulfilment} · {o.window} · {o.zone}
                        </p>
                      </div>
                      {next && (
                        <button type="button" className="btn-secondary !px-3 !py-1.5 text-xs" onClick={() => handleAdvance(o)}>
                          Mark {next} <ArrowRight size={13} aria-hidden />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Orders table */}
        <section className="card overflow-hidden" aria-labelledby="orders-table-title">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
            <div>
              <h2 id="orders-table-title" className="text-lg font-extrabold">
                Incoming orders ({filteredOrders.length})
              </h2>
              <p className="text-xs text-muted">Demo data from demo_orders.json + any orders you placed in Student view</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter orders by zone"
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="all">All zones</option>
                {ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter orders by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="all">All statuses</option>
                {ORDER_FLOW.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <span className="demo-pill">Demo data</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-sm">
              <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-3 font-bold">Order</th>
                  <th className="px-4 py-3 font-bold">Student</th>
                  <th className="px-4 py-3 font-bold">Items</th>
                  <th className="px-4 py-3 font-bold">Fulfilment</th>
                  <th className="px-4 py-3 font-bold">Zone & Window</th>
                  <th className="px-4 py-3 font-bold">Amount</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-5 py-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-muted">
                      No demo orders match the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((o) => {
                    const next = nextStatus(o.status);
                    return (
                      <tr key={o.id} className="hover:bg-cream/40">
                        <td className="px-5 py-3.5 font-mono text-xs font-bold">{o.id}</td>
                        <td className="px-4 py-3.5">{o.customer}</td>
                        <td className="px-4 py-3.5 font-semibold">{o.items}</td>
                        <td className="px-4 py-3.5">
                          <span className={`tag ${o.fulfilment === 'Campus Drop' ? 'bg-brand-50 text-brand-700' : 'bg-zinc-100 text-charcoal'}`}>
                            {o.fulfilment}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <span className="block font-semibold text-charcoal">{o.zone}</span>
                          <span className="text-muted">{o.window}</span>
                        </td>
                        <td className="px-4 py-3.5 font-bold tabular-nums">{formatINR(o.amount)}</td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${STATUS_BADGE[o.status] ?? 'border-line bg-white'}`}>
                            {o.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {next ? (
                            <button type="button" className="btn-secondary !px-3 !py-1.5 text-xs" onClick={() => handleAdvance(o)}>
                              Advance → {next}
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
                              <CheckCircle2 size={14} aria-hidden /> Done
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Simple visual analytics */}
        <section className="grid gap-6 md:grid-cols-2" aria-label="Demo analytics">
          <div className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <BarChart3 size={18} className="text-brand-600" aria-hidden /> Fulfilment status breakdown
              </h2>
              <span className="demo-pill">Demo data</span>
            </div>
            <div className="mt-4 space-y-3">
              {statusCounts.map((row) => {
                const max = Math.max(1, ...statusCounts.map((x) => x.count));
                return (
                  <div key={row.label}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{row.label}</span>
                      <span className="tabular-nums">{row.count}</span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-cream" aria-hidden>
                      <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(row.count / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <BarChart3 size={18} className="text-brand-600" aria-hidden /> Popular categories in queue
              </h2>
              <span className="demo-pill">Demo data</span>
            </div>
            <div className="mt-4 space-y-3">
              {categoryCounts.map((row) => {
                const max = Math.max(1, ...categoryCounts.map((x) => x.count));
                return (
                  <div key={row.label}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{row.label}</span>
                      <span className="tabular-nums">{row.count} order{row.count === 1 ? '' : 's'}</span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-cream" aria-hidden>
                      <div className="h-full rounded-full bg-charcoal transition-all" style={{ width: `${(row.count / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function KpiCard({ icon, label, value, sub, accent }: { icon: ReactNode; label: string; value: number; sub: string; accent?: boolean }) {
  return (
    <div className={`card p-5 ${accent ? 'border-brand-200 bg-brand-50/40' : ''}`}>
      <div className="flex items-center justify-between">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${accent ? 'bg-brand-600 text-white' : 'bg-cream text-brand-600'}`} aria-hidden>
          {icon}
        </span>
      </div>
      <p className="mt-4 text-3xl font-black tabular-nums">{value}</p>
      <p className="mt-0.5 text-sm font-bold">{label}</p>
      <p className="text-xs text-muted">{sub}</p>
    </div>
  );
}
