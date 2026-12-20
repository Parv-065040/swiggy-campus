import { Link, useNavigate } from 'react-router-dom';
import { BarChart3, ChevronRight, LayoutDashboard, MapPin, Package, PlayCircle, RotateCcw, ShieldAlert } from 'lucide-react';
import { CITIES, ZONES } from '../lib/catalogue';
import { statusLabel, useStore } from '../lib/store';
import { useUi } from '../lib/ui';
import { formatINR } from '../lib/pricing';
import { DemoNote } from '../components/ui';

const SURVEY_FINDINGS = [
  { stat: '75.7%', label: 'Order online at least 2–3×/week (115 of 152)' },
  { stat: '74.3%', label: 'Order with friends frequently or very frequently (113 of 152)' },
  { stat: '57.9%', label: 'Selected delivery/platform fees as a challenge (88 of 152)' },
  { stat: '73.0%', label: 'Said delivery is available at the campus gate only (111 of 152)' },
  { stat: '49.3%', label: 'Selected limited nearby restaurants as a challenge (75 of 152)' },
  { stat: '42.8%', label: 'Selected lack of healthy affordable food as a challenge (65 of 152)' },
];

export default function Profile() {
  const { state, setLocation, resetDemo } = useStore();
  const { toast, setTourOpen } = useUi();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="demo-pill">Demo profile · no personal data collected</span>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Profile & Demo Settings</h1>
          <p className="mt-1 text-sm text-muted">Switch views, review your simulated orders, inspect survey findings or reset the demo.</p>
        </div>
        <Link to="/partner" className="btn-primary">
          <LayoutDashboard size={17} aria-hidden /> Switch to Partner view
        </Link>
      </div>

      {/* Location & quick demo controls */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="card p-5" aria-labelledby="loc-settings-title">
          <h2 id="loc-settings-title" className="flex items-center gap-2 text-base font-extrabold">
            <MapPin size={18} className="text-brand-600" aria-hidden /> City & Campus Zone
          </h2>
          <p className="mt-1 text-xs text-muted">Generic city and zone labels only — we never ask for your college name.</p>
          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="prof-city" className="text-xs font-bold uppercase tracking-wide text-muted">
                City
              </label>
              <select
                id="prof-city"
                value={state.city}
                onChange={(e) => {
                  setLocation(e.target.value, state.zone);
                  toast(`City updated to ${e.target.value}`, 'info');
                }}
                className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium"
              >
                {CITIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="prof-zone" className="text-xs font-bold uppercase tracking-wide text-muted">
                Campus zone
              </label>
              <select
                id="prof-zone"
                value={state.zone}
                onChange={(e) => {
                  setLocation(state.city, e.target.value);
                  toast(`Zone updated to ${e.target.value}`, 'info');
                }}
                className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium"
              >
                {ZONES.map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="card flex flex-col justify-between p-5" aria-labelledby="demo-controls-title">
          <div>
            <h2 id="demo-controls-title" className="text-base font-extrabold">
              Demo controls
            </h2>
            <p className="mt-1 text-xs text-muted">Everything in this app is stored locally in your browser.</p>
          </div>
          <div className="mt-4 space-y-2.5">
            <button type="button" className="btn-secondary w-full justify-between" onClick={() => setTourOpen(true)}>
              <span className="inline-flex items-center gap-2">
                <PlayCircle size={17} className="text-brand-600" aria-hidden /> Start demo walkthrough
              </span>
              <ChevronRight size={16} aria-hidden />
            </button>
            <Link to="/partner" className="btn-secondary w-full justify-between">
              <span className="inline-flex items-center gap-2">
                <LayoutDashboard size={17} className="text-brand-600" aria-hidden /> Open Campus Partner Dashboard
              </span>
              <ChevronRight size={16} aria-hidden />
            </Link>
            <button
              type="button"
              className="btn-secondary w-full justify-between !border-red-200 !text-red-700 hover:!bg-red-50"
              onClick={() => {
                resetDemo();
                toast('Demo reset — cart, simulated orders and partner statuses restored', 'info');
                navigate('/');
              }}
            >
              <span className="inline-flex items-center gap-2">
                <RotateCcw size={17} aria-hidden /> Reset Demo
              </span>
              <span className="text-xs font-normal">Clear local state</span>
            </button>
          </div>
        </section>
      </div>

      {/* Local simulated orders */}
      <section className="card p-5" aria-labelledby="my-orders-title">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 id="my-orders-title" className="text-lg font-extrabold">
              Your simulated orders ({state.orders.length})
            </h2>
            <p className="text-xs text-muted">Orders you placed in this browser session.</p>
          </div>
          <Link to="/campus-drop" className="btn-ghost text-brand-700">
            New Campus Drop
          </Link>
        </div>

        {state.orders.length === 0 ? (
          <p className="mt-4 rounded-xl bg-cream p-4 text-sm text-muted">
            You haven’t placed a simulated order yet. Try adding a meal to your cart, scheduling a Campus Drop or completing a Group Order.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {state.orders.map((o) => (
              <li key={o.id} className="py-3">
                <Link to={`/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl p-2 transition hover:bg-cream">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600">
                      <Package size={18} aria-hidden />
                    </span>
                    <div>
                      <p className="text-sm font-bold">
                        {o.id} · {o.mode === 'campusDrop' ? 'Campus Drop' : 'Delivery'}
                        {o.pickupCode && <span className="ml-2 font-mono text-xs text-brand-700">{o.pickupCode}</span>}
                      </p>
                      <p className="text-xs text-muted">
                        {o.lines.map((l) => `${l.name} ×${l.qty}`).join(', ')} · {statusLabel(o.status, o.mode)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold tabular-nums">{formatINR(o.price.total)}</span>
                    <ChevronRight size={16} className="text-muted" aria-hidden />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Anonymised Research Insights */}
      <section id="research" className="card scroll-mt-24 p-6" aria-labelledby="research-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700">
              <BarChart3 size={14} aria-hidden /> Research insights (anonymised)
            </p>
            <h2 id="research-title" className="mt-1 text-xl font-extrabold">
              Student food survey summary (n = 152)
            </h2>
          </div>
          <span className="demo-pill">Aggregated findings · not live analytics</span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SURVEY_FINDINGS.map((f) => (
            <div key={f.label} className="rounded-2xl border border-line bg-cream/60 p-4">
              <p className="text-2xl font-black text-brand-700 tabular-nums">{f.stat}</p>
              <p className="mt-1 text-xs leading-relaxed text-charcoal">{f.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-line bg-white p-4 text-sm">
          <p className="font-bold">Top single improvement requested (n = 152)</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            More restaurant variety (44), Healthy meals (30), Better mess/canteen (20), Late-night availability (17), Affordable food (17), Scheduled
            pickup (12), Faster delivery (9), Easier group ordering (3).
          </p>
          <p className="mt-3 font-bold">Campus Drop concept signal</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            147 of 152 respondents (96.7%) answered “definitely” or “probably” when asked if they would consider collecting an order from a designated
            campus pickup point <em>if it offered a lower overall price than regular delivery</em>.
          </p>
        </div>

        <DemoNote className="mt-4">
          <p className="flex items-start gap-1.5 font-semibold">
            <ShieldAlert size={15} className="mt-0.5 shrink-0" aria-hidden /> Important caveats
          </p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
            <li>Descriptive findings from a 152-response student survey — not a nationally representative sample (81.6% hostel respondents).</li>
            <li>No college names or individual-level responses are shown.</li>
            <li>The pickup-interest question was conditional and leading; 96.7% is stated preference, not proven adoption, unit economics or savings.</li>
          </ul>
        </DemoNote>
      </section>
    </div>
  );
}
