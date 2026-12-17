import React, { type CSSProperties } from 'react';
import { Home, BookOpen, CheckCircle2, Flag, BookA } from 'lucide-react';

export type TabId = 'home' | 'learn' | 'vocab-check' | 'milestones' | 'dictionary';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  dueCount: number;
}

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'vocab-check', label: 'Test', icon: CheckCircle2 },
  { id: 'milestones', label: 'Grammar', icon: Flag },
  { id: 'dictionary', label: 'Dictionary', icon: BookA },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  dueCount,
}) => {
  return (
    <nav
      aria-label="Primary navigation"
      className="bottom-nav fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t pb-safe"
    >
      <div className="relative mx-1 grid grid-cols-5 py-1.5">
        <div
          aria-hidden="true"
          className="bottom-nav-indicator pointer-events-none absolute top-2.5 left-0 flex w-1/5 justify-center"
          style={{ '--active-tab-offset': `${NAV_ITEMS.findIndex(({ id }) => id === activeTab) * 100}%` } as CSSProperties}
        >
          <div className="h-7 w-10 rounded-full" />
        </div>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className="bottom-nav-button relative flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1"
            >
              <span
                className="relative flex h-7 w-10 items-center justify-center"
              >
                <Icon className={`h-[17px] w-[17px] ${isActive ? 'stroke-[2.3]' : 'stroke-[1.9]'}`} />
                {id === 'vocab-check' && dueCount > 0 && (
                  <span
                    title={`${dueCount} due reviews`}
                    className="absolute -top-1 -right-0.5 flex h-4 min-w-[15px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white ring-2 ring-white"
                  >
                    {dueCount > 99 ? '99+' : dueCount}
                  </span>
                )}
              </span>
              <span
                className={`max-w-full truncate text-[10px] leading-tight ${
                  isActive ? 'font-bold text-slate-950' : 'font-medium text-stone-500'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
