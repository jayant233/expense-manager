import { useEffect, useState } from 'react';
import { Calculator, Delete, Star, Trash2 } from 'lucide-react';
import type { Transaction, TransactionType } from '../../types/finance';
import { useFinance } from '../../store/FinanceContext';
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
}: TransactionSheetProps) {
  const { state, addTransaction, updateTransaction, deleteTransaction } = useFinance();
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
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setCalcOpen(false);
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
      setDate(defaultDate || getTodayLocal());
      setTime(getCurrentTimeLocal());
      const firstCat = state.categories.find((c) => c.type === (defaultType === 'income' ? 'income' : 'expense'));
      setCategoryId(firstCat?.id ?? '');
      const firstAcc = defaultAccountId || state.accounts[0]?.id || '';
      setAccountId(firstAcc);
      const secondAcc = state.accounts.find((a) => a.id !== firstAcc)?.id ?? '';
      setToAccountId(secondAcc);
      setNote('');
      setStarred(false);
    }
  }, [open, editingTransaction, defaultDate, defaultType, defaultAccountId, state.categories, state.accounts]);

  const filteredCategories = state.categories.filter((c) =>
    type === 'income' ? c.type === 'income' : c.type === 'expense'
  );

  const switchType = (next: TransactionType) => {
    setType(next);
    if (next !== 'transfer') {
      const cat = state.categories.find((c) => c.type === next);
      setCategoryId(cat?.id ?? '');
    }
    setError('');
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
      categoryId: type === 'transfer' ? undefined : categoryId || filteredCategories[0]?.id,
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
              {state.settings.currencySymbol}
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
          <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1.5">
            {type === 'transfer' ? 'From Account' : 'Account'}
          </label>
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

        {/* Category Grid (Income / Expense) */}
        {type !== 'transfer' && (
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1.5">
              Category
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {filteredCategories.map((cat) => {
                const active = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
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
            </div>
          </div>
        )}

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
