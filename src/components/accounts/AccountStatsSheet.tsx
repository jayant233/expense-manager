import { BottomSheet } from '../layout/BottomSheet';
import type { AccountsSummary } from '../../utils/calc';
import { formatCurrency } from '../../utils/format';

interface AccountStatsSheetProps {
  open: boolean;
  summary: AccountsSummary;
  currencySymbol: string;
  onClose: () => void;
}

export function AccountStatsSheet({ open, summary, currencySymbol, onClose }: AccountStatsSheetProps) {
  const maxBar = Math.max(summary.assets, summary.liabilities, 1);

  return (
    <BottomSheet open={open} onClose={onClose} title="Accounts Overview">
      <div className="p-4 space-y-5">
        <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[var(--bg-subtle)] text-center tabular-nums">
          <div>
            <div className="text-[11.5px] text-[var(--text-secondary)]">Assets</div>
            <div className="text-[14px] font-semibold text-[var(--blue)] mt-0.5">
              {formatCurrency(summary.assets, currencySymbol)}
            </div>
          </div>
          <div>
            <div className="text-[11.5px] text-[var(--text-secondary)]">Liabilities</div>
            <div className="text-[14px] font-semibold text-[var(--expense)] mt-0.5">
              {formatCurrency(summary.liabilities, currencySymbol)}
            </div>
          </div>
          <div>
            <div className="text-[11.5px] text-[var(--text-secondary)]">Net Worth</div>
            <div className="text-[14px] font-semibold text-[var(--text-primary)] mt-0.5">
              {formatCurrency(summary.total, currencySymbol)}
            </div>
          </div>
        </div>

        {/* Comparison Bars */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-[13px] mb-1">
              <span className="text-[var(--text-primary)] font-medium">Total Assets</span>
              <span className="text-[var(--blue)] tabular-nums font-medium">
                {formatCurrency(summary.assets, currencySymbol)}
              </span>
            </div>
            <div className="h-3 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--blue)] transition-all duration-300"
                style={{ width: `${Math.round((summary.assets / maxBar) * 100)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[13px] mb-1">
              <span className="text-[var(--text-primary)] font-medium">Total Liabilities</span>
              <span className="text-[var(--expense)] tabular-nums font-medium">
                {formatCurrency(summary.liabilities, currencySymbol)}
              </span>
            </div>
            <div className="h-3 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--expense)] transition-all duration-300"
                style={{ width: `${Math.round((summary.liabilities / maxBar) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Group Totals */}
        <div className="rounded-xl border border-[var(--border)] divide-y divide-[var(--border)]">
          {(['Cash', 'Accounts', 'Card'] as const).map((group) => {
            const val =
              group === 'Card' ? -summary.groupTotals.CardPayable : summary.groupTotals[group];
            return (
              <div key={group} className="flex items-center justify-between px-4 py-3 text-[14px]">
                <span className="font-medium text-[var(--text-primary)]">{group}</span>
                <span
                  className={`tabular-nums font-semibold ${
                    val > 0 ? 'text-[var(--blue)]' : val < 0 ? 'text-[var(--expense)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {formatCurrency(val, currencySymbol)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </BottomSheet>
  );
}
