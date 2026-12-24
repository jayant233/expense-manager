import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { StatsPeriod, Transaction } from '../../types/finance';
import { useFinance } from '../../store/FinanceContext';
import {
  computeCategoryBreakdown,
  computeSummary,
  getMonthTransactions,
  getPeriodTransactions,
  getYearTransactions,
  type CategorySlice,
} from '../../utils/calc';
import {
  formatCurrency,
  formatMonthYear,
  formatNumber,
  formatWeekLabel,
  getWeekBounds,
  toLocalDateString,
} from '../../utils/format';
import { PieChart } from './PieChart';
import { BottomSheet } from '../layout/BottomSheet';

interface StatsTabProps {
  year: number;
  monthIndex: number;
  onChangeMonth: (delta: number) => void;
  onChangeYear: (delta: number) => void;
  onEditTransaction: (tx: Transaction) => void;
}

const PERIOD_OPTIONS: { id: StatsPeriod; label: string }[] = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'annually', label: 'Annually' },
  { id: 'period', label: 'Period' },
];

export function StatsTab({
  year,
  monthIndex,
  onChangeMonth,
  onChangeYear,
  onEditTransaction,
}: StatsTabProps) {
  const { state } = useFinance();
  const [period, setPeriod] = useState<StatsPeriod>('monthly');
  const [metric, setMetric] = useState<'income' | 'expense'>('expense');
  const [menuOpen, setMenuOpen] = useState(false);
  const [weekAnchor, setWeekAnchor] = useState<Date>(() => new Date(year, monthIndex, 24));
  const [customStart, setCustomStart] = useState(() => `${year}-${String(monthIndex + 1).padStart(2, '0')}-01`);
  const [customEnd, setCustomEnd] = useState(() => {
    const last = new Date(year, monthIndex + 1, 0).getDate();
    return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(last).padStart(2, '0')}`;
  });
  const [selectedSlice, setSelectedSlice] = useState<CategorySlice | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [menuOpen]);

  const currency = state.settings.currencySymbol;

  let periodTxs: Transaction[];
  let headerLabel: string;

  if (period === 'weekly') {
    const { start, end } = getWeekBounds(weekAnchor);
    periodTxs = getPeriodTransactions(state.transactions, toLocalDateString(start), toLocalDateString(end));
    headerLabel = formatWeekLabel(weekAnchor);
  } else if (period === 'annually') {
    periodTxs = getYearTransactions(state.transactions, year);
    headerLabel = String(year);
  } else if (period === 'period') {
    periodTxs = getPeriodTransactions(state.transactions, customStart, customEnd);
    headerLabel = 'Custom Range';
  } else {
    periodTxs = getMonthTransactions(state.transactions, year, monthIndex);
    headerLabel = formatMonthYear(year, monthIndex);
  }

  const summary = computeSummary(periodTxs);
  const slices = computeCategoryBreakdown(periodTxs, metric, state.categories);

  const handleStep = (delta: number) => {
    if (period === 'weekly') {
      setWeekAnchor((prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + delta * 7));
    } else if (period === 'annually') {
      onChangeYear(delta);
    } else if (period === 'monthly') {
      onChangeMonth(delta);
    }
  };

  const currentPeriodLabel = PERIOD_OPTIONS.find((p) => p.id === period)?.label ?? 'Monthly';

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[var(--surface)]">
      {/* Header */}
      <header className="shrink-0 relative flex items-center justify-between px-3 pt-3 pb-2 bg-[var(--surface)]">
        <div className="flex items-center gap-1 min-w-0">
          {period !== 'period' && (
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous period"
              className="p-1.5 rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={1.8} />
            </button>
          )}
          <span
            className={`font-medium text-[var(--text-primary)] tabular-nums truncate ${
              period === 'weekly' ? 'text-[15px]' : 'text-[18px] min-w-[84px] text-center'
            }`}
          >
            {headerLabel}
          </span>
          {period !== 'period' && (
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next period"
              className="p-1.5 rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={1.8} />
            </button>
          )}
        </div>

        {/* Period Dropdown Button */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--text-secondary)]/60 bg-[var(--surface)] text-[14px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            <span>{currentPeriodLabel}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-[calc(100%+4px)] w-[185px] rounded-md bg-[var(--surface)] border border-[var(--border)] shadow-[0_10px_30px_rgba(0,0,0,0.16)] py-2 z-40 animate-fade-in">
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPeriod(opt.id);
                    setMenuOpen(false);
                  }}
                  className={`w-full text-left px-5 py-3 text-[15px] transition-colors cursor-pointer ${
                    period === opt.id
                      ? 'bg-[var(--bg-subtle)] font-medium text-[var(--text-primary)]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/70'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Optional Custom Date Range Inputs */}
      {period === 'period' && (
        <div className="shrink-0 flex items-center gap-2 px-4 py-2 bg-[var(--bg-subtle)] border-b border-[var(--border)]">
          <input
            type="date"
            value={customStart}
            onChange={(e) => setCustomStart(e.target.value)}
            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[12.5px] text-[var(--text-primary)] outline-none"
          />
          <span className="text-[var(--text-secondary)] text-[12px]">to</span>
          <input
            type="date"
            value={customEnd}
            onChange={(e) => setCustomEnd(e.target.value)}
            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[12.5px] text-[var(--text-primary)] outline-none"
          />
        </div>
      )}

      {/* 2-Column Segmented Tab: Income / Expenses */}
      <div className="shrink-0 grid grid-cols-2 border-b border-[var(--border)] bg-[var(--surface)] select-none">
        <button
          type="button"
          onClick={() => {
            setMetric('income');
            setSelectedSlice(null);
          }}
          className={`relative py-2.5 text-[14.5px] tabular-nums transition-colors cursor-pointer ${
            metric === 'income' ? 'font-semibold text-[var(--text-primary)]' : 'font-normal text-[var(--text-secondary)]'
          }`}
        >
          Income {formatCurrency(summary.income, currency)}
          {metric === 'income' && (
            <span className="absolute left-0 right-0 bottom-0 h-[2.5px] bg-[var(--coral)]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setMetric('expense');
            setSelectedSlice(null);
          }}
          className={`relative py-2.5 text-[14.5px] tabular-nums transition-colors cursor-pointer ${
            metric === 'expense' ? 'font-semibold text-[var(--text-primary)]' : 'font-normal text-[var(--text-secondary)]'
          }`}
        >
          Expenses {formatCurrency(summary.expenses, currency)}
          {metric === 'expense' && (
            <span className="absolute left-0 right-0 bottom-0 h-[2.5px] bg-[var(--coral)]" />
          )}
        </button>
      </div>

      {/* Scrollable Chart + Breakdown List */}
      <div className="flex-1 overflow-y-auto app-scroll pb-6">
        <div className="py-2 bg-[var(--surface)]">
          <PieChart
            slices={slices}
            activeId={selectedSlice?.categoryId ?? null}
            onSelectSlice={(slice) => setSelectedSlice(slice)}
          />
        </div>

        {/* Thick subtle separator matching reference */}
        <div className="h-[6px] bg-[var(--bg-subtle)] border-t border-[var(--border)]" />

        {/* Category Breakdown Rows */}
        <div className="divide-y divide-[var(--border)] bg-[var(--surface)]">
          {slices.length === 0 ? (
            <div className="py-10 text-center text-[13.5px] text-[var(--text-secondary)]">
              No {metric} entries recorded in this range.
            </div>
          ) : (
            slices.map((slice) => (
              <button
                key={slice.categoryId}
                type="button"
                onClick={() => setSelectedSlice(slice)}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[var(--bg-subtle)]/60 active:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                <span
                  className="inline-flex items-center justify-center min-w-[44px] px-2 py-1 rounded-[5px] text-[12px] font-semibold text-white tabular-nums shrink-0"
                  style={{ backgroundColor: slice.color }}
                >
                  {slice.roundedPct}%
                </span>
                <span className="flex-1 flex items-center gap-1.5 text-[15px] text-[var(--text-primary)] min-w-0 truncate">
                  {slice.emoji && <span className="text-[17px] leading-none">{slice.emoji}</span>}
                  <span className="truncate">{slice.name}</span>
                </span>
                <span className="text-[15px] font-normal text-[var(--text-primary)] tabular-nums shrink-0">
                  {formatCurrency(slice.amount, currency)}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Category Transactions Drill-down Sheet */}
      <BottomSheet
        open={Boolean(selectedSlice)}
        onClose={() => setSelectedSlice(null)}
        title={
          selectedSlice
            ? `${selectedSlice.emoji ? `${selectedSlice.emoji} ` : ''}${selectedSlice.name}`
            : ''
        }
        headerRight={
          selectedSlice && (
            <span
              className="px-2 py-0.5 rounded text-[12px] font-semibold text-white tabular-nums"
              style={{ backgroundColor: selectedSlice.color }}
            >
              {selectedSlice.pct.toFixed(1)}%
            </span>
          )
        }
      >
        {selectedSlice && (
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-subtle)]">
              <span className="text-[13px] text-[var(--text-secondary)]">
                {selectedSlice.transactions.length}{' '}
                {selectedSlice.transactions.length === 1 ? 'transaction' : 'transactions'}
              </span>
              <span className="text-[15px] font-semibold text-[var(--text-primary)] tabular-nums">
                {formatCurrency(selectedSlice.amount, currency)}
              </span>
            </div>

            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] overflow-hidden">
              {selectedSlice.transactions.map((tx) => {
                const acc = state.accounts.find((a) => a.id === tx.accountId);
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => {
                      setSelectedSlice(null);
                      onEditTransaction(tx);
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-3 text-left hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-[14px] text-[var(--text-primary)] font-medium truncate">
                        {tx.note || acc?.name || selectedSlice.name}
                      </div>
                      <div className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                        {tx.date} · {acc?.name ?? ''}
                      </div>
                    </div>
                    <span
                      className={`text-[14px] font-semibold tabular-nums shrink-0 ${
                        tx.type === 'income' ? 'text-[var(--blue)]' : 'text-[var(--expense)]'
                      }`}
                    >
                      {currency} {formatNumber(tx.amount)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
