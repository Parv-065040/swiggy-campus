import { NavLink, Outlet } from 'react-router-dom';
import { Bot, Compass, Home, Package, UserRound, Users } from 'lucide-react';
import { Header } from './Header';
import { CartDrawer } from './CartDrawer';
import { CampusAIPanel } from './CampusAIPanel';
import { WalkthroughModal } from './WalkthroughModal';
import { useUi } from '../lib/ui';
import { Link } from 'react-router-dom';

const MOBILE_NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/campus-drop', label: 'Drop', icon: Package },
  { to: '/group', label: 'Group', icon: Users },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

export function StudentLayout() {
  const { openAi, aiOpen } = useUi();
  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <a
        href="#main"
        className="sr-only z-[90] rounded-xl bg-charcoal px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="mx-auto max-w-[1280px] px-4 pb-10 pt-5 md:px-6 md:pt-8">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-6 text-xs leading-relaxed text-muted md:flex-row md:items-center md:justify-between md:px-6">
          <p>
            <strong className="text-charcoal">Swiggy Campus</strong> is an independent competition concept prototype — not an official or live Swiggy
            product. All partners, prices, fees, windows and orders are fictional demo data. No payments are collected.
          </p>
          <div className="flex shrink-0 gap-4 font-semibold">
            <Link to="/profile#research" className="hover:text-brand-700">
              Research
            </Link>
            <Link to="/partner" className="hover:text-brand-700">
              Partner view
            </Link>
          </div>
        </div>
      </footer>

      {!aiOpen && (
        <button
          type="button"
          onClick={() => openAi()}
          className="fixed bottom-24 right-4 z-30 flex items-center gap-2 rounded-full bg-charcoal py-3 pl-3.5 pr-4 text-sm font-semibold text-white shadow-lift transition hover:bg-black md:bottom-6 md:right-6"
          aria-label="Open Campus AI prototype assistant"
        >
          <Bot size={18} className="text-brand-500" aria-hidden />
          Ask Campus AI
        </button>
      )}

      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-5">
          {MOBILE_NAV.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${isActive ? 'text-brand-700' : 'text-muted'}`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={21} strokeWidth={isActive ? 2.4 : 2} aria-hidden />
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <CartDrawer />
      <CampusAIPanel />
      <WalkthroughModal />
    </div>
  );
}
