import { useState } from 'react';
import { ListPlus, Plus } from 'lucide-react';
import type { MainTab, NoteItem, Transaction, TransactionType, TransSubTab } from './types/finance';
import { useFinance } from './store/FinanceContext';
import { getMonthTransactions } from './utils/calc';
import { exportMonthToExcel } from './utils/exportExcel';
import { AppShell } from './components/layout/AppShell';
import { Toast } from './components/layout/Toast';
import { TransactionsTab } from './components/transactions/TransactionsTab';
import { StatsTab } from './components/stats/StatsTab';
import { AccountsTab } from './components/accounts/AccountsTab';
import { MoreTab } from './components/more/MoreTab';
import { TransactionSheet } from './components/modals/TransactionSheet';
import { BudgetSheet } from './components/modals/BudgetSheet';
import { NoteSheet } from './components/modals/NoteSheet';
import { CategoryManagerSheet } from './components/modals/CategoryManagerSheet';

export default function App() {
  const { state } = useFinance();

  // Default to Dec 2026 (24th) so all 9 reference screens match 100% on initial load
  const [activeTab, setActiveTab] = useState<MainTab>('trans');
  const [transSubTab, setTransSubTab] = useState<TransSubTab>('daily');
  const [year, setYear] = useState(2026);
  const [monthIndex, setMonthIndex] = useState(11); // 0-indexed: 11 = Dec
  const [selectedDate, setSelectedDate] = useState('2026-12-24');

  // Modals / Sheets
  const [txSheetOpen, setTxSheetOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [txDefaultDate, setTxDefaultDate] = useState<string>('2026-12-24');
  const [txDefaultType, setTxDefaultType] = useState<TransactionType>('expense');
  const [txDefaultAccount, setTxDefaultAccount] = useState<string | undefined>(undefined);

  const [budgetOpen, setBudgetOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [noteSheetOpen, setNoteSheetOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);

  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'info' } | null>(null);

  const showToast = (message: string, variant: 'success' | 'info' = 'success') => {
    setToast({ message, variant });
  };

  const handleChangeMonth = (delta: number) => {
    const d = new Date(year, monthIndex + delta, 1);
    setYear(d.getFullYear());
    setMonthIndex(d.getMonth());
  };

  const handleChangeYear = (delta: number) => {
    setYear((y) => y + delta);
  };

  const openAddTransaction = (date = selectedDate, type: TransactionType = 'expense', accountId?: string) => {
    setEditingTx(null);
    setTxDefaultDate(date);
    setTxDefaultType(type);
    setTxDefaultAccount(accountId);
    setTxSheetOpen(true);
  };

  const openEditTransaction = (tx: Transaction) => {
    setEditingTx(tx);
    setTxSheetOpen(true);
  };

  const openAddNote = () => {
    setEditingNote(null);
    setNoteSheetOpen(true);
  };

  const openEditNote = (note: NoteItem) => {
    setEditingNote(note);
    setNoteSheetOpen(true);
  };

  const handleExportExcel = () => {
    const monthTxs = getMonthTransactions(state.transactions, year, monthIndex);
    const fileName = exportMonthToExcel(
      year,
      monthIndex,
      monthTxs,
      state.transactions,
      state.categories,
      state.accounts
    );
    showToast(`Exported ${fileName}`);
  };

  // Contextual FAB matching Image 1–5
  const fab =
    activeTab === 'trans' ? (
      transSubTab === 'note' ? (
        <button
          type="button"
          onClick={openAddNote}
          aria-label="Add note"
          className="w-[56px] h-[56px] rounded-full bg-[var(--surface)] border-[1.5px] border-[var(--coral)] text-[var(--coral)] shadow-[0_6px_18px_rgba(0,0,0,0.12)] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
        >
          <ListPlus className="w-6 h-6" strokeWidth={1.8} />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => openAddTransaction(selectedDate, 'expense')}
          aria-label="Add transaction"
          className="w-[56px] h-[56px] rounded-full bg-[var(--coral)] text-white shadow-[0_8px_20px_rgba(242,92,84,0.38)] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
        >
          <Plus className="w-7 h-7" strokeWidth={2.2} />
        </button>
      )
    ) : undefined;

  return (
    <>
      <AppShell activeTab={activeTab} onTabChange={setActiveTab} fab={fab}>
        {activeTab === 'trans' && (
          <TransactionsTab
            year={year}
            monthIndex={monthIndex}
            subTab={transSubTab}
            selectedDate={selectedDate}
            onSubTabChange={setTransSubTab}
            onChangeMonth={handleChangeMonth}
            onChangeYear={handleChangeYear}
            onSelectDate={setSelectedDate}
            onEditTransaction={openEditTransaction}
            onAddTransactionForDate={(d) => openAddTransaction(d, 'expense')}
            onOpenBudget={() => setBudgetOpen(true)}
            onEditNote={openEditNote}
            onExportExcel={handleExportExcel}
          />
        )}

        {activeTab === 'stats' && (
          <StatsTab
            year={year}
            monthIndex={monthIndex}
            onChangeMonth={handleChangeMonth}
            onChangeYear={handleChangeYear}
            onEditTransaction={openEditTransaction}
          />
        )}

        {activeTab === 'accounts' && (
          <AccountsTab
            onEditTransaction={openEditTransaction}
            onStartTransfer={(fromId) => openAddTransaction(selectedDate, 'transfer', fromId)}
          />
        )}

        {activeTab === 'more' && (
          <MoreTab
            onOpenCategories={() => setCategoriesOpen(true)}
            onOpenAccounts={() => setActiveTab('accounts')}
            onOpenBudgets={() => setBudgetOpen(true)}
            onExportExcel={handleExportExcel}
            onToast={showToast}
          />
        )}
      </AppShell>

      <TransactionSheet
        open={txSheetOpen}
        editingTransaction={editingTx}
        defaultDate={txDefaultDate}
        defaultType={txDefaultType}
        defaultAccountId={txDefaultAccount}
        onClose={() => setTxSheetOpen(false)}
        onSaved={(msg) => showToast(msg)}
      />

      <BudgetSheet
        open={budgetOpen}
        onClose={() => setBudgetOpen(false)}
        onSaved={(msg) => showToast(msg)}
      />

      <NoteSheet
        open={noteSheetOpen}
        editingNote={editingNote}
        defaultDate={selectedDate}
        onClose={() => setNoteSheetOpen(false)}
        onSaved={(msg) => showToast(msg)}
      />

      <CategoryManagerSheet
        open={categoriesOpen}
        onClose={() => setCategoriesOpen(false)}
        onSaved={(msg) => showToast(msg)}
      />

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant ?? 'success'}
        onDone={() => setToast(null)}
      />
    </>
  );
}
