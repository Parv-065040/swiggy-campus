import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Check, Plus, Trash2, UserPlus, Users, UtensilsCrossed } from 'lucide-react';
import { MEALS, PICKUP_WINDOWS, getMeal, getWindow } from '../lib/catalogue';
import { formatINR } from '../lib/pricing';
import { splitGroup } from '../lib/group';
import { useStore } from '../lib/store';
import { useUi } from '../lib/ui';
import { DemoNote, FoodImage, PriceBreakdown, QtyStepper, SegmentedMode, VegMark } from '../components/ui';

export default function GroupOrder() {
  const {
    state,
    startGroup,
    addParticipant,
    removeParticipant,
    setGroupQty,
    addGroupItem,
    setGroupMode,
    setGroupWindow,
    placeGroupOrder,
    endGroup,
  } = useStore();
  const { toast } = useUi();
  const navigate = useNavigate();

  const [selectedPid, setSelectedPid] = useState<string>('p-host');
  const [copied, setCopied] = useState(false);

  const g = state.group;

  if (!g) {
    return (
      <div className="space-y-8">
        <section className="overflow-hidden rounded-3xl bg-charcoal p-6 text-white shadow-lift md:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-charcoal">
            <Users size={13} aria-hidden /> Group Order
          </span>
          <h1 className="mt-3 text-3xl font-black tracking-tight md:text-5xl">Order together. Split without the spreadsheet.</h1>
          <p className="mt-3 max-w-2xl text-white/75">
            Start a shared cart, add demo participants, pick items for each person and see everyone’s exact payable amount — own items + tax, with
            shared fees split equally.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn-primary !bg-brand-500 !px-6 !py-3 text-base !text-charcoal hover:!bg-brand-200"
              onClick={() => {
                startGroup();
                setSelectedPid('p-host');
                toast('Group order started — add friends and items');
              }}
            >
              <Users size={18} aria-hidden /> Start group order
            </button>
            <span className="text-xs text-white/70">Local prototype demo — no real invitations or payments.</span>
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            { n: 1, t: 'Add friends locally', b: 'Create 2–3+ demo participants in one tap to test how a real group cart behaves.' },
            { n: 2, t: 'Pick meals per person', b: 'Assign items from the demo catalogue to each participant and adjust quantities.' },
            { n: 3, t: 'See exact split totals', b: 'Every change recalculates each person’s payable amount and the shared group total.' },
          ].map((s) => (
            <div key={s.n} className="card p-5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-sm font-black text-brand-700">{s.n}</span>
              <h2 className="mt-3 font-bold">{s.t}</h2>
              <p className="mt-1 text-sm text-muted">{s.b}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const activePid = g.participants.some((p) => p.id === selectedPid) ? selectedPid : g.participants[0].id;
  const activeParticipant = g.participants.find((p) => p.id === activePid)!;

  const allGroupMeals = g.participants.flatMap((p) => p.lines.map((l) => getMeal(l.mealId))).filter(Boolean);
  const ineligible = allGroupMeals.filter((m) => !m!.campusDropEligible);
  const dropDisabled =
    ineligible.length > 0
      ? `Campus Drop unavailable: ${Array.from(new Set(ineligible.map((m) => m!.restaurantName))).join(', ')} is delivery-only in this demo.`
      : false;
  const mode = dropDisabled ? 'delivery' : g.mode;
  const split = splitGroup(g.participants, mode);
  const win = getWindow(g.windowId);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(g.inviteCode);
      setCopied(true);
      toast(`Copied demo invite code ${g.inviteCode}`, 'info');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast(`Demo invite code: ${g.inviteCode}`, 'info');
    }
  };

  const confirm = () => {
    if (mode !== g.mode) setGroupMode(mode);
    const order = placeGroupOrder();
    if (!order) {
      toast('Add at least one item before confirming', 'warning');
      return;
    }
    toast(`Simulated group order ${order.id} confirmed — no payment collected`);
    navigate(`/orders/${order.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="demo-pill">Demo group session</span>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Group Order</h1>
          <p className="mt-1 text-sm text-muted">Add participants and meals — totals and individual shares update live.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 px-3.5 py-2">
            <span className="text-xs font-semibold text-muted">Demo invite code</span>
            <code className="font-mono text-base font-black tracking-wider text-brand-700">{g.inviteCode}</code>
            <button
              type="button"
              onClick={copyCode}
              className="rounded-lg p-1.5 text-brand-700 hover:bg-brand-100"
              aria-label="Copy demo invite code"
            >
              {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            </button>
          </div>
          <button
            type="button"
            className="btn-ghost text-red-700"
            onClick={() => {
              endGroup();
              toast('Group order cancelled', 'info');
            }}
          >
            Cancel group
          </button>
        </div>
      </div>

      <DemoNote>
        No real invite links or payments are sent. Use <strong>Add demo participant</strong> below to simulate friends joining your cart.
      </DemoNote>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Participants */}
          <section className="card p-5" aria-labelledby="participants-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="participants-title" className="text-lg font-extrabold">
                  Participants ({g.participants.length})
                </h2>
                <p className="text-xs text-muted">Select a participant to add items for them.</p>
              </div>
              <button
                type="button"
                className="btn-secondary"
                disabled={g.participants.length >= 8}
                onClick={() => {
                  addParticipant();
                  toast(`Added Friend ${g.nextFriend} to the group`, 'info');
                }}
              >
                <UserPlus size={16} aria-hidden /> Add demo participant
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {g.participants.map((p) => {
                const row = split.rows.find((r) => r.id === p.id)!;
                const isSelected = p.id === activePid;
                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl border-2 p-4 transition ${
                      isSelected ? 'border-brand-500 bg-brand-50/40' : 'border-line bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedPid(p.id)}
                        className="flex items-center gap-2 text-left"
                        aria-pressed={isSelected}
                      >
                        <span
                          className={`grid h-8 w-8 place-items-center rounded-full text-xs font-black ${
                            isSelected ? 'bg-brand-600 text-white' : 'bg-cream text-charcoal'
                          }`}
                        >
                          {p.label.slice(0, 2).toUpperCase()}
                        </span>
                        <span>
                          <span className="block text-sm font-bold">{p.label}</span>
                          <span className="block text-xs text-muted">
                            {row.itemCount} item{row.itemCount === 1 ? '' : 's'} · payable{' '}
                            <strong className="text-charcoal tabular-nums">{formatINR(row.payable)}</strong>
                          </span>
                        </span>
                      </button>
                      <div className="flex items-center gap-2">
                        {isSelected ? (
                          <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white">Adding items</span>
                        ) : (
                          <button type="button" className="btn-ghost !py-1.5 text-xs" onClick={() => setSelectedPid(p.id)}>
                            Select
                          </button>
                        )}
                        {!p.isHost && (
                          <button
                            type="button"
                            className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-700"
                            onClick={() => {
                              removeParticipant(p.id);
                              toast(`Removed ${p.label}`, 'info');
                            }}
                            aria-label={`Remove ${p.label}`}
                          >
                            <Trash2 size={15} aria-hidden />
                          </button>
                        )}
                      </div>
                    </div>

                    {p.lines.length > 0 ? (
                      <ul className="mt-3 divide-y divide-line/70 border-t border-line/70 pt-2">
                        {p.lines.map((l) => {
                          const m = getMeal(l.mealId);
                          if (!m) return null;
                          return (
                            <li key={l.mealId} className="flex items-center justify-between gap-3 py-2 text-sm">
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold">{m.name}</p>
                                <p className="text-xs text-muted tabular-nums">
                                  {formatINR(m.price)} × {l.qty} = {formatINR(m.price * l.qty)}
                                </p>
                              </div>
                              <QtyStepper qty={l.qty} size="sm" label={`${m.name} for ${p.label}`} onChange={(q) => setGroupQty(p.id, m.id, q)} />
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-muted">No items yet — pick a meal from the catalogue below.</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Add items from catalogue */}
          <section className="card p-5" aria-labelledby="group-menu-title">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 id="group-menu-title" className="text-lg font-extrabold">
                  Add items for <span className="text-brand-700">{activeParticipant.label}</span>
                </h2>
                <p className="text-xs text-muted">Tap any demo meal to add it to {activeParticipant.label}’s basket.</p>
              </div>
              <UtensilsCrossed size={18} className="text-brand-600" aria-hidden />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {MEALS.map((m) => (
                <div key={m.id} className="flex items-center gap-3 rounded-2xl border border-line bg-cream/40 p-2.5">
                  <FoodImage src={m.image} alt="" className="h-14 w-14 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <VegMark meal={m} />
                      <p className="truncate text-sm font-bold">{m.name}</p>
                    </div>
                    <p className="truncate text-xs text-muted">{m.restaurantName}</p>
                    <p className="text-sm font-extrabold tabular-nums">{formatINR(m.price)}</p>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary shrink-0 !px-3 !py-1.5 text-xs"
                    onClick={() => {
                      addGroupItem(activeParticipant.id, m.id);
                      toast(`Added ${m.name} for ${activeParticipant.label}`);
                    }}
                    aria-label={`Add ${m.name} for ${activeParticipant.label}`}
                  >
                    <Plus size={14} aria-hidden /> Add
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Split summary */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start" aria-labelledby="split-summary-title">
          <section className="card p-5">
            <h2 id="split-summary-title" className="text-lg font-extrabold">
              Split summary
            </h2>
            <p className="mt-0.5 text-xs text-muted">Own items + 5% illustrative tax; shared fees split equally among ordering participants.</p>

            <ul className="mt-4 divide-y divide-line">
              {split.rows.map((r) => (
                <li key={r.id} className="py-2.5 text-sm">
                  <div className="flex items-center justify-between font-bold">
                    <span>{r.label}</span>
                    <span className="tabular-nums">{formatINR(r.payable)}</span>
                  </div>
                  <p className="text-xs text-muted tabular-nums">
                    {r.itemCount > 0
                      ? `Items ${formatINR(r.subtotal)} + tax ${formatINR(r.taxes)} + fee share ${formatINR(r.feeShare)}`
                      : 'No items selected yet'}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-5">
            <h3 className="mb-3 text-sm font-bold">Fulfilment mode</h3>
            <SegmentedMode name="group-mode" value={mode} onChange={setGroupMode} dropDisabled={dropDisabled} />
            {mode === 'campusDrop' && (
              <div className="mt-3">
                <label htmlFor="group-window" className="text-xs font-bold uppercase tracking-wide text-muted">
                  Pickup window (demo)
                </label>
                <select
                  id="group-window"
                  value={g.windowId}
                  onChange={(e) => setGroupWindow(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium"
                >
                  {PICKUP_WINDOWS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.time} · {w.pickupPoint}
                    </option>
                  ))}
                </select>
                {win && <p className="mt-1.5 text-xs text-muted">{win.zone} · simulated pickup</p>}
              </div>
            )}
          </section>

          <section className="card p-5">
            <PriceBreakdown price={split.price} mode={mode} />
            <button
              type="button"
              className="btn-primary mt-4 w-full !py-3 text-base"
              disabled={split.price.total <= 0}
              onClick={confirm}
            >
              {split.price.total > 0 ? `Confirm simulated group order · ${formatINR(split.price.total)}` : 'Add items to confirm'}
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
