import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

type ToastKind = 'success' | 'info' | 'warning';
interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
}

interface UiApi {
  toast: (message: string, kind?: ToastKind) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  aiOpen: boolean;
  setAiOpen: (open: boolean) => void;
  aiSeed: string;
  openAi: (seed?: string) => void;
  tourOpen: boolean;
  setTourOpen: (open: boolean) => void;
}

const UiContext = createContext<UiApi | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiSeed, setAiSeed] = useState('');
  const [tourOpen, setTourOpen] = useState(false);
  const idRef = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const toast = useCallback(
    (message: string, kind: ToastKind = 'success') => {
      const id = ++idRef.current;
      setToasts((t) => [...t.slice(-2), { id, message, kind }]);
      window.setTimeout(() => dismiss(id), 3200);
    },
    [dismiss],
  );

  const openAi = useCallback((seed = '') => {
    setAiSeed(seed);
    setAiOpen(true);
  }, []);

  const api = useMemo(
    () => ({ toast, cartOpen, setCartOpen, aiOpen, setAiOpen, aiSeed, openAi, tourOpen, setTourOpen }),
    [toast, cartOpen, aiOpen, aiSeed, openAi, tourOpen],
  );

  return (
    <UiContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[80] flex flex-col items-center gap-2 px-4 md:bottom-6"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => {
          const Icon = t.kind === 'success' ? CheckCircle2 : t.kind === 'warning' ? AlertTriangle : Info;
          return (
            <div
              key={t.id}
              className="toast-in pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-charcoal px-4 py-3 text-sm font-medium text-white shadow-xl"
            >
              <Icon
                size={18}
                className={t.kind === 'success' ? 'text-emerald-400' : t.kind === 'warning' ? 'text-amber-400' : 'text-orange-300'}
                aria-hidden
              />
              <span>{t.message}</span>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="ml-1 rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white"
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </UiContext.Provider>
  );
}

export function useUi(): UiApi {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('useUi must be used inside UiProvider');
  return ctx;
}
