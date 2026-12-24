import { useEffect, useState } from 'react';
import { useFinance } from '../../store/FinanceContext';
import { BottomSheet } from '../layout/BottomSheet';

interface BudgetSheetProps {
  open: boolean;
  onClose: () => void;
  onSaved: (msg: string) => void;
}

export function BudgetSheet({ open, onClose, onSaved }: BudgetSheetProps) {
  const { state, updateBudgets } = useFinance();
  const [monthly, setMonthly] = useState('');
  const [catLimits, setCatLimits] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setMonthly(state.budgets.monthlyLimit ? String(state.budgets.monthlyLimit) : '');
    const map: Record<string, string> = {};
    for (const [k, v] of Object.entries(state.budgets.categoryLimits)) {
      if (v > 0) map[k] = String(v);
    }
    setCatLimits(map);
  }, [open, state.budgets]);

  const expenseCategories = state.categories.filter((c) => c.type === 'expense');
  const currency = state.settings.currencySymbol;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const monthlyNum = Number(monthly);
    const cleanedCats: Record<string, number> = {};
    for (const [k, v] of Object.entries(catLimits)) {
      const n = Number(v);
      if (n > 0) cleanedCats[k] = n;
    }
    updateBudgets({
      monthlyLimit: monthlyNum > 0 ? monthlyNum : null,
      categoryLimits: cleanedCats,
    });
    onSaved('Budgets saved');
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Budget Setting">
      <form onSubmit={handleSave} className="p-4 space-y-5">
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-1.5">
            Monthly Overall Limit ({currency})
          </label>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="e.g., 5000 (leave blank for none)"
            value={monthly}
            onChange={(e) => setMonthly(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[15px] text-[var(--text-primary)] outline-none focus:border-[var(--coral)] tabular-nums"
          />
        </div>

        <div className="space-y-2.5">
          <div className="text-[12px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            Category Limits ({currency})
          </div>
          {expenseCategories.map((cat) => (
            <div key={cat.id} className="flex items-center gap-3">
              <span className="flex-1 text-[14px] text-[var(--text-primary)] truncate">
                {cat.emoji ? `${cat.emoji} ` : ''}
                {cat.name}
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                placeholder="No limit"
                value={catLimits[cat.id] ?? ''}
                onChange={(e) => setCatLimits((prev) => ({ ...prev, [cat.id]: e.target.value }))}
                className="w-[120px] px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-[13.5px] text-right text-[var(--text-primary)] outline-none focus:border-[var(--coral)] tabular-nums"
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-[var(--coral)] text-white text-[15px] font-semibold hover:opacity-95 cursor-pointer"
        >
          Save Budgets
        </button>
      </form>
    </BottomSheet>
  );
}
