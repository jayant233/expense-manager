import { type ReactNode } from 'react';
import { BarChart3, Coins, MoreHorizontal, ReceiptText } from 'lucide-react';
import type { MainTab } from '../../types/finance';

interface AppShellProps {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
  children: ReactNode;
  fab?: ReactNode;
}

const NAV_ITEMS: { id: MainTab; label: string; icon: typeof ReceiptText }[] = [
  { id: 'trans', label: 'Trans.', icon: ReceiptText },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
  { id: 'accounts', label: 'Accounts', icon: Coins },
  { id: 'more', label: 'More', icon: MoreHorizontal },
];

export function AppShell({ activeTab, onTabChange, children, fab }: AppShellProps) {
  return (
    <div className="min-h-[100dvh] w-full flex justify-center bg-[var(--bg-page)]">
      <div className="phone-shell relative w-full sm:max-w-[430px] h-[100dvh] flex flex-col bg-[var(--surface)] overflow-hidden">
        {/* Main Screen Content */}
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">{children}</main>

        {/* Optional Floating Action Button */}
        {fab && <div className="absolute right-4 bottom-[74px] z-20">{fab}</div>}

        {/* Fixed Bottom Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          className="shrink-0 bg-[var(--surface)] border-t border-[var(--border)] flex items-stretch justify-around pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] select-none z-30"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-0.5 transition-colors cursor-pointer ${
                  active ? 'text-[var(--coral)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.1 : 1.6} />
                <span className={`text-[11px] leading-tight ${active ? 'font-semibold' : 'font-normal'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
