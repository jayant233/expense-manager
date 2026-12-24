import { useEffect, useRef, useState } from 'react';
import { ArrowRightLeft, BarChart3, MoreVertical, Plus, Trash2 } from 'lucide-react';
import type { Account, AccountGroup, Transaction } from '../../types/finance';
import { useFinance } from '../../store/FinanceContext';
import { computeAccountBalances } from '../../utils/calc';
import { formatCurrency, formatNumber } from '../../utils/format';
import { BottomSheet } from '../layout/BottomSheet';
import { AccountStatsSheet } from './AccountStatsSheet';

interface AccountsTabProps {
  onEditTransaction: (tx: Transaction) => void;
  onStartTransfer: (fromAccountId?: string) => void;
}

export function AccountsTab({ onEditTransaction, onStartTransfer }: AccountsTabProps) {
  const { state, addAccount, updateAccount, deleteAccount } = useFinance();
  const [statsOpen, setStatsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [detailAccount, setDetailAccount] = useState<Account | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [formName, setFormName] = useState('');
  const [formGroup, setFormGroup] = useState<AccountGroup>('Cash');
  const [formInitial, setFormInitial] = useState('0');

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [menuOpen]);

  const currency = state.settings.currencySymbol;
  const summary = computeAccountBalances(state.accounts, state.transactions);

  const openCreate = () => {
    setFormName('');
    setFormGroup('Cash');
    setFormInitial('0');
    setEditingAccount(null);
    setAddOpen(true);
    setMenuOpen(false);
  };

  const openEdit = (acc: Account) => {
    setFormName(acc.name);
    setFormGroup(acc.group);
    setFormInitial(String(acc.initialBalance || 0));
    setEditingAccount(acc);
    setDetailAccount(null);
    setAddOpen(true);
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = formName.trim();
    if (!trimmed) return;
    const initBal = Number(formInitial) || 0;
    if (editingAccount) {
      updateAccount(editingAccount.id, { name: trimmed, group: formGroup, initialBalance: initBal });
    } else {
      addAccount({ name: trimmed, group: formGroup, initialBalance: initBal });
    }
    setAddOpen(false);
  };

  const renderSignedBalance = (val: number) => {
    if (val > 0) {
      return <span className="text-[var(--blue)] tabular-nums">{formatCurrency(val, currency)}</span>;
    }
    if (val < 0) {
      return (
        <span className="text-[var(--expense)] tabular-nums">
          {formatCurrency(Math.abs(val), currency)}
        </span>
      );
    }
    return <span className="text-[var(--text-primary)] tabular-nums">{formatCurrency(0, currency)}</span>;
  };

  const detailTxs = detailAccount
    ? state.transactions
        .filter((tx) => tx.accountId === detailAccount.id || tx.toAccountId === detailAccount.id)
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
    : [];

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[var(--surface)]">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between px-4 pt-3.5 pb-2.5 bg-[var(--surface)] border-b border-[var(--border)]">
        <h1 className="text-[20px] font-medium text-[var(--text-primary)]">Accounts</h1>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setStatsOpen(true)}
            aria-label="Account stats"
            className="p-2 rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <BarChart3 className="w-[20px] h-[20px]" strokeWidth={1.6} />
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Account options"
              className="p-2 rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <MoreVertical className="w-[20px] h-[20px]" strokeWidth={1.6} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-[calc(100%+4px)] w-[180px] rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-xl py-1.5 z-40 animate-fade-in">
                <button
                  type="button"
                  onClick={openCreate}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[14px] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[var(--coral)]" />
                  <span>Add Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onStartTransfer();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[14px] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <ArrowRightLeft className="w-4 h-4 text-[var(--blue)]" />
                  <span>Transfer Funds</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Summary Strip */}
      <div className="shrink-0 grid grid-cols-3 py-2.5 px-2 border-b border-[var(--border)] bg-[var(--surface)] text-center tabular-nums">
        <div>
          <div className="text-[12px] text-[var(--text-primary)] font-medium">Assets</div>
          <div className="text-[14.5px] font-medium text-[var(--blue)] mt-0.5">
            {formatNumber(summary.assets)}
          </div>
        </div>
        <div>
          <div className="text-[12px] text-[var(--text-primary)] font-medium">Liabilities</div>
          <div className="text-[14.5px] font-medium text-[var(--expense)] mt-0.5">
            {formatNumber(summary.liabilities)}
          </div>
        </div>
        <div>
          <div className="text-[12px] text-[var(--text-primary)] font-medium">Total</div>
          <div className="text-[14.5px] font-medium text-[var(--text-primary)] mt-0.5">
            {formatNumber(summary.total)}
          </div>
        </div>
      </div>

      {/* Grouped Accounts List */}
      <div className="flex-1 overflow-y-auto app-scroll pb-8 bg-[var(--surface)]">
        {/* Cash Group */}
        <section>
          <div className="flex items-center justify-between px-4 py-3 bg-[var(--bg-subtle)] text-[14.5px]">
            <span className="text-[var(--text-secondary)]">Cash</span>
            <span className="font-normal">{renderSignedBalance(summary.groupTotals.Cash)}</span>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {summary.groups.Cash.map((row) => (
              <button
                key={row.account.id}
                type="button"
                onClick={() => setDetailAccount(row.account)}
                className="w-full flex items-center justify-between px-4 py-3.5 text-[15px] hover:bg-[var(--bg-subtle)]/50 active:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                <span className="text-[var(--text-primary)]">{row.account.name}</span>
                <span>{renderSignedBalance(row.balance)}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Accounts Group */}
        <section className="mt-2">
          <div className="flex items-center justify-between px-4 py-3 bg-[var(--bg-subtle)] text-[14.5px]">
            <span className="text-[var(--text-secondary)]">Accounts</span>
            <span className="font-normal">{renderSignedBalance(summary.groupTotals.Accounts)}</span>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {summary.groups.Accounts.map((row) => (
              <button
                key={row.account.id}
                type="button"
                onClick={() => setDetailAccount(row.account)}
                className="w-full flex items-center justify-between px-4 py-3.5 text-[15px] hover:bg-[var(--bg-subtle)]/50 active:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                <span className="text-[var(--text-primary)]">{row.account.name}</span>
                <span>{renderSignedBalance(row.balance)}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Card Group */}
        <section className="mt-2 border-b border-[var(--border)]">
          <div className="flex items-end justify-between px-4 py-2.5 bg-[var(--bg-subtle)] text-[14.5px]">
            <span className="text-[var(--text-secondary)] pb-0.5">Card</span>
            <div className="flex items-end gap-6 text-right tabular-nums">
              <div>
                <div className="text-[11px] text-[var(--text-secondary)] leading-tight">Balance Payable</div>
                <div className="text-[14.5px] text-[var(--text-primary)] mt-0.5">
                  {formatCurrency(summary.groupTotals.CardPayable, currency)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--text-secondary)] leading-tight">Outst. Balance</div>
                <div className="text-[14.5px] text-[var(--text-primary)] mt-0.5">
                  {formatCurrency(summary.groupTotals.CardOutstanding, currency)}
                </div>
              </div>
            </div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {summary.groups.Card.map((row) => (
              <button
                key={row.account.id}
                type="button"
                onClick={() => setDetailAccount(row.account)}
                className="w-full flex items-center justify-between px-4 py-3.5 text-[15px] hover:bg-[var(--bg-subtle)]/50 active:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                <span className="text-[var(--text-primary)]">{row.account.name}</span>
                <span className="text-[var(--text-primary)] tabular-nums">
                  {formatCurrency(row.balancePayable, currency)}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Account Stats Sheet */}
      <AccountStatsSheet
        open={statsOpen}
        summary={summary}
        currencySymbol={currency}
        onClose={() => setStatsOpen(false)}
      />

      {/* Account Detail Sheet */}
      <BottomSheet
        open={Boolean(detailAccount)}
        onClose={() => setDetailAccount(null)}
        title={detailAccount?.name ?? ''}
        headerRight={
          detailAccount && (
            <button
              type="button"
              onClick={() => openEdit(detailAccount)}
              className="text-[13px] font-medium text-[var(--coral)] px-2 py-1 rounded-lg hover:bg-[var(--coral-soft)] cursor-pointer"
            >
              Edit
            </button>
          )
        }
      >
        {detailAccount && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--bg-subtle)]">
              <div>
                <div className="text-[12px] text-[var(--text-secondary)]">{detailAccount.group} Balance</div>
                <div className="text-[20px] font-bold mt-0.5 tabular-nums">
                  {renderSignedBalance(
                    summary.groups[detailAccount.group].find((r) => r.account.id === detailAccount.id)?.balance ?? 0
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const id = detailAccount.id;
                  setDetailAccount(null);
                  onStartTransfer(id);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[13px] font-medium text-[var(--text-primary)] cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5 text-[var(--blue)]" />
                Transfer
              </button>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-2">
                History ({detailTxs.length})
              </h3>
              {detailTxs.length === 0 ? (
                <p className="text-[13.5px] text-[var(--text-secondary)] text-center py-6">
                  No transactions in this account yet.
                </p>
              ) : (
                <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] overflow-hidden">
                  {detailTxs.map((tx) => {
                    const cat = state.categories.find((c) => c.id === tx.categoryId);
                    const incoming =
                      tx.type === 'income' || (tx.type === 'transfer' && tx.toAccountId === detailAccount.id);
                    return (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => {
                          setDetailAccount(null);
                          onEditTransaction(tx);
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 text-left hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[var(--text-primary)] truncate">
                            {tx.type === 'transfer'
                              ? 'Transfer'
                              : `${cat?.emoji ? `${cat.emoji} ` : ''}${cat?.name ?? 'Other'}`}
                          </div>
                          <div className="text-[11.5px] text-[var(--text-secondary)] tabular-nums">{tx.date}</div>
                        </div>
                        <span
                          className={`text-[13.5px] font-semibold tabular-nums ${
                            incoming ? 'text-[var(--blue)]' : 'text-[var(--expense)]'
                          }`}
                        >
                          {incoming ? '+' : '-'}
                          {currency} {formatNumber(tx.amount)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Add / Edit Account Sheet */}
      <BottomSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={editingAccount ? 'Edit Account' : 'Add Account'}
      >
        <form onSubmit={handleSaveAccount} className="p-4 space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
              Account Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g., HDFC Bank, Wallet, Credit Card"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[14.5px] text-[var(--text-primary)] outline-none focus:border-[var(--coral)]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">Group</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Cash', 'Accounts', 'Card'] as AccountGroup[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setFormGroup(g)}
                  className={`py-2.5 rounded-xl text-[13.5px] font-medium border cursor-pointer ${
                    formGroup === g
                      ? 'bg-[var(--coral)] border-[var(--coral)] text-white'
                      : 'border-[var(--border)] text-[var(--text-primary)]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
              Initial Balance ({currency})
            </label>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              value={formInitial}
              onChange={(e) => setFormInitial(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[14.5px] text-[var(--text-primary)] outline-none focus:border-[var(--coral)] tabular-nums"
            />
          </div>

          <div className="flex gap-2.5 pt-2">
            {editingAccount && state.accounts.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  deleteAccount(editingAccount.id);
                  setAddOpen(false);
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
              {editingAccount ? 'Save Changes' : 'Create Account'}
            </button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
}
