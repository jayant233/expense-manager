import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { Account, AccountGroup } from '../../types/finance';
import { BANK_PRESETS } from '../../data/seedData';
import { useFinance } from '../../store/FinanceContext';
import { BottomSheet } from '../layout/BottomSheet';

interface AccountFormSheetProps {
  open: boolean;
  editingAccount: Account | null;
  currentAvailableBalance?: number;
  currentNetTxTotal?: number;
  onClose: () => void;
  onSaved: (msg: string) => void;
}

const ACCOUNT_TYPES: { id: AccountGroup; label: string }[] = [
  { id: 'Bank', label: 'Bank' },
  { id: 'Cash', label: 'Cash' },
  { id: 'Wallet', label: 'Wallet' },
];

export function AccountFormSheet({
  open,
  editingAccount,
  currentAvailableBalance = 0,
  currentNetTxTotal = 0,
  onClose,
  onSaved,
}: AccountFormSheetProps) {
  const { state, addAccount, updateAccount, deleteAccount } = useFinance();
  const [name, setName] = useState('');
  const [group, setGroup] = useState<AccountGroup>('Bank');
  const [balanceInput, setBalanceInput] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingAccount) {
      setName(editingAccount.name);
      const mapped: AccountGroup =
        editingAccount.group === 'Cash'
          ? 'Cash'
          : editingAccount.group === 'Wallet'
            ? 'Wallet'
            : 'Bank';
      setGroup(mapped);
      setBalanceInput(String(Math.round(currentAvailableBalance * 100) / 100));
      setNote(editingAccount.note ?? '');
    } else {
      setName('');
      setGroup('Bank');
      setBalanceInput('');
      setNote('');
    }
  }, [open, editingAccount, currentAvailableBalance]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const enteredBalance = balanceInput.trim() === '' ? 0 : Number(balanceInput);
    if (Number.isNaN(enteredBalance)) return;

    if (editingAccount) {
      // Set exact Available Balance while keeping all past transaction history intact
      const adjustedInitial = Math.round((enteredBalance - currentNetTxTotal) * 100) / 100;
      updateAccount(editingAccount.id, {
        name: trimmed,
        group,
        initialBalance: adjustedInitial,
        note: note.trim() || undefined,
      });
      onSaved(`Updated "${trimmed}"`);
    } else {
      addAccount({
        name: trimmed,
        group,
        initialBalance: enteredBalance,
        note: note.trim() || undefined,
      });
      onSaved(`Added "${trimmed}" account`);
    }
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={editingAccount ? 'Edit Account' : 'Add Account'}
      zIndexClass="z-[60]"
    >
      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {/* Quick Bank / Cash Presets */}
        {!editingAccount && (
          <div>
            <label className="block text-[11.5px] font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-1.5">
              Quick Select
            </label>
            <div className="flex flex-wrap gap-1.5">
              {BANK_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setName(preset.name);
                    setGroup(preset.group);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${
                    name === preset.name
                      ? 'bg-[var(--coral-soft)] border-[var(--coral)] text-[var(--coral)]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--coral)]/50'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Account Name */}
        <div>
          <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
            Account Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g., BOB, PNB, SBI, Cash in hand"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[14.5px] text-[var(--text-primary)] outline-none focus:border-[var(--coral)]"
          />
        </div>

        {/* Account Type */}
        <div>
          <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
            Account Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {ACCOUNT_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setGroup(t.id)}
                className={`py-2.5 rounded-xl text-[13.5px] font-medium border transition-colors cursor-pointer ${
                  group === t.id
                    ? 'bg-[var(--coral)] border-[var(--coral)] text-white'
                    : 'border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Available Balance */}
        <div>
          <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
            {editingAccount ? 'Current Available Balance (₹)' : 'Available / Opening Balance (₹)'}
          </label>
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] focus-within:border-[var(--coral)]">
            <span className="text-[18px] font-semibold text-[var(--text-secondary)]">₹</span>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              placeholder="0.00"
              value={balanceInput}
              onChange={(e) => setBalanceInput(e.target.value)}
              className="flex-1 bg-transparent text-[18px] font-bold text-[var(--text-primary)] tabular-nums outline-none"
            />
          </div>
          <p className="text-[11.5px] text-[var(--text-muted)] mt-1">
            {editingAccount
              ? 'Updating this sets your exact balance without changing past entries.'
              : 'No bank linking needed — enter how much money you currently have in this account.'}
          </p>
        </div>

        {/* Optional Note */}
        <div>
          <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
            Note (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g., Salary account, Savings, Emergency fund"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[14px] text-[var(--text-primary)] outline-none focus:border-[var(--coral)]"
          />
        </div>

        <div className="flex gap-2.5 pt-1">
          {editingAccount && state.accounts.length > 1 && (
            <button
              type="button"
              onClick={() => {
                deleteAccount(editingAccount.id);
                onSaved(`Deleted "${editingAccount.name}"`);
                onClose();
              }}
              className="px-4 py-3 rounded-xl border border-[var(--expense)]/40 text-[var(--expense)] flex items-center justify-center hover:bg-[var(--coral-soft)] cursor-pointer"
              aria-label="Delete account"
            >
              <Trash2 className="w-4.5 h-4.5" />
            </button>
          )}
          <button
            type="submit"
            className="flex-1 py-3 rounded-xl bg-[var(--coral)] text-white text-[15px] font-semibold hover:opacity-95 cursor-pointer"
          >
            {editingAccount ? 'Save Changes' : 'Add Account'}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
