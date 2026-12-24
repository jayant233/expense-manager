import { useState } from 'react';
import type { Transaction } from '../../types/finance';
import { buildMonthlyBreakdown, type WeekSlice } from '../../utils/calc';
import { formatCurrency, formatMonthRangeDDMM, formatShortMonth } from '../../utils/format';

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
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set([11]));

  const toggleMonth = (monthIndex: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(monthIndex)) next.delete(monthIndex);
      else next.add(monthIndex);
      return next;
    });
  };

  return (
    <div className="pb-24 divide-y divide-[var(--border)] bg-[var(--surface)]">
      {months.map((month) => {
        const isOpen = expanded.has(month.monthIndex);
        return (
          <div key={month.monthIndex}>
            {/* Month Header Row */}
            <button
              type="button"
              onClick={() => toggleMonth(month.monthIndex)}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-[var(--bg-subtle)]/50 active:bg-[var(--bg-subtle)] transition-colors cursor-pointer text-left"
            >
              <div>
                <div className="text-[16px] font-semibold text-[var(--text-primary)] leading-tight">
                  {formatShortMonth(month.monthIndex)}
                </div>
                {isOpen && (
                  <div className="text-[12px] text-[var(--text-secondary)] mt-1 tabular-nums">
                    {formatMonthRangeDDMM(year, month.monthIndex)}
                  </div>
                )}
              </div>

              <div className="flex items-start gap-6 tabular-nums">
                <span className="text-[14px] font-medium text-[var(--blue)] min-w-[78px] text-right">
                  {formatCurrency(month.income, currencySymbol)}
                </span>
                <div className="flex flex-col items-end min-w-[84px]">
                  <span className="text-[14px] font-medium text-[var(--expense)]">
                    {formatCurrency(month.expenses, currencySymbol)}
                  </span>
                  <span className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    {formatCurrency(month.total, currencySymbol)}
                  </span>
                </div>
              </div>
            </button>

            {/* Expanded Week Rows */}
            {isOpen && (
              <div className="border-t border-[var(--border)] divide-y divide-[var(--border)]/70">
                {month.weeks.map((week) => (
                  <button
                    key={week.startDate}
                    type="button"
                    onClick={() => onSelectWeek(week, month.monthIndex)}
                    className={`w-full flex items-center justify-between pl-7 pr-4 py-3 text-left transition-colors cursor-pointer ${
                      week.isCurrentWeek
                        ? 'bg-[var(--week-highlight)]'
                        : 'bg-[var(--surface)] hover:bg-[var(--bg-subtle)]/60'
                    }`}
                  >
                    <span className="text-[13.5px] text-[var(--text-primary)] tabular-nums">{week.label}</span>
                    <div className="flex items-start gap-6 tabular-nums">
                      <span className="text-[13.5px] text-[var(--blue)] min-w-[78px] text-right">
                        {formatCurrency(week.income, currencySymbol)}
                      </span>
                      <div className="flex flex-col items-end min-w-[84px]">
                        <span className="text-[13.5px] text-[var(--expense)]">
                          {formatCurrency(week.expenses, currencySymbol)}
                        </span>
                        <span className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                          {week.isCurrentWeek ? 'Total ' : ''}
                          {formatCurrency(week.total, currencySymbol)}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
