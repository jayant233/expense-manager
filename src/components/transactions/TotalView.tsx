import { ChevronRight, Coins, FileSpreadsheet, NotebookPen } from 'lucide-react';
import type { Account, BudgetConfig, Category, Transaction } from '../../types/finance';
import { computeCategoryBreakdown, computeSummary, computeTotalScreenStats, getMonthTransactions } from '../../utils/calc';
import { formatCurrency, formatMonthRangeShort } from '../../utils/format';

interface TotalViewProps {
  year: number;
  monthIndex: number;
  allTransactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  budgets: BudgetConfig;
  currencySymbol: string;
  onOpenBudget: () => void;
  onExportExcel: () => void;
}

export function TotalView({
  year,
  monthIndex,
  allTransactions,
  accounts,
  categories,
  budgets,
  currencySymbol,
  onOpenBudget,
  onExportExcel,
}: TotalViewProps) {
  const stats = computeTotalScreenStats(year, monthIndex, allTransactions, accounts);
  const monthTxs = getMonthTransactions(allTransactions, year, monthIndex);
  const currentExpenses = computeSummary(monthTxs).expenses;
  const categoryBreakdown = computeCategoryBreakdown(monthTxs, 'expense', categories);

  const hasMonthlyBudget = budgets.monthlyLimit !== null && budgets.monthlyLimit > 0;
  const budgetPct = hasMonthlyBudget ? Math.min(100, Math.round((currentExpenses / budgets.monthlyLimit!) * 100)) : 0;
  const isOverBudget = hasMonthlyBudget && currentExpenses > budgets.monthlyLimit!;

  const categoryLimitEntries = Object.entries(budgets.categoryLimits).filter(([, limit]) => limit > 0);

  return (
    <div className="px-4 py-4 pb-24 space-y-5 bg-[var(--surface)] min-h-full">
      {/* Budget Row */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
            <NotebookPen className="w-5 h-5" strokeWidth={1.7} />
            <span className="text-[18px] font-medium">Budget</span>
          </div>
          <button
            type="button"
            onClick={onOpenBudget}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)] text-[13px] font-medium hover:bg-[var(--border)] transition-colors cursor-pointer"
          >
            <span>Budget Setting</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Live Budget Progress Card (appears when user configures budgets) */}
        {(hasMonthlyBudget || categoryLimitEntries.length > 0) && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            {hasMonthlyBudget && (
              <div>
                <div className="flex items-center justify-between text-[13px] mb-1.5">
                  <span className="font-medium text-[var(--text-primary)]">Monthly Limit</span>
                  <span className={`tabular-nums font-medium ${isOverBudget ? 'text-[var(--expense)]' : 'text-[var(--text-secondary)]'}`}>
                    {formatCurrency(currentExpenses, currencySymbol)} / {formatCurrency(budgets.monthlyLimit!, currencySymbol)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isOverBudget ? 'bg-[var(--coral)]' : budgetPct >= 80 ? 'bg-[#FBC946]' : 'bg-[#4ADE80]'
                    }`}
                    style={{ width: `${budgetPct}%` }}
                  />
                </div>
              </div>
            )}

            {categoryLimitEntries.map(([catId, limit]) => {
              const cat = categories.find((c) => c.id === catId);
              if (!cat) return null;
              const spent = categoryBreakdown.find((b) => b.categoryId === catId)?.amount ?? 0;
              const pct = Math.min(100, Math.round((spent / limit) * 100));
              const over = spent > limit;
              return (
                <div key={catId}>
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <span className="text-[var(--text-primary)]">
                      {cat.emoji ? `${cat.emoji} ` : ''}
                      {cat.name}
                    </span>
                    <span className={`tabular-nums ${over ? 'text-[var(--expense)] font-medium' : 'text-[var(--text-secondary)]'}`}>
                      {formatCurrency(spent, currencySymbol)} / {formatCurrency(limit, currencySymbol)}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: over ? '#F25C54' : cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="-mx-4 h-px bg-[var(--border)]" />

      {/* Accounts Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
            <Coins className="w-5 h-5" strokeWidth={1.7} />
            <span className="text-[18px] font-medium">Accounts</span>
          </div>
          <span className="text-[13px] text-[var(--text-secondary)] tabular-nums">
            {formatMonthRangeShort(year, monthIndex)}
          </span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4 space-y-3.5 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between text-[14.5px]">
            <span className="text-[var(--text-secondary)]">Compared Expenses (Last month)</span>
            <span className="text-[var(--text-primary)] font-medium tabular-nums">{stats.comparedPct}%</span>
          </div>
          <div className="flex items-center justify-between text-[14.5px]">
            <span className="text-[var(--text-secondary)]">Expenses (Bank, Cash, Wallet)</span>
            <span className="text-[var(--text-primary)] font-medium tabular-nums">
              {formatCurrency(stats.cashAccountsExpenses, currencySymbol)}
            </span>
          </div>
          {stats.cardExpenses > 0 && (
            <div className="flex items-center justify-between text-[14.5px]">
              <span className="text-[var(--text-secondary)]">Expenses (Card)</span>
              <span className="text-[var(--text-primary)] font-medium tabular-nums">
                {formatCurrency(stats.cardExpenses, currencySymbol)}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between text-[14.5px]">
            <span className="text-[var(--text-secondary)]">Transfers</span>
            <span className="text-[var(--text-primary)] font-medium tabular-nums">
              {formatCurrency(stats.transfersTotal, currencySymbol)}
            </span>
          </div>
        </div>

        {/* Export Data to Excel Button */}
        <button
          type="button"
          onClick={onExportExcel}
          className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] text-[14.5px] font-medium hover:bg-[var(--bg-subtle)] active:scale-[0.99] transition-all cursor-pointer shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
        >
          <FileSpreadsheet className="w-5 h-5 text-[#1D6F42]" strokeWidth={1.8} />
          <span>Export data to Excel</span>
        </button>
      </div>
    </div>
  );
}
