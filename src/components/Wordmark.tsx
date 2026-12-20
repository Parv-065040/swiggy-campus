import { Link } from 'react-router-dom';

export function Wordmark({ className = '', to = '/' }: { className?: string; to?: string }) {
  return (
    <Link to={to} className={`group inline-flex items-center gap-2 ${className}`} aria-label="Swiggy Campus prototype home">
      <span
        aria-hidden
        className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-[15px] font-black text-white shadow-sm"
      >
        sc
      </span>
      <span className="leading-none">
        <span className="block text-[19px] font-black tracking-tight text-charcoal">
          Swiggy<span className="text-brand-600">Campus</span>
        </span>
        <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-muted">Concept prototype</span>
      </span>
    </Link>
  );
}
