import { useState, type FormEvent, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Bot, LayoutDashboard, PlayCircle, RotateCcw, Search, Settings, ShoppingBag, UserRound } from 'lucide-react';
import { Wordmark } from './Wordmark';
import { LocationPicker } from './LocationPicker';
import { Popover } from './Popover';
import { useStore } from '../lib/store';
import { useUi } from '../lib/ui';

export const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore' },
  { to: '/campus-drop', label: 'Campus Drop' },
  { to: '/group', label: 'Group Order' },
];

export function Header() {
  const { cartCount, resetDemo } = useStore();
  const { setCartOpen, openAi, toast, setTourOpen } = useUi();
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/explore?q=${encodeURIComponent(q.trim())}`);
    setQ('');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3 px-4 md:h-[72px] md:px-6">
        <Wordmark className="shrink-0" />
        <div className="ml-1 hidden min-w-0 sm:block md:ml-3">
          <LocationPicker />
        </div>

        <nav aria-label="Primary" className="ml-4 hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-charcoal hover:bg-cream'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <form onSubmit={submit} role="search" className="ml-auto hidden max-w-xs flex-1 xl:block">
          <label htmlFor="header-search" className="sr-only">
            Search meals, cuisines or partners
          </label>
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="header-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search meals or partners"
              className="w-full rounded-xl border border-line bg-cream py-2 pl-9 pr-3 text-sm placeholder:text-muted focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 xl:ml-2">
          <button type="button" onClick={() => openAi()} className="btn-ghost" aria-label="Open Campus AI prototype assistant">
            <Bot size={19} className="text-brand-600" aria-hidden />
            <span className="hidden md:inline">Campus AI</span>
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="btn-ghost relative"
            aria-label={`Open cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
          >
            <ShoppingBag size={19} aria-hidden />
            <span className="hidden md:inline">Cart</span>
            {cartCount > 0 && (
              <span className="pop absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white md:static md:ml-0.5">
                {cartCount}
              </span>
            )}
          </button>
          <div className="hidden md:block">
            <Popover
              label="Profile and demo menu"
              align="right"
              buttonClassName="btn-ghost"
              panelClassName="w-60"
              button={
                <>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-charcoal text-white">
                    <UserRound size={16} aria-hidden />
                  </span>
                </>
              }
            >
              {(close) => (
                <div className="flex flex-col text-sm">
                  <p className="px-3 pb-2 pt-1 text-xs font-semibold text-muted">Demo student · no login</p>
                  <MenuButton
                    icon={<Settings size={16} />}
                    label="Profile & demo settings"
                    onClick={() => {
                      close();
                      navigate('/profile');
                    }}
                  />
                  <MenuButton
                    icon={<LayoutDashboard size={16} />}
                    label="Switch to Partner view"
                    onClick={() => {
                      close();
                      navigate('/partner');
                    }}
                  />
                  <MenuButton
                    icon={<PlayCircle size={16} />}
                    label="Start demo walkthrough"
                    onClick={() => {
                      close();
                      setTourOpen(true);
                    }}
                  />
                  <div className="my-1 border-t border-line" />
                  <MenuButton
                    icon={<RotateCcw size={16} />}
                    label="Reset demo"
                    danger
                    onClick={() => {
                      close();
                      resetDemo();
                      navigate('/');
                      toast('Demo reset — cart, orders and group cleared', 'info');
                    }}
                  />
                </div>
              )}
            </Popover>
          </div>
        </div>
      </div>
      <div className="border-t border-line/70 px-3 py-1 sm:hidden">
        <LocationPicker />
      </div>
    </header>
  );
}

function MenuButton({ icon, label, onClick, danger }: { icon: ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left font-medium hover:bg-cream ${danger ? 'text-red-700' : 'text-charcoal'}`}
    >
      <span aria-hidden className={danger ? 'text-red-600' : 'text-muted'}>
        {icon}
      </span>
      {label}
    </button>
  );
}
