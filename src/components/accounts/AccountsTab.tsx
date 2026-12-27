import { useState } from 'react';
import {
  ArrowRightLeft,
  Banknote,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Landmark,
  Pencil,
  Plus,
  Wallet,
} from 'lucide-react';
import type { Account, Transaction, TransactionType } from '../../types/finance';
import { useFinance } from '../../store/FinanceContext';
import { computeAccountOverview, getAccountKindLabel, type AccountOverviewItem } from '../../utils/calc';
import { formatCurrency, formatMonthYear, formatNumber, formatShortMonth } from '../../utils/format';
import { BottomSheet } from '../layout/BottomSheet';
import { AccountStatsSheet } from './AccountStatsSheet';
import { AccountFormSheet } from './AccountFormSheet';

interface AccountsTabProps {
  year: number;
  monthIndex: number;
  onChangeMonth: (delta: number) => void;
  onEditTransaction: (tx: Transaction) => void;
  onQuickTransaction: (type: TransactionType, accountId: string) => void;
  onToast: (msg: string) => void;
}

export function AccountsTab({
  year,
  monthIndex,
  onChangeMonth,
  onEditTransaction,
  onQuickTransaction,
  onToast,
}: AccountsTabProps) {
  const { state, updateAccount } = useFinance();
  const [statsOpen, setStatsOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AccountOverviewItem | null>(null);
  const [detailAccountId, setDetailAccountId] = useState<string | null>(null);
  const [setBalInput, setSetBalInput] = useState('');
  const [settingBal, setSettingBal] = useState(false);

  const currency = state.settings.currencySymbol;
  const overview = computeAccountOverview(state.accounts, state.transactions, year, monthIndex);
  const shortMonth = formatShortMonth(monthIndex);

  const detailItem = detailAccountId
    ? overview.items.find((i) => i.account.id === detailAccountId) ?? null
    : null;

  const detailTxs = detailItem
    ? state.transactions
        .filter((tx) => tx.accountId === detailItem.account.id || tx.toAccountId === detailItem.account.id)
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
    : [];

  const openCreate = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  const openEdit = (item: AccountOverviewItem) => {
    setEditingItem(item);
    setDetailAccountId(null);
    setFormOpen(true);
  };

  const renderIcon = (kind: AccountOverviewItem['kind']) => {
    if (kind === 'cash') return <Banknote className="w-5 h-5" strokeWidth={1.8} />;
    if (kind === 'wallet') return <Wallet className="w-5 h-5" strokeWidth={1.8} />;
    return <Landmark className="w-5 h-5" strokeWidth={1.8} />;
  };

  const iconBg = (kind: AccountOverviewItem['kind']) => {
    if (kind === 'cash') return 'bg-[#10B981]/12 text-[#059669]';
    if (kind === 'wallet') return 'bg-[#8E7CE6]/15 text-[#7C3AED]';
    return 'bg-[#2F80ED]/12 text-[#2F80ED]';
  };

  const handleApplyBalance = (acc: Account, netTxTotal: number) => {
    const val = Number(setBalInput);
    if (Number.isNaN(val)) return;
    updateAccount(acc.id, { initialBalance: Math.round((val - netTxTotal) * 100) / 100 });
    setSettingBal(false);
    onToast(`Balance updated for ${acc.name}`);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[var(--bg-subtle)]">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between px-4 pt-3.5 pb-2.5 bg-[var(--surface)] border-b border-[var(--border)]">
        <div>
          <h1 className="text-[20px] font-semibold text-[var(--text-primary)] leading-tight">Accounts</h1>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStatsOpen(true)}
            aria-label="Account stats"
            className="p-2 rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <BarChart3 className="w-[19px] h-[19px]" strokeWidth={1.7} />
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--coral)] text-white text-[13px] font-semibold shadow-sm active:scale-95 transition-transform cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.4} />
            <span>Add</span>
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto app-scroll p-4 space-y-3.5 pb-8">
        {/* Month Switcher Pill */}
        <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
          <button
            type="button"
            onClick={() => onChangeMonth(-1)}
            aria-label="Previous month"
            className="p-1.5 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <ChevronLeft className="w-4.5 h-4.5" />
          </button>
          <span className="text-[13.5px] font-semibold text-[var(--text-primary)] tabular-nums">
            {formatMonthYear(year, monthIndex)}
          </span>
          <button
            type="button"
            onClick={() => onChangeMonth(1)}
            aria-label="Next month"
            className="p-1.5 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <ChevronRight className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Hero Summary Card */}
        <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)] space-y-3.5">
          <div>
            <div className="text-[12px] font-medium text-[var(--text-secondary)]">Total Available Balance</div>
            <div
              className={`text-[28px] font-bold tracking-tight tabular-nums mt-0.5 ${
                overview.totalAvailableBalance < 0 ? 'text-[var(--expense)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {formatCurrency(overview.totalAvailableBalance, currency)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 tabular-nums">
            <div className="rounded-xl bg-[var(--bg-subtle)] px-3 py-2.5">
              <div className="text-[11px] font-medium text-[var(--text-secondary)]">
                Added ({shortMonth})
              </div>
              <div className="text-[15px] font-semibold text-[var(--blue)] mt-0.5">
                +{formatCurrency(overview.totalAddedThisMonth, currency)}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] px-3 py-2.5">
              <div className="text-[11px] font-medium text-[var(--text-secondary)]">
                Spent ({shortMonth})
              </div>
              <div className="text-[15px] font-semibold text-[var(--expense)] mt-0.5">
                -{formatCurrency(overview.totalSpentThisMonth, currency)}
              </div>
            </div>
          </div>
        </section>

        {/* Section Label */}
        <div className="flex items-center justify-between px-1 pt-1">
          <h2 className="text-[12px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            Your Accounts ({overview.items.length})
          </h2>
          <span className="text-[11px] text-[var(--text-muted)]">Tap any card to update balance</span>
        </div>

        {/* Account Cards */}
        <div className="space-y-3">
          {overview.items.map((item) => (
            <div
              key={item.account.id}
              onClick={() => {
                setDetailAccountId(item.account.id);
                setSettingBal(false);
                setSetBalInput(String(Math.round(item.availableBalance * 100) / 100));
              }}
              className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-[0_1px_4px_rgba(0,0,0,0.03)] hover:border-[var(--coral)]/40 active:scale-[0.99] transition-all cursor-pointer space-y-3"
            >
              {/* Top Row */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg(item.kind)}`}>
                    {renderIcon(item.kind)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[16px] font-semibold text-[var(--text-primary)] truncate">
                        {item.account.name}
                      </h3>
                      <span className="px-1.5 py-[2px] rounded bg-[var(--bg-subtle)] text-[10.5px] font-medium text-[var(--text-secondary)] shrink-0">
                        {getAccountKindLabel(item.account.group)}
                      </span>
                    </div>
                    {item.account.note && (
                      <p className="text-[11.5px] text-[var(--text-muted)] truncate mt-0.5">{item.account.note}</p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openEdit(item);
                  }}
                  aria-label={`Edit ${item.account.name}`}
                  className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>

              {/* Available Balance */}
              <div>
                <div className="text-[11.5px] text-[var(--text-secondary)]">Available Balance</div>
                <div
                  className={`text-[21px] font-bold tabular-nums mt-0.5 ${
                    item.availableBalance < 0 ? 'text-[var(--expense)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {formatCurrency(item.availableBalance, currency)}
                </div>
              </div>

              {/* Monthly Added & Spent Strip */}
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] text-[12px] tabular-nums">
                <div>
                  <span className="text-[var(--text-secondary)]">Spent ({shortMonth}): </span>
                  <span className="font-semibold text-[var(--expense)]">
                    {formatCurrency(item.spentThisMonth, currency)}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--text-secondary)]">Added: </span>
                  <span className="font-semibold text-[var(--blue)]">
                    {formatCurrency(item.addedThisMonth, currency)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Quick Add Button */}
        <button
          type="button"
          onClick={openCreate}
          className="w-full py-3.5 rounded-2xl border border-dashed border-[var(--coral)]/60 bg-[var(--surface)] text-[var(--coral)] text-[14px] font-semibold flex items-center justify-center gap-1.5 hover:bg-[var(--coral-soft)] transition-colors cursor-pointer"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>Add Bank Account or Cash (BOB, PNB, SBI…)</span>
        </button>
      </div>

      {/* Account Stats Sheet */}
      <AccountStatsSheet
        open={statsOpen}
        overview={overview}
        monthIndex={monthIndex}
        currencySymbol={currency}
        onClose={() => setStatsOpen(false)}
      />

      {/* Account Detail Sheet */}
      <BottomSheet
        open={Boolean(detailItem)}
        onClose={() => {
          setDetailAccountId(null);
          setSettingBal(false);
        }}
        title={detailItem?.account.name ?? ''}
        headerRight={
          detailItem && (
            <button
              type="button"
              onClick={() => openEdit(detailItem)}
              className="text-[13px] font-medium text-[var(--coral)] px-2 py-1 rounded-lg hover:bg-[var(--coral-soft)] cursor-pointer"
            >
              Edit
            </button>
          )
        }
      >
        {detailItem && (
          <div className="p-4 space-y-4">
            {/* Balance Card + Inline Set Balance */}
            <div className="p-4 rounded-2xl bg-[var(--bg-subtle)] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[12px] text-[var(--text-secondary)]">Available Balance</div>
                  <div
                    className={`text-[24px] font-bold tabular-nums mt-0.5 ${
                      detailItem.availableBalance < 0 ? 'text-[var(--expense)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {formatCurrency(detailItem.availableBalance, currency)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSettingBal((v) => !v);
                    setSetBalInput(String(Math.round(detailItem.availableBalance * 100) / 100));
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[12px] font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  {settingBal ? 'Cancel' : 'Set Balance'}
                </button>
              </div>

              {settingBal && (
                <div className="flex items-center gap-2 pt-1 animate-fade-in">
                  <div className="flex-1 flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                    <span className="font-semibold text-[var(--text-secondary)]">₹</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      step="any"
                      value={setBalInput}
                      onChange={(e) => setSetBalInput(e.target.value)}
                      className="flex-1 min-w-0 bg-transparent text-[15px] font-semibold outline-none tabular-nums"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyBalance(detailItem.account, detailItem.netTxTotal)}
                    className="px-4 py-2 rounded-xl bg-[var(--coral)] text-white text-[13px] font-semibold cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 text-[12px] tabular-nums">
                <div>
                  <span className="text-[var(--text-secondary)]">Spent ({shortMonth}): </span>
                  <span className="font-semibold text-[var(--expense)]">
                    {formatCurrency(detailItem.spentThisMonth, currency)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[var(--text-secondary)]">Added ({shortMonth}): </span>
                  <span className="font-semibold text-[var(--blue)]">
                    {formatCurrency(detailItem.addedThisMonth, currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* 3 Quick Actions */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  const id = detailItem.account.id;
                  setDetailAccountId(null);
                  onQuickTransaction('expense', id);
                }}
                className="py-2.5 rounded-xl bg-[var(--coral-soft)] text-[var(--coral)] text-[13px] font-semibold cursor-pointer"
              >
                - Expense
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = detailItem.account.id;
                  setDetailAccountId(null);
                  onQuickTransaction('income', id);
                }}
                className="py-2.5 rounded-xl bg-[var(--blue)]/10 text-[var(--blue)] text-[13px] font-semibold cursor-pointer"
              >
                + Income
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = detailItem.account.id;
                  setDetailAccountId(null);
                  onQuickTransaction('transfer', id);
                }}
                className="py-2.5 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] text-[13px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                Transfer
              </button>
            </div>

            {/* History */}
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
                      tx.type === 'income' ||
                      (tx.type === 'transfer' && tx.toAccountId === detailItem.account.id);
                    return (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => {
                          setDetailAccountId(null);
                          onEditTransaction(tx);
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 text-left hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[var(--text-primary)] truncate">
                            {tx.type === 'transfer'
                              ? `${cat?.emoji ? `${cat.emoji} ` : ''}${cat?.name ?? 'Transfer'}`
                              : `${cat?.emoji ? `${cat.emoji} ` : ''}${cat?.name ?? 'Other'}`}
                          </div>
                          <div className="text-[11.5px] text-[var(--text-secondary)] tabular-nums">
                            {tx.date}
                            {tx.note ? ` · ${tx.note}` : ''}
                          </div>
                        </div>
                        <span
                          className={`text-[13.5px] font-semibold tabular-nums shrink-0 ${
                            incoming ? 'text-[var(--blue)]' : 'text-[var(--expense)]'
                          }`}
                        >
                          {incoming ? '+' : '-'}₹ {formatNumber(tx.amount)}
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

      {/* Add / Edit Account Form Sheet */}
      <AccountFormSheet
        open={formOpen}
        editingAccount={editingItem?.account ?? null}
        currentAvailableBalance={editingItem?.availableBalance ?? 0}
        currentNetTxTotal={editingItem?.netTxTotal ?? 0}
        onClose={() => setFormOpen(false)}
        onSaved={onToast}
      />
    </div>
  );
}
