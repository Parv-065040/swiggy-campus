import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

/** Right-side slide-over dialog with Escape-to-close, backdrop and focus management. */
export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = 'max-w-md',
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  widthClass?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [lastFocus, setLastFocus] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setLastFocus(document.activeElement as HTMLElement);
    const t = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>('[data-autofocus], button, input')?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open && lastFocus) {
      lastFocus.focus?.();
      setLastFocus(null);
    }
  }, [open, lastFocus]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex justify-end overflow-hidden">
      <div className="fade-in absolute inset-0 bg-charcoal/45 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        className={`slide-in relative z-10 flex h-full w-full ${widthClass} flex-col overflow-hidden bg-cream shadow-2xl`}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line bg-white px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
            {subtitle && <div className="mt-0.5 text-xs text-muted">{subtitle}</div>}
          </div>
          <button type="button" onClick={onClose} className="shrink-0 rounded-xl p-2 text-muted hover:bg-cream hover:text-charcoal" aria-label="Close">
            <X size={20} aria-hidden />
          </button>
        </div>
        <div className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-5 py-4">{children}</div>
        {footer && <div className="shrink-0 border-t border-line bg-white px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}
