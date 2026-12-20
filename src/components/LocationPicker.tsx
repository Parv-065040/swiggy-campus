import { ChevronDown, MapPin } from 'lucide-react';
import { CITIES, ZONES } from '../lib/catalogue';
import { useStore } from '../lib/store';
import { useUi } from '../lib/ui';
import { Popover } from './Popover';

export function LocationPicker({ compact = false }: { compact?: boolean }) {
  const { state, setLocation } = useStore();
  const { toast } = useUi();

  return (
    <Popover
      label={`Location: ${state.city}, ${state.zone}. Change city or campus zone`}
      buttonClassName="flex items-center gap-2 rounded-xl px-2 py-1.5 text-left hover:bg-brand-50"
      panelClassName="w-[19rem]"
      button={
        <>
          <MapPin size={18} className="shrink-0 text-brand-600" aria-hidden />
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold leading-tight text-charcoal">{state.zone}</span>
            {!compact && <span className="block truncate text-xs leading-tight text-muted">{state.city} · demo location</span>}
          </span>
          <ChevronDown size={16} className="shrink-0 text-muted" aria-hidden />
        </>
      }
    >
      {(close) => (
        <div className="p-2">
          <label htmlFor="city-select" className="text-xs font-bold uppercase tracking-wide text-muted">
            City
          </label>
          <select
            id="city-select"
            value={state.city}
            onChange={(e) => {
              setLocation(e.target.value, state.zone);
              toast(`City set to ${e.target.value}`, 'info');
            }}
            className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium"
          >
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <fieldset className="mt-4">
            <legend className="text-xs font-bold uppercase tracking-wide text-muted">Campus zone</legend>
            <div className="mt-1 space-y-1">
              {ZONES.map((z) => (
                <label key={z} className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-sm hover:bg-cream">
                  <input
                    type="radio"
                    name="zone"
                    value={z}
                    checked={state.zone === z}
                    onChange={() => {
                      setLocation(state.city, z);
                      toast(`Zone set to ${z}`, 'info');
                      close();
                    }}
                    className="accent-brand-600"
                  />
                  {z}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="mt-3 rounded-xl bg-cream p-2.5 text-xs leading-relaxed text-muted">
            Generic city and zone labels only — we never ask for your college. The demo catalogue is the same in every city.
          </p>
        </div>
      )}
    </Popover>
  );
}
