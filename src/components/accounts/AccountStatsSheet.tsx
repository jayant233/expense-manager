import { BottomSheet } from '../layout/BottomSheet';
import type { AccountOverview } from '../../utils/calc';
import { formatCurrency, formatShortMonth } from '../../utils/format';

interface AccountStatsSheetProps {
  open: boolean;
  overview: AccountOverview;
  monthIndex: number;
  currencySymbol: string;
  onClose: () => void;
}

export function AccountStatsSheet({
  open,
  overview,
  monthIndex,
  currencySymbol,
  onClose,
}: AccountStatsSheetProps) {
  const maxBalance = Math.max(...overview.items.map((i) => Math.abs(i.availableBalance)), 1);
  const maxSpent = Math.max(...overview.items.map((i) => i.spentThisMonth), 1);
  const shortMonth = formatShortMonth(monthIndex);

  return (
    <BottomSheet open={open} onClose={onClose} title="Accounts Summary">
      <div className="p-4 space-y-5">
        <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[var(--bg-subtle)] text-center tabular-nums">
          <div>
            <div className="text-[11px] text-[var(--text-secondary)]">Total Balance</div>
            <div
              className={`text-[13.5px] font-semibold mt-0.5 truncate ${
                overview.totalAvailableBalance < 0 ? 'text-[var(--expense)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {formatCurrency(overview.totalAvailableBalance, currencySymbol)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-secondary)]">Added ({shortMonth})</div>
            <div className="text-[13.5px] font-semibold text-[var(--blue)] mt-0.5 truncate">
              {formatCurrency(overview.totalAddedThisMonth, currencySymbol)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-secondary)]">Spent ({shortMonth})</div>
            <div className="text-[13.5px] font-semibold text-[var(--expense)] mt-0.5 truncate">
              {formatCurrency(overview.totalSpentThisMonth, currencySymbol)}
            </div>
          </div>
        </div>

        {/* Available Balance per Account */}
        <div className="space-y-3">
          <h3 className="text-[12px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            Available Balance by Account
          </h3>
          {overview.items.map((item) => {
            const pct = Math.max(4, Math.round((Math.abs(item.availableBalance) / maxBalance) * 100));
            return (
              <div key={item.account.id}>
                <div className="flex justify-between text-[13px] mb-1">
                  <span className="text-[var(--text-primary)] font-medium">{item.account.name}</span>
                  <span
                    className={`tabular-nums font-semibold ${
                      item.availableBalance < 0 ? 'text-[var(--expense)]' : 'text-[var(--blue)]'
                    }`}
                  >
                    {formatCurrency(item.availableBalance, currencySymbol)}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.availableBalance < 0 ? 'bg-[var(--expense)]' : 'bg-[var(--blue)]'
                    }`}
                    style={{ width: `${item.availableBalance === 0 ? 0 : pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Spent This Month per Account */}
        <div className="space-y-3">
          <h3 className="text-[12px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            Spent in {shortMonth} by Account
          </h3>
          {overview.items.map((item) => {
            const pct = Math.max(4, Math.round((item.spentThisMonth / maxSpent) * 100));
            return (
              <div key={`sp-${item.account.id}`}>
                <div className="flex justify-between text-[13px] mb-1">
                  <span className="text-[var(--text-primary)] font-medium">{item.account.name}</span>
                  <span className="text-[var(--expense)] tabular-nums font-semibold">
                    {formatCurrency(item.spentThisMonth, currencySymbol)}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--coral)] transition-all duration-300"
                    style={{ width: `${item.spentThisMonth === 0 ? 0 : pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </BottomSheet>
  );
}
