import { Check } from 'lucide-react';

export function StatusTracker({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-4 sm:gap-0" aria-label="Order status">
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s} className="relative flex items-center gap-3 sm:flex-col sm:text-center" aria-current={active ? 'step' : undefined}>
            {i < steps.length - 1 && (
              <span
                aria-hidden
                className={`absolute left-[17px] top-9 h-[calc(100%-12px)] w-0.5 sm:left-[calc(50%+22px)] sm:top-[17px] sm:h-0.5 sm:w-[calc(100%-44px)] ${
                  i < current ? 'bg-brand-500' : 'bg-line'
                }`}
              />
            )}
            <span
              className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition ${
                done
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : active
                    ? 'border-brand-500 bg-white text-brand-700 ring-4 ring-brand-100'
                    : 'border-line bg-white text-muted'
              }`}
            >
              {done ? <Check size={16} aria-hidden /> : i + 1}
            </span>
            <span className={`text-sm font-semibold sm:mt-2 ${active ? 'text-charcoal' : done ? 'text-charcoal' : 'text-muted'}`}>
              {s}
              {done && <span className="sr-only"> (done)</span>}
              {active && <span className="sr-only"> (current)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
