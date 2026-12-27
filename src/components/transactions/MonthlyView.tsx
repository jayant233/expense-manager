import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { Transaction } from '../../types/finance';
import { buildMonthlyBreakdown, type WeekSlice } from '../../utils/calc';
import { formatCurrency, formatFullMonthYear } from '../../utils/format';

interface MonthlyViewProps {
  year: number;
  transactions: Transaction[];
  referenceToday: string;
  currencySymbol: string;
  onSelectWeek: (week: WeekSlice, monthIndex: number) => void;
}

export function MonthlyView({
  year,
  transactions,
  referenceToday,
  currencySymbol,
  onSelectWeek,
}: MonthlyViewProps) {
  const months = buildMonthlyBreakdown(year, transactions, referenceToday);
  const currentMonthIdx = Number(referenceToday.split('-')[1] || 12) - 1;
  const currentYearNum = Number(referenceToday.split('-')[0] || year);

  const [expanded, setExpanded] = useState<Set<number>>(() => {
    const initial = new Set<number>();
    const activeMonths = months.filter((m) => m.txCount > 0);
    if (activeMonths.length > 0) {
      initial.add(activeMonths[0].monthIndex);
    } else if (year === currentYearNum) {
      initial.add(currentMonthIdx);
    } else {
      initial.add(11);
    }
    return initial;
  });
  const [showEmptyMonths, setShowEmptyMonths] = useState(false);

  const toggleMonth = (monthIndex: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(monthIndex)) next.delete(monthIndex);
      else next.add(monthIndex);
      return next;
    });
  };

  const activeMonths = months.filter(
    (m) => m.txCount > 0 || (year === currentYearNum && m.monthIndex === currentMonthIdx)
  );
  const emptyMonths = months.filter(
    (m) => m.txCount === 0 && !(year === currentYearNum && m.monthIndex === currentMonthIdx)
  );
  const visibleMonths = showEmptyMonths ? months : activeMonths;

  return (
    <div className="p-3.5 pb-24 space-y-3 bg-[var(--bg-subtle)] min-h-full">
      {visibleMonths.length === 0 ? (
        <div className="py-12 text-center bg-[var(--surface)] rounded-2xl border border-[var(--border)] px-6">
          <div className="text-2xl mb-2">📅</div>
          <p className="text-[14.5px] font-medium text-[var(--text-primary)]">No entries in {year}</p>
          <p className="text-[12.5px] text-[var(--text-secondary)] mt-1">
            Add an expense or income to see your monthly summary here.
          </p>
        </div>
      ) : (
        visibleMonths.map((month) => {
          const isOpen = expanded.has(month.monthIndex);
          const spentRatio =
            month.income > 0
              ? Math.min(100, Math.round((month.expenses / month.income) * 100))
              : month.expenses > 0
                ? 100
                : 0;
          const isPositive = month.total >= 0;

          return (
            <section
              key={month.monthIndex}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
            >
              {/* Month Card Header */}
              <button
                type="button"
                onClick={() => toggleMonth(month.monthIndex)}
                className="w-full p-4 text-left hover:bg-[var(--bg-subtle)]/40 active:bg-[var(--bg-subtle)]/70 transition-colors cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="text-[16px] font-semibold text-[var(--text-primary)] truncate">
                      {formatFullMonthYear(year, month.monthIndex)}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[11px] font-medium text-[var(--text-secondary)] shrink-0">
                      {month.txCount} {month.txCount === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronDown className="w-5 h-5 text-[var(--text-secondary)] shrink-0" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-[var(--text-secondary)] shrink-0" />
                  )}
                </div>

                {/* Clear 3-Column Labeled Totals */}
                <div className="grid grid-cols-3 gap-2 tabular-nums">
                  <div className="rounded-xl bg-[var(--bg-subtle)]/75 px-2.5 py-2">
                    <div className="text-[11px] font-medium text-[var(--text-secondary)]">Income</div>
                    <div className="text-[13.5px] font-semibold text-[var(--blue)] mt-0.5 truncate">
                      {formatCurrency(month.income, currencySymbol)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-subtle)]/75 px-2.5 py-2">
                    <div className="text-[11px] font-medium text-[var(--text-secondary)]">Expenses</div>
                    <div className="text-[13.5px] font-semibold text-[var(--expense)] mt-0.5 truncate">
                      {formatCurrency(month.expenses, currencySymbol)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-subtle)]/75 px-2.5 py-2">
                    <div className="text-[11px] font-medium text-[var(--text-secondary)]">Net</div>
                    <div
                      className={`text-[13.5px] font-semibold mt-0.5 truncate ${
                        month.total === 0
                          ? 'text-[var(--text-primary)]'
                          : isPositive
                            ? 'text-[#16A34A]'
                            : 'text-[var(--expense)]'
                      }`}
                    >
                      {formatCurrency(month.total, currencySymbol)}
                    </div>
                  </div>
                </div>

                {/* Simple Spend vs Income Progress Bar */}
                {(month.income > 0 || month.expenses > 0) && (
                  <div className="space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${spentRatio}%`,
                          backgroundColor: month.expenses > month.income ? '#F25C54' : '#2F80ED',
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[10.5px] text-[var(--text-muted)]">
                      <span>
                        {month.income > 0
                          ? `${spentRatio}% of income spent`
                          : 'Expenses recorded without income'}
                      </span>
                      <span>Tap to {isOpen ? 'hide' : 'view'} weeks</span>
                    </div>
                  </div>
                )}
              </button>

              {/* Clean Within-Month Week Breakdown */}
              {isOpen && (
                <div className="border-t border-[var(--border)] bg-[var(--surface)]">
                  <div className="grid grid-cols-[1.2fr_1fr_1fr_1fr] px-4 py-2 bg-[var(--bg-subtle)]/60 text-[10.5px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    <span>Week</span>
                    <span className="text-right">Income</span>
                    <span className="text-right">Spent</span>
                    <span className="text-right">Net</span>
                  </div>

                  <div className="divide-y divide-[var(--border)]/70">
                    {month.weeks.map((week) => (
                      <button
                        key={week.startDate}
                        type="button"
                        onClick={() => onSelectWeek(week, month.monthIndex)}
                        className={`w-full grid grid-cols-[1.2fr_1fr_1fr_1fr] items-center px-4 py-3 text-left transition-colors cursor-pointer ${
                          week.isCurrentWeek
                            ? 'bg-[var(--week-highlight)]'
                            : 'hover:bg-[var(--bg-subtle)]/60 active:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                              Week {week.weekNumber}
                            </span>
                            {week.isCurrentWeek && (
                              <span className="px-1.5 py-[1px] rounded bg-[var(--coral)] text-white text-[9.5px] font-semibold">
                                Now
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)] mt-0.5 tabular-nums">
                            {week.dateRangeLabel}
                          </div>
                        </div>

                        <span className="text-[12.5px] text-right font-medium text-[var(--blue)] tabular-nums">
                          {week.income > 0 ? formatCurrency(week.income, currencySymbol) : '—'}
                        </span>
                        <span className="text-[12.5px] text-right font-medium text-[var(--expense)] tabular-nums">
                          {week.expenses > 0 ? formatCurrency(week.expenses, currencySymbol) : '—'}
                        </span>
                        <span
                          className={`text-[12.5px] text-right font-semibold tabular-nums ${
                            week.total === 0
                              ? 'text-[var(--text-muted)]'
                              : week.total > 0
                                ? 'text-[#16A34A]'
                                : 'text-[var(--expense)]'
                          }`}
                        >
                          {week.income > 0 || week.expenses > 0
                            ? formatCurrency(week.total, currencySymbol)
                            : '—'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })
      )}

      {/* Toggle to show/hide months with no entries */}
      {emptyMonths.length > 0 && (
        <button
          type="button"
          onClick={() => setShowEmptyMonths((v) => !v)}
          className="w-full py-2.5 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)]/70 text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          {showEmptyMonths
            ? 'Hide empty months'
            : `Show ${emptyMonths.length} empty ${emptyMonths.length === 1 ? 'month' : 'months'}`}
        </button>
      )}
    </div>
  );
}
