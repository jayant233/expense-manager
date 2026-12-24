import { useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Coins,
  Download,
  FileSpreadsheet,
  FolderKanban,
  Moon,
  NotebookPen,
  RotateCcw,
  Smartphone,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useFinance } from '../../store/FinanceContext';
import { exportJsonBackup, parseJsonBackup } from '../../utils/exportExcel';
import { BottomSheet } from '../layout/BottomSheet';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface MoreTabProps {
  onOpenCategories: () => void;
  onOpenAccounts: () => void;
  onOpenBudgets: () => void;
  onExportExcel: () => void;
  onToast: (msg: string, variant?: 'success' | 'info') => void;
}

const CURRENCIES = ['₹', '$', '€', '£'];

export function MoreTab({
  onOpenCategories,
  onOpenAccounts,
  onOpenBudgets,
  onExportExcel,
  onToast,
}: MoreTabProps) {
  const { state, updateSettings, importBackup, resetToSampleData, clearAllData } = useFinance();
  const fileRef = useRef<HTMLInputElement>(null);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (installEvent) {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === 'accepted') {
        onToast('App added to home screen!');
        setInstallEvent(null);
      }
    } else {
      setInstallGuideOpen(true);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseJsonBackup(String(reader.result || ''));
      if (parsed) {
        importBackup(parsed);
        onToast('Backup restored successfully');
      } else {
        onToast('Invalid backup file', 'info');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[var(--bg-subtle)]">
      {/* Header */}
      <header className="shrink-0 px-4 pt-3.5 pb-3 bg-[var(--surface)] border-b border-[var(--border)]">
        <h1 className="text-[20px] font-medium text-[var(--text-primary)]">More</h1>
      </header>

      <div className="flex-1 overflow-y-auto app-scroll p-4 space-y-4 pb-8">
        {/* Quick Actions Grid */}
        <section className="grid grid-cols-2 gap-2.5">
          {[
            { label: 'Categories', icon: FolderKanban, color: '#FA9352', onClick: onOpenCategories },
            { label: 'Accounts', icon: Coins, color: '#2F80ED', onClick: onOpenAccounts },
            { label: 'Budgets', icon: NotebookPen, color: '#F25C54', onClick: onOpenBudgets },
            { label: 'Export Excel', icon: FileSpreadsheet, color: '#1D6F42', onClick: onExportExcel },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="flex items-center gap-3 p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--bg-subtle)] active:scale-[0.98] transition-all cursor-pointer text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${item.color}1A`, color: item.color }}
                >
                  <Icon className="w-4.5 h-4.5" strokeWidth={1.9} />
                </span>
                <span className="text-[14px] font-medium text-[var(--text-primary)] truncate">{item.label}</span>
              </button>
            );
          })}
        </section>

        {/* Preferences */}
        <section className="rounded-xl bg-[var(--surface)] border border-[var(--border)] divide-y divide-[var(--border)] overflow-hidden">
          <div className="px-4 py-2 text-[11.5px] font-semibold uppercase tracking-wide text-[var(--text-secondary)] bg-[var(--bg-subtle)]/50">
            Preferences
          </div>

          {/* Currency */}
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-[14.5px] text-[var(--text-primary)]">Currency Symbol</span>
            <div className="flex items-center gap-1.5">
              {CURRENCIES.map((sym) => {
                const active = state.settings.currencySymbol === sym;
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => updateSettings({ currencySymbol: sym })}
                    className={`w-8 h-8 rounded-lg text-[14px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--coral)] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--border)]'
                    }`}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dark Mode */}
          <button
            type="button"
            onClick={() => updateSettings({ darkMode: !state.settings.darkMode })}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-[var(--bg-subtle)]/50 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              {state.settings.darkMode ? (
                <Moon className="w-4.5 h-4.5 text-[#8E7CE6]" />
              ) : (
                <Sun className="w-4.5 h-4.5 text-[#F59E0B]" />
              )}
              <span className="text-[14.5px] text-[var(--text-primary)]">Dark Mode</span>
            </div>
            <div
              className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                state.settings.darkMode ? 'bg-[var(--coral)]' : 'bg-[#D1D5DB]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  state.settings.darkMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
          </button>
        </section>

        {/* Data Management */}
        <section className="rounded-xl bg-[var(--surface)] border border-[var(--border)] divide-y divide-[var(--border)] overflow-hidden">
          <div className="px-4 py-2 text-[11.5px] font-semibold uppercase tracking-wide text-[var(--text-secondary)] bg-[var(--bg-subtle)]/50">
            Backup & Data
          </div>

          <button
            type="button"
            onClick={() => {
              const name = exportJsonBackup(state);
              onToast(`Saved ${name}`);
            }}
            className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-[var(--bg-subtle)]/50 cursor-pointer"
          >
            <div className="flex items-center gap-3 text-[14.5px] text-[var(--text-primary)]">
              <Download className="w-4.5 h-4.5 text-[var(--blue)]" />
              <span>Export JSON Backup</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-[var(--bg-subtle)]/50 cursor-pointer"
          >
            <div className="flex items-center gap-3 text-[14.5px] text-[var(--text-primary)]">
              <Upload className="w-4.5 h-4.5 text-[#10B981]" />
              <span>Import JSON Backup</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
          </button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImportFile} />

          <button
            type="button"
            onClick={() => {
              resetToSampleData();
              onToast('Restored Dec 2026 sample data');
            }}
            className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-[var(--bg-subtle)]/50 cursor-pointer"
          >
            <div className="flex items-center gap-3 text-[14.5px] text-[var(--text-primary)]">
              <RotateCcw className="w-4.5 h-4.5 text-[#FA9352]" />
              <span>Reset to Dec 2026 Sample Data</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-[var(--coral-soft)] cursor-pointer"
          >
            <div className="flex items-center gap-3 text-[14.5px] text-[var(--expense)]">
              <Trash2 className="w-4.5 h-4.5" />
              <span>Clear All Entries</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--expense)]/60" />
          </button>
        </section>

        {/* Install PWA Card */}
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full flex items-center justify-between p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--bg-subtle)]/60 cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--coral-soft)] flex items-center justify-center text-[var(--coral)]">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                Install on Phone
              </div>
              <div className="text-[12px] text-[var(--text-secondary)]">
                Add to home screen for app-like offline access
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
        </button>

        <p className="text-center text-[11.5px] text-[var(--text-muted)] pt-1">
          Expense Manager PWA · All data stored locally on your device
        </p>
      </div>

      {/* Confirm Clear Sheet */}
      <BottomSheet open={confirmClearOpen} onClose={() => setConfirmClearOpen(false)} title="Clear All Entries?">
        <div className="p-4 space-y-4">
          <p className="text-[14px] text-[var(--text-secondary)]">
            This will remove all transactions, notes, and budget limits from your device. Consider exporting a JSON
            backup first.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmClearOpen(false)}
              className="py-3 rounded-xl border border-[var(--border)] text-[14.5px] font-medium text-[var(--text-primary)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                clearAllData();
                setConfirmClearOpen(false);
                onToast('All entries cleared', 'info');
              }}
              className="py-3 rounded-xl bg-[var(--coral)] text-white text-[14.5px] font-semibold cursor-pointer"
            >
              Clear Data
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* Install Guide Sheet */}
      <BottomSheet open={installGuideOpen} onClose={() => setInstallGuideOpen(false)} title="Add to Home Screen">
        <div className="p-4 space-y-4 text-[14px] text-[var(--text-secondary)]">
          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] space-y-1.5">
            <div className="font-semibold text-[var(--text-primary)]">Android (Chrome)</div>
            <p>1. Tap the <strong>⋮</strong> menu in Chrome.</p>
            <p>2. Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
            <p>3. Confirm to launch it full-screen like a native app.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] space-y-1.5">
            <div className="font-semibold text-[var(--text-primary)]">iPhone (Safari)</div>
            <p>1. Tap the <strong>Share</strong> icon at the bottom of Safari.</p>
            <p>2. Scroll down and tap <strong>Add to Home Screen</strong>.</p>
            <p>3. Tap <strong>Add</strong> in the top right corner.</p>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
