import type { Account, Category, FilterState, TransactionType } from '../../types/finance';
import { EMPTY_FILTERS } from '../../types/finance';
import { BottomSheet } from '../layout/BottomSheet';

interface FilterSheetProps {
  open: boolean;
  filters: FilterState;
  categories: Category[];
  accounts: Account[];
  onChange: (next: FilterState) => void;
  onClose: () => void;
}

export function FilterSheet({ open, filters, categories, accounts, onChange, onClose }: FilterSheetProps) {
  const toggleCategory = (id: string) => {
    const exists = filters.categoryIds.includes(id);
    onChange({
      ...filters,
      categoryIds: exists ? filters.categoryIds.filter((c) => c !== id) : [...filters.categoryIds, id],
    });
  };

  const toggleAccount = (id: string) => {
    const exists = filters.accountIds.includes(id);
    onChange({
      ...filters,
      accountIds: exists ? filters.accountIds.filter((a) => a !== id) : [...filters.accountIds, id],
    });
  };

  const typeOptions: { value: 'all' | TransactionType; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'income', label: 'Income' },
    { value: 'expense', label: 'Expense' },
    { value: 'transfer', label: 'Transfer' },
  ];

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Filter Transactions"
      headerRight={
        <button
          type="button"
          onClick={() => onChange(EMPTY_FILTERS)}
          className="text-[13px] font-medium text-[var(--coral)] px-2 py-1 rounded-lg hover:bg-[var(--coral-soft)] cursor-pointer"
        >
          Reset
        </button>
      }
    >
      <div className="p-4 space-y-5">
        {/* Type */}
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-2">
            Type
          </label>
          <div className="grid grid-cols-4 gap-2">
            {typeOptions.map((opt) => {
              const active = filters.type === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ ...filters, type: opt.value })}
                  className={`py-2 rounded-lg text-[13px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--coral)] border-[var(--coral)] text-white'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Amount Range */}
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-2">
            Amount Range
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="number"
              inputMode="decimal"
              placeholder="Min amount"
              value={filters.minAmount}
              onChange={(e) => onChange({ ...filters, minAmount: e.target.value })}
              className="px-3 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-[14px] text-[var(--text-primary)] outline-none focus:border-[var(--coral)]"
            />
            <input
              type="number"
              inputMode="decimal"
              placeholder="Max amount"
              value={filters.maxAmount}
              onChange={(e) => onChange({ ...filters, maxAmount: e.target.value })}
              className="px-3 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-[14px] text-[var(--text-primary)] outline-none focus:border-[var(--coral)]"
            />
          </div>
        </div>

        {/* Accounts */}
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-2">
            Accounts
          </label>
          <div className="flex flex-wrap gap-2">
            {accounts.map((acc) => {
              const active = filters.accountIds.includes(acc.id);
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => toggleAccount(acc.id)}
                  className={`px-3 py-1.5 rounded-full text-[13px] border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--coral-soft)] border-[var(--coral)] text-[var(--coral)] font-medium'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-primary)]'
                  }`}
                >
                  {acc.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Categories */}
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-2">
            Categories
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = filters.categoryIds.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-[13px] border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--coral-soft)] border-[var(--coral)] text-[var(--coral)] font-medium'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-primary)]'
                  }`}
                >
                  {cat.emoji ? `${cat.emoji} ` : ''}
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Starred Only */}
        <label className="flex items-center justify-between py-2 px-3 rounded-xl bg-[var(--bg-subtle)] cursor-pointer">
          <span className="text-[14px] text-[var(--text-primary)] font-medium">Starred entries only</span>
          <input
            type="checkbox"
            checked={filters.starredOnly}
            onChange={(e) => onChange({ ...filters, starredOnly: e.target.checked })}
            className="w-4.5 h-4.5 accent-[var(--coral)] cursor-pointer"
          />
        </label>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-[var(--coral)] text-white text-[15px] font-semibold hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
        >
          Apply Filters
        </button>
      </div>
    </BottomSheet>
  );
}
