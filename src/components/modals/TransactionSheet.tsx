import { useEffect, useState } from 'react';
import { Calculator, Delete, PencilLine, Plus, Star, Trash2, X } from 'lucide-react';
import type { Transaction, TransactionType } from '../../types/finance';
import { useFinance } from '../../store/FinanceContext';
import { CATEGORY_COLOR_SWATCHES } from '../../data/seedData';
import { evaluateMathExpression } from '../../utils/calc';
import { getCurrentTimeLocal, getTodayLocal } from '../../utils/format';
import { BottomSheet } from '../layout/BottomSheet';

interface TransactionSheetProps {
  open: boolean;
  editingTransaction: Transaction | null;
  defaultDate?: string;
  defaultType?: TransactionType;
  defaultAccountId?: string;
  onClose: () => void;
  onSaved: (message: string) => void;
  onOpenCategoryManager: (type: TransactionType) => void;
  onQuickAddAccount: () => void;
}

const KEYPAD = [
  ['7', '8', '9', '÷'],
  ['4', '5', '6', '×'],
  ['1', '2', '3', '-'],
  ['.', '0', '⌫', '+'],
];

export function TransactionSheet({
  open,
  editingTransaction,
  defaultDate,
  defaultType = 'expense',
  defaultAccountId,
  onClose,
  onSaved,
  onOpenCategoryManager,
  onQuickAddAccount,
}: TransactionSheetProps) {
  const { state, addTransaction, updateTransaction, deleteTransaction, addCategory } = useFinance();
  const [type, setType] = useState<TransactionType>('expense');
  const [amountInput, setAmountInput] = useState('');
  const [date, setDate] = useState(getTodayLocal());
  const [time, setTime] = useState(getCurrentTimeLocal());
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [note, setNote] = useState('');
  const [starred, setStarred] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [quickCatOpen, setQuickCatOpen] = useState(false);
  const [quickCatName, setQuickCatName] = useState('');
  const [quickCatEmoji, setQuickCatEmoji] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setCalcOpen(false);
    setQuickCatOpen(false);
    setQuickCatName('');
    setQuickCatEmoji('');

    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmountInput(String(editingTransaction.amount));
      setDate(editingTransaction.date);
      setTime(editingTransaction.time);
      setCategoryId(editingTransaction.categoryId ?? '');
      setAccountId(editingTransaction.accountId);
      setToAccountId(editingTransaction.toAccountId ?? '');
      setNote(editingTransaction.note);
      setStarred(Boolean(editingTransaction.starred));
    } else {
      setType(defaultType);
      setAmountInput('');
      // Always default to live today's date & current time unless a specific date was passed
      setDate(defaultDate || getTodayLocal());
      setTime(getCurrentTimeLocal());
      const firstCat = state.categories.find((c) => c.type === defaultType);
      setCategoryId(defaultType === 'transfer' ? (firstCat?.id ?? '') : (firstCat?.id ?? ''));
      const firstAcc = defaultAccountId || state.accounts[0]?.id || '';
      setAccountId(firstAcc);
      const secondAcc = state.accounts.find((a) => a.id !== firstAcc)?.id ?? '';
      setToAccountId(secondAcc);
      setNote('');
      setStarred(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingTransaction, defaultDate, defaultType, defaultAccountId]);

  // Keep selected account valid if user adds a new account while sheet is open
  useEffect(() => {
    if (!open) return;
    if (!state.accounts.some((a) => a.id === accountId) && state.accounts[0]) {
      setAccountId(state.accounts[0].id);
    }
    if (type === 'transfer' && (!toAccountId || toAccountId === accountId)) {
      const other = state.accounts.find((a) => a.id !== accountId);
      if (other) setToAccountId(other.id);
    }
  }, [open, state.accounts, accountId, toAccountId, type]);

  const filteredCategories = state.categories.filter((c) => c.type === type);

  const switchType = (next: TransactionType) => {
    setType(next);
    setQuickCatOpen(false);
    const cat = state.categories.find((c) => c.type === next);
    setCategoryId(cat?.id ?? '');
    if (next === 'transfer' && (!toAccountId || toAccountId === accountId)) {
      const other = state.accounts.find((a) => a.id !== accountId);
      setToAccountId(other?.id ?? '');
    }
    setError('');
  };

  const handleQuickAddCategory = () => {
    const trimmed = quickCatName.trim();
    if (!trimmed) return;
    const colorIdx = filteredCategories.length % CATEGORY_COLOR_SWATCHES.length;
    const created = addCategory({
      name: trimmed,
      emoji: quickCatEmoji.trim(),
      type,
      color: type === 'transfer' ? '#2F80ED' : CATEGORY_COLOR_SWATCHES[colorIdx],
    });
    setCategoryId(created.id);
    setQuickCatName('');
    setQuickCatEmoji('');
    setQuickCatOpen(false);
    onSaved(`Added "${trimmed}" category`);
  };

  const handleKeyPress = (key: string) => {
    if (key === '⌫') {
      setAmountInput((prev) => prev.slice(0, -1));
      return;
    }
    setAmountInput((prev) => prev + key);
  };

  const handleEvaluate = () => {
    const res = evaluateMathExpression(amountInput);
    if (res !== null && res >= 0) {
      setAmountInput(String(res));
    }
  };

  const submitEntry = (continueAdding: boolean) => {
    const evaluated = evaluateMathExpression(amountInput);
    if (evaluated === null || evaluated <= 0) {
      setError('Enter a valid amount greater than 0.');
      return;
    }
    if (!accountId) {
      setError('Select an account.');
      return;
    }
    if (type === 'transfer') {
      if (!toAccountId || toAccountId === accountId) {
        setError('Choose a different destination account.');
        return;
      }
    }

    const payload = {
      type,
      amount: evaluated,
      date,
      time,
      categoryId:
        type === 'transfer' ? (categoryId || undefined) : (categoryId || filteredCategories[0]?.id),
      accountId,
      toAccountId: type === 'transfer' ? toAccountId : undefined,
      note: note.trim(),
      starred,
    };

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, payload);
      onSaved('Transaction updated');
      onClose();
      return;
    }

    addTransaction(payload);
    if (continueAdding) {
      setAmountInput('');
      setNote('');
      setStarred(false);
      setTime(getCurrentTimeLocal());
      setError('');
      onSaved('Saved! Add another');
    } else {
      onSaved(`${type === 'income' ? 'Income' : type === 'transfer' ? 'Transfer' : 'Expense'} added`);
      onClose();
    }
  };

  const accentColor =
    type === 'income' ? 'var(--blue)' : type === 'transfer' ? 'var(--text-primary)' : 'var(--coral)';

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
      maxHeightClass="max-h-[92dvh]"
      headerRight={
        <button
          type="button"
          onClick={() => setStarred((s) => !s)}
          aria-label="Star entry"
          className={`p-1.5 rounded-full transition-colors cursor-pointer ${
            starred ? 'text-[#F59E0B] bg-[#FEF3C7]/70' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <Star className={`w-4.5 h-4.5 ${starred ? 'fill-[#F59E0B]' : ''}`} />
        </button>
      }
    >
      <div className="p-4 space-y-4">
        {/* Segmented Type Selector */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[var(--bg-subtle)]">
          {(['income', 'expense', 'transfer'] as TransactionType[]).map((t) => {
            const active = type === t;
            const activeClass =
              t === 'income'
                ? 'bg-[var(--surface)] text-[var(--blue)] shadow-sm'
                : t === 'expense'
                  ? 'bg-[var(--surface)] text-[var(--coral)] shadow-sm'
                  : 'bg-[var(--surface)] text-[var(--text-primary)] shadow-sm';
            return (
              <button
                key={t}
                type="button"
                onClick={() => switchType(t)}
                className={`py-2 rounded-lg text-[13.5px] font-semibold capitalize transition-all cursor-pointer ${
                  active ? activeClass : 'text-[var(--text-secondary)]'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>

        {/* Amount Input + Calculator Toggle */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] focus-within:border-[var(--coral)]">
            <span className="text-[20px] font-semibold" style={{ color: accentColor }}>
              ₹
            </span>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                setError('');
              }}
              className="flex-1 min-w-0 bg-transparent text-[22px] font-bold text-[var(--text-primary)] tabular-nums outline-none placeholder:text-[var(--text-muted)]"
            />
            <button
              type="button"
              onClick={() => setCalcOpen((o) => !o)}
              aria-label="Toggle calculator"
              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                calcOpen ? 'bg-[var(--coral)] text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--border)]'
              }`}
            >
              <Calculator className="w-4.5 h-4.5" />
            </button>
          </div>

          {calcOpen && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-2 space-y-1.5">
              {KEYPAD.map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-4 gap-1.5">
                  {row.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleKeyPress(key)}
                      className="h-10 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[16px] font-semibold text-[var(--text-primary)] active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
                    >
                      {key === '⌫' ? <Delete className="w-4.5 h-4.5" /> : key}
                    </button>
                  ))}
                </div>
              ))}
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setAmountInput('')}
                  className="h-9 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[13px] font-semibold text-[var(--text-secondary)] cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleEvaluate}
                  className="h-9 rounded-lg bg-[var(--coral)] text-white text-[15px] font-bold cursor-pointer"
                >
                  =
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[13.5px] text-[var(--text-primary)] outline-none tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">Time</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[13.5px] text-[var(--text-primary)] outline-none tabular-nums"
            />
          </div>
        </div>

        {/* Account Selector(s) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11.5px] font-semibold text-[var(--text-secondary)]">
              {type === 'transfer' ? 'From Account' : 'Account'}
            </label>
            <button
              type="button"
              onClick={onQuickAddAccount}
              className="flex items-center gap-0.5 text-[11.5px] font-semibold text-[var(--coral)] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Account
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {state.accounts.map((acc) => {
              const active = accountId === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setAccountId(acc.id)}
                  className={`px-3.5 py-2 rounded-xl text-[13px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--coral-soft)] border-[var(--coral)] text-[var(--coral)]'
                      : 'border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {acc.name}
                </button>
              );
            })}
          </div>
        </div>

        {type === 'transfer' && (
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1.5">
              To Account
            </label>
            <div className="flex flex-wrap gap-2">
              {state.accounts.map((acc) => {
                const active = toAccountId === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setToAccountId(acc.id)}
                    className={`px-3.5 py-2 rounded-xl text-[13px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--blue)]/10 border-[var(--blue)] text-[var(--blue)]'
                        : 'border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {acc.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Customizable Category Grid (Income, Expense, AND Transfer) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11.5px] font-semibold text-[var(--text-secondary)]">
              {type === 'transfer' ? 'Category (Optional)' : 'Category'}
            </label>
            <button
              type="button"
              onClick={() => onOpenCategoryManager(type)}
              className="flex items-center gap-1 text-[11.5px] font-semibold text-[var(--coral)] hover:underline cursor-pointer"
            >
              <PencilLine className="w-3.5 h-3.5" />
              Edit / Rename
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {filteredCategories.map((cat) => {
              const active = categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setCategoryId((prev) => (type === 'transfer' && prev === cat.id ? '' : cat.id))
                  }
                  className={`flex items-center justify-center gap-1 px-1.5 py-2 rounded-xl border text-[12px] transition-all cursor-pointer truncate ${
                    active
                      ? 'border-[var(--coral)] bg-[var(--coral-soft)] text-[var(--text-primary)] font-semibold'
                      : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {cat.emoji && <span className="text-[14px] leading-none shrink-0">{cat.emoji}</span>}
                  <span className="truncate">{cat.name}</span>
                </button>
              );
            })}

            {/* Inline + Custom button */}
            <button
              type="button"
              onClick={() => setQuickCatOpen((o) => !o)}
              className="flex items-center justify-center gap-1 px-1.5 py-2 rounded-xl border border-dashed border-[var(--coral)]/60 text-[12px] font-medium text-[var(--coral)] hover:bg-[var(--coral-soft)] transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>Custom</span>
            </button>
          </div>

          {/* Inline quick-add category input */}
          {quickCatOpen && (
            <div className="mt-2 flex items-center gap-1.5 p-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border)] animate-fade-in">
              <input
                type="text"
                placeholder="😀"
                aria-label="Custom category emoji"
                value={quickCatEmoji}
                onChange={(e) => setQuickCatEmoji(e.target.value)}
                className="w-10 h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-center text-[15px] outline-none"
              />
              <input
                type="text"
                placeholder={`New ${type} category name...`}
                value={quickCatName}
                onChange={(e) => setQuickCatName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleQuickAddCategory();
                  }
                }}
                className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[13px] text-[var(--text-primary)] outline-none focus:border-[var(--coral)]"
              />
              <button
                type="button"
                onClick={handleQuickAddCategory}
                className="h-9 px-3 rounded-lg bg-[var(--coral)] text-white text-[12.5px] font-semibold cursor-pointer shrink-0"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setQuickCatOpen(false)}
                aria-label="Close quick add"
                className="h-9 w-8 flex items-center justify-center text-[var(--text-muted)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Note */}
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">Note</label>
          <input
            type="text"
            placeholder="Optional description..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[14px] text-[var(--text-primary)] outline-none focus:border-[var(--coral)]"
          />
        </div>

        {error && <p className="text-[12.5px] font-medium text-[var(--expense)]">{error}</p>}

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          {editingTransaction && (
            <button
              type="button"
              onClick={() => {
                deleteTransaction(editingTransaction.id);
                onSaved('Transaction deleted');
                onClose();
              }}
              aria-label="Delete transaction"
              className="w-12 h-12 rounded-xl border border-[var(--expense)]/40 text-[var(--expense)] flex items-center justify-center hover:bg-[var(--coral-soft)] shrink-0 cursor-pointer"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => submitEntry(false)}
            className="flex-1 h-12 rounded-xl text-white text-[15px] font-semibold shadow-sm hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
            style={{ backgroundColor: accentColor }}
          >
            {editingTransaction ? 'Update' : 'Save'}
          </button>
          {!editingTransaction && (
            <button
              type="button"
              onClick={() => submitEntry(true)}
              className="h-12 px-4 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-primary)] text-[13.5px] font-semibold hover:bg-[var(--border)] cursor-pointer shrink-0"
            >
              Continue
            </button>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}
