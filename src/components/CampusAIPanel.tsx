import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Check, Plus, Send, SearchX } from 'lucide-react';
import { Drawer } from './Drawer';
import { FoodImage, VegMark } from './ui';
import { recommend, SUGGESTED_PROMPTS, type AIResponse } from '../lib/ai';
import { useStore } from '../lib/store';
import { useUi } from '../lib/ui';
import { formatINR } from '../lib/pricing';

interface Msg {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  response?: AIResponse;
}

export function CampusAIPanel() {
  const { state, addToCart } = useStore();
  const { aiOpen, setAiOpen, aiSeed, toast } = useUi();
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const idRef = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);

  const ask = (q: string) => {
    const text = q.trim();
    if (!text) return;
    const res = recommend(text, state.zone);
    setMsgs((m) => [
      ...m,
      { id: ++idRef.current, role: 'user', text },
      { id: ++idRef.current, role: 'assistant', text: res.message, response: res },
    ]);
    setInput('');
  };

  useEffect(() => {
    if (aiOpen && aiSeed) ask(aiSeed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiOpen, aiSeed]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <Drawer
      open={aiOpen}
      onClose={() => setAiOpen(false)}
      widthClass="max-w-lg"
      title="Campus AI — prototype assistant"
      subtitle="Rule-based recommendations from the local demo catalogue only. It never invents items, prices or availability."
      footer={
        <form onSubmit={submit} className="space-y-3">
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
            {SUGGESTED_PROMPTS.map((p) => (
              <button key={p} type="button" className="chip !py-1.5 text-xs" onClick={() => ask(p)}>
                {p}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <label htmlFor="ai-input" className="sr-only">
              Ask Campus AI
            </label>
            <input
              id="ai-input"
              data-autofocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. veg meal under ₹150 for pickup"
              className="min-w-0 flex-1 rounded-xl border border-line bg-cream px-3.5 py-2.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
              autoComplete="off"
            />
            <button type="submit" className="btn-primary" disabled={!input.trim()} aria-label="Send question">
              <Send size={16} aria-hidden />
            </button>
          </div>
        </form>
      }
    >
      <div className="space-y-4" aria-live="polite">
        <div className="flex gap-3">
          <Avatar />
          <div className="rounded-2xl rounded-tl-md bg-white p-3.5 text-sm shadow-card">
            Hi! Tell me your budget, diet or how you want to get your food — I'll pick from the demo catalogue and explain why each option fits.
            <span className="mt-2 block text-xs text-muted">Try: “high-protein under ₹180”, “vegan bowl”, “cheapest pickup option”.</span>
          </div>
        </div>

        {msgs.map((m) =>
          m.role === 'user' ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-charcoal px-3.5 py-2.5 text-sm text-white">{m.text}</div>
            </div>
          ) : (
            <div key={m.id} className="flex gap-3">
              <Avatar />
              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="rounded-2xl rounded-tl-md bg-white p-3.5 text-sm shadow-card">
                  {m.response?.noMatch && <SearchX size={18} className="mb-1 text-brand-600" aria-hidden />}
                  <p className="font-medium">{m.text}</p>
                  {m.response?.hint && <p className="mt-1.5 text-muted">{m.response.hint}</p>}
                </div>
                {m.response?.results.map(({ meal, reasons }) => {
                  const inCart = state.cart.some((l) => l.mealId === meal.id);
                  return (
                    <div key={meal.id} className="card flex gap-3 p-3">
                      <FoodImage src={meal.image} alt="" className="h-16 w-16 shrink-0 rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <VegMark meal={meal} />
                          <Link to={`/meal/${meal.id}`} onClick={() => setAiOpen(false)} className="truncate text-sm font-bold hover:text-brand-700">
                            {meal.name}
                          </Link>
                        </div>
                        <p className="text-xs text-muted">
                          {meal.restaurantName} · {formatINR(meal.price)}
                        </p>
                        <ul className="mt-1.5 space-y-0.5">
                          {reasons.map((r) => (
                            <li key={r} className="flex items-start gap-1.5 text-xs text-charcoal">
                              <Check size={12} className="mt-0.5 shrink-0 text-success" aria-hidden />
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <button
                        type="button"
                        className="btn-secondary h-9 shrink-0 self-start !px-2.5 !py-1.5 text-xs"
                        onClick={() => {
                          addToCart(meal.id);
                          toast(`${meal.name} added to cart`);
                        }}
                        aria-label={`Add ${meal.name} to cart`}
                      >
                        <Plus size={14} aria-hidden />
                        {inCart ? 'Add 1' : 'Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ),
        )}
        <div ref={endRef} />
      </div>
    </Drawer>
  );
}

function Avatar() {
  return (
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-charcoal text-brand-500" aria-hidden>
      <Bot size={16} />
    </span>
  );
}
