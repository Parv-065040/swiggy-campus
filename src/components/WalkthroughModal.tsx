import { useNavigate } from 'react-router-dom';
import { Bot, Compass, LayoutDashboard, Package, RotateCcw, Users, ChevronRight } from 'lucide-react';
import { Drawer } from './Drawer';
import { useUi } from '../lib/ui';
import { useStore } from '../lib/store';

const STEPS = [
  { icon: Compass, title: 'Browse & add to cart', body: 'Search or filter the marketplace, open a meal and add it.', to: '/explore' },
  { icon: Package, title: 'Campus Drop', body: 'Pick a meal and pickup window, confirm, get a pickup code and track status.', to: '/campus-drop' },
  { icon: Users, title: 'Group Order', body: 'Add friends and items — watch each person’s share update.', to: '/group' },
  { icon: Bot, title: 'Ask Campus AI', body: 'Ask for “veg under ₹150” or “high-protein pickup”.', to: 'ai' },
  { icon: LayoutDashboard, title: 'Partner view', body: 'See demand pools, the prep queue and advance an order.', to: '/partner' },
];

export function WalkthroughModal() {
  const { tourOpen, setTourOpen, openAi, toast } = useUi();
  const { markTourSeen, resetDemo } = useStore();
  const navigate = useNavigate();

  const close = () => {
    setTourOpen(false);
    markTourSeen();
  };

  return (
    <Drawer
      open={tourOpen}
      onClose={close}
      title="Demo walkthrough"
      subtitle="A 3-minute path through the prototype. Everything is simulated demo data."
      footer={
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-secondary flex-1"
            onClick={() => {
              resetDemo();
              toast('Demo reset to a clean state', 'info');
            }}
          >
            <RotateCcw size={16} aria-hidden /> Reset first
          </button>
          <button type="button" className="btn-primary flex-1" onClick={close}>
            Done
          </button>
        </div>
      }
    >
      <ol className="space-y-3">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => {
                close();
                if (s.to === 'ai') openAi('Veg meal under ₹150');
                else navigate(s.to);
              }}
              className="card flex w-full items-center gap-3 p-4 text-left transition hover:border-brand-500"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <s.icon size={20} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-brand-700">Step {i + 1}</span>
                <span className="block font-bold">{s.title}</span>
                <span className="block text-sm text-muted">{s.body}</span>
              </span>
              <ChevronRight size={18} className="text-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ol>
    </Drawer>
  );
}
