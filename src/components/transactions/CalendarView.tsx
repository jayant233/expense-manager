import type { Transaction } from '../../types/finance';
import { buildCalendarGrid } from '../../utils/calc';
import { formatNumber } from '../../utils/format';

interface CalendarViewProps {
  year: number;
  monthIndex: number;
  transactions: Transaction[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView({
  year,
  monthIndex,
  transactions,
  selectedDate,
  onSelectDate,
}: CalendarViewProps) {
  const cells = buildCalendarGrid(year, monthIndex, transactions, selectedDate);

  return (
    <div className="flex flex-col flex-1 bg-[var(--surface)] pb-20">
      {/* Weekday Header */}
      <div className="grid grid-cols-7 border-b border-[var(--border)] bg-[var(--surface)]">
        {WEEKDAYS.map((day, idx) => (
          <div
            key={day}
            className={`py-1.5 text-center text-[11px] font-medium ${
              idx === 0
                ? 'text-[var(--coral)]'
                : idx === 6
                  ? 'text-[var(--blue)]'
                  : 'text-[var(--text-secondary)]'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* 7x6 Calendar Grid */}
      <div className="grid grid-cols-7 flex-1 auto-rows-[minmax(82px,1fr)]">
        {cells.map((cell) => {
          const isHighlighted = cell.date === selectedDate;
          return (
            <button
              key={cell.date}
              type="button"
              onClick={() => onSelectDate(cell.date)}
              className={`relative flex flex-col justify-between p-1 border-b border-r border-[var(--border)]/80 text-left transition-colors cursor-pointer ${
                !cell.isCurrentMonth
                  ? 'bg-[var(--bg-subtle)]/90'
                  : 'bg-[var(--surface)] hover:bg-[var(--bg-subtle)]/50 active:bg-[var(--bg-subtle)]'
              }`}
            >
              {/* Day Number / Badge */}
              <div className="flex items-start justify-start">
                <span
                  className={`inline-block text-[11px] leading-tight tabular-nums ${
                    isHighlighted
                      ? 'bg-[var(--today-badge)] text-white px-1.5 py-[1px] rounded-[2px] font-semibold min-w-[26px] text-center'
                      : !cell.isCurrentMonth
                        ? 'text-[var(--text-muted)] px-0.5'
                        : cell.dayOfWeek === 0
                          ? 'text-[var(--coral)] px-0.5'
                          : cell.dayOfWeek === 6
                            ? 'text-[var(--blue)] px-0.5'
                            : 'text-[var(--text-primary)] px-0.5'
                  }`}
                >
                  {cell.dayLabel}
                </span>
              </div>

              {/* Stacked Income / Expense / Net Totals */}
              {(cell.income > 0 || cell.expenses > 0) && (
                <div className="flex flex-col items-end gap-[1px] text-[9.5px] leading-[1.15] font-medium tabular-nums tracking-tight w-full overflow-hidden">
                  {cell.income > 0 && (
                    <span className="text-[var(--blue)] truncate max-w-full">
                      {formatNumber(cell.income)}
                    </span>
                  )}
                  {cell.expenses > 0 && (
                    <span className="text-[var(--expense)] truncate max-w-full">
                      {formatNumber(cell.expenses)}
                    </span>
                  )}
                  {cell.income > 0 && cell.expenses > 0 && (
                    <span className="text-[var(--text-primary)] truncate max-w-full">
                      {formatNumber(cell.net)}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
