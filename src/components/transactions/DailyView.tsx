import { Star, ArrowRightLeft } from 'lucide-react';
import type { Account, Category, Transaction } from '../../types/finance';
import { groupByDay } from '../../utils/calc';
import { formatCurrency, formatDayName, formatDotMonthYear, getDayOfWeekIndex } from '../../utils/format';

interface DailyViewProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  currencySymbol: string;
  onSelectTransaction: (tx: Transaction) => void;
  onAddForDate?: (date: string) => void;
}

export function DailyView({
  transactions,
  categories,
  accounts,
  currencySymbol,
  onSelectTransaction,
  onAddForDate,
}: DailyViewProps) {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const accMap = new Map(accounts.map((a) => [a.id, a]));
  const groups = groupByDay(transactions);

  if (groups.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[var(--bg-subtle)] flex items-center justify-center text-2xl mb-3">
          📒
        </div>
        <p className="text-[15px] font-medium text-[var(--text-primary)]">No transactions yet</p>
        <p className="text-[13px] text-[var(--text-secondary)] mt-1">
          Tap the <span className="font-semibold text-[var(--coral)]">+</span> button below to add your first entry.
        </p>
      </div>
    );
  }

  return (
    <div className="pb-24">
      {groups.map((group) => {
        const dow = getDayOfWeekIndex(group.date);
        const dayName = formatDayName(group.date);
        const pillColor =
          dow === 0
            ? 'bg-[var(--coral)] text-white'
            : dow === 6
              ? 'bg-[var(--blue)] text-white'
              : 'bg-[var(--day-pill-bg)] text-white';

        return (
          <section key={group.date} className="bg-[var(--surface)] border-b-[6px] border-[var(--bg-subtle)]">
            {/* Day Header */}
            <button
              type="button"
              onClick={() => onAddForDate?.(group.date)}
              className="w-full flex items-center justify-between px-4 py-2.5 border-b border-[var(--border)] active:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span className="text-[20px] font-bold leading-none text-[var(--text-primary)] tabular-nums">
                  {String(group.dayNumber).padStart(2, '0')}
                </span>
                <span className={`px-1.5 py-[2px] rounded text-[11px] font-medium leading-tight ${pillColor}`}>
                  {dayName}
                </span>
                <span className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                  {formatDotMonthYear(group.date)}
                </span>
              </div>

              <div className="flex items-center gap-4 text-[13px] font-medium tabular-nums">
                <span className="text-[var(--blue)] min-w-[68px] text-right">
                  {formatCurrency(group.income, currencySymbol)}
                </span>
                <span className="text-[var(--expense)] min-w-[68px] text-right">
                  {formatCurrency(group.expenses, currencySymbol)}
                </span>
              </div>
            </button>

            {/* Transactions */}
            <div className="divide-y divide-[var(--border)]/60">
              {group.transactions.map((tx) => {
                const cat = catMap.get(tx.categoryId ?? '');
                const acc = accMap.get(tx.accountId);
                const toAcc = tx.toAccountId ? accMap.get(tx.toAccountId) : undefined;
                const isTransfer = tx.type === 'transfer';
                const label = isTransfer ? 'Transfer' : (cat?.name ?? 'Other');
                const emoji = isTransfer ? '' : (cat?.emoji ?? '');
                const accountText = isTransfer
                  ? `${acc?.name ?? ''} → ${toAcc?.name ?? ''}`
                  : (acc?.name ?? '');

                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onSelectTransaction(tx)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--bg-subtle)]/60 active:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
                  >
                    {/* Category Column */}
                    <div className="w-[104px] shrink-0 flex items-center gap-1.5 min-w-0">
                      {isTransfer ? (
                        <ArrowRightLeft className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
                      ) : emoji ? (
                        <span className="text-[15px] leading-none shrink-0">{emoji}</span>
                      ) : null}
                      <span className="text-[13px] text-[var(--text-secondary)] truncate">{label}</span>
                    </div>

                    {/* Note + Account Column */}
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[14px] text-[var(--text-primary)] truncate">
                          {tx.note || accountText}
                        </span>
                        {tx.starred && (
                          <Star className="w-3.5 h-3.5 fill-[#FBC946] text-[#FBC946] shrink-0" />
                        )}
                      </div>
                      {tx.note && (
                        <span className="text-[12px] text-[var(--text-secondary)] truncate">{accountText}</span>
                      )}
                    </div>

                    {/* Amount Column */}
                    <span
                      className={`shrink-0 text-[14px] font-medium tabular-nums ${
                        tx.type === 'income'
                          ? 'text-[var(--blue)]'
                          : tx.type === 'expense'
                            ? 'text-[var(--expense)]'
                            : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {formatCurrency(tx.amount, currencySymbol)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
