import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type {
  Account,
  AppSettings,
  BudgetConfig,
  Category,
  FinanceState,
  NoteItem,
  Transaction,
} from '../types/finance';
import {
  DEFAULT_ACCOUNTS,
  DEFAULT_CATEGORIES,
  DEFAULT_TRANSFER_CATEGORIES,
  INITIAL_STATE,
} from '../data/seedData';
import { uid } from '../utils/format';

const STORAGE_KEY = 'expense-manager:state:v1';

interface FinanceContextValue {
  state: FinanceState;
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => Transaction;
  updateTransaction: (id: string, patch: Partial<Omit<Transaction, 'id'>>) => void;
  deleteTransaction: (id: string) => void;
  toggleStarTransaction: (id: string) => void;
  addAccount: (acc: Omit<Account, 'id'>) => Account;
  updateAccount: (id: string, patch: Partial<Omit<Account, 'id'>>) => void;
  deleteAccount: (id: string) => void;
  addCategory: (cat: Omit<Category, 'id'>) => Category;
  updateCategory: (id: string, patch: Partial<Omit<Category, 'id'>>) => void;
  deleteCategory: (id: string) => void;
  addNote: (note: Omit<NoteItem, 'id' | 'updatedAt'>) => NoteItem;
  updateNote: (id: string, patch: Partial<Omit<NoteItem, 'id'>>) => void;
  deleteNote: (id: string) => void;
  updateBudgets: (budgets: BudgetConfig) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  importBackup: (data: FinanceState) => void;
  resetToSampleData: () => void;
  clearAllData: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function ensureTransferCategories(categories: Category[]): Category[] {
  const hasTransfer = categories.some((c) => c.type === 'transfer');
  return hasTransfer ? categories : [...categories, ...DEFAULT_TRANSFER_CATEGORIES];
}

function loadState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<FinanceState>;
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.accounts) || !Array.isArray(parsed.categories)) {
      return INITIAL_STATE;
    }
    const baseCategories = parsed.categories.length ? parsed.categories : DEFAULT_CATEGORIES;
    return {
      // Preserve every existing transaction, account, category, note, and budget from phone storage
      transactions: parsed.transactions,
      accounts: parsed.accounts.length ? parsed.accounts : DEFAULT_ACCOUNTS,
      categories: ensureTransferCategories(baseCategories),
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      budgets: parsed.budgets ?? { monthlyLimit: null, categoryLimits: {} },
      settings: {
        // Lock currency strictly to Indian Rupees (₹)
        currencySymbol: '₹',
        darkMode: Boolean(parsed.settings?.darkMode),
        startOfWeek: parsed.settings?.startOfWeek ?? 0,
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FinanceState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota exceeded or blocked
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.darkMode) {
      root.classList.add('dark');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#13151A');
    } else {
      root.classList.remove('dark');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#ffffff');
    }
  }, [state.settings.darkMode]);

  const addTransaction = useCallback((tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    const created: Transaction = { ...tx, id: uid('tx'), createdAt: Date.now() };
    setState((prev) => ({ ...prev, transactions: [created, ...prev.transactions] }));
    return created;
  }, []);

  const updateTransaction = useCallback((id: string, patch: Partial<Omit<Transaction, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) => (tx.id === id ? { ...tx, ...patch } : tx)),
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== id),
    }));
  }, []);

  const toggleStarTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) => (tx.id === id ? { ...tx, starred: !tx.starred } : tx)),
    }));
  }, []);

  const addAccount = useCallback((acc: Omit<Account, 'id'>) => {
    const created: Account = { ...acc, id: uid('acc') };
    setState((prev) => ({ ...prev, accounts: [...prev.accounts, created] }));
    return created;
  }, []);

  const updateAccount = useCallback((id: string, patch: Partial<Omit<Account, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  }, []);

  const deleteAccount = useCallback((id: string) => {
    setState((prev) => {
      if (prev.accounts.length <= 1) return prev;
      return {
        ...prev,
        accounts: prev.accounts.filter((a) => a.id !== id),
      };
    });
  }, []);

  const addCategory = useCallback((cat: Omit<Category, 'id'>) => {
    const created: Category = { ...cat, id: uid('cat') };
    setState((prev) => ({ ...prev, categories: [...prev.categories, created] }));
    return created;
  }, []);

  const updateCategory = useCallback((id: string, patch: Partial<Omit<Category, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
  }, []);

  const addNote = useCallback((note: Omit<NoteItem, 'id' | 'updatedAt'>) => {
    const created: NoteItem = { ...note, id: uid('note'), updatedAt: Date.now() };
    setState((prev) => ({ ...prev, notes: [created, ...prev.notes] }));
    return created;
  }, []);

  const updateNote = useCallback((id: string, patch: Partial<Omit<NoteItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n)),
    }));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
  }, []);

  const updateBudgets = useCallback((budgets: BudgetConfig) => {
    setState((prev) => ({ ...prev, budgets }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch, currencySymbol: '₹' },
    }));
  }, []);

  const importBackup = useCallback((data: FinanceState) => {
    setState({
      ...data,
      categories: ensureTransferCategories(data.categories.length ? data.categories : DEFAULT_CATEGORIES),
      settings: { ...data.settings, currencySymbol: '₹' },
    });
  }, []);

  const resetToSampleData = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  const clearAllData = useCallback(() => {
    setState((prev) => ({
      transactions: [],
      accounts: DEFAULT_ACCOUNTS,
      categories: DEFAULT_CATEGORIES,
      notes: [],
      budgets: { monthlyLimit: null, categoryLimits: {} },
      settings: { ...prev.settings, currencySymbol: '₹' },
    }));
  }, []);

  return (
    <FinanceContext.Provider
      value={{
        state,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        toggleStarTransaction,
        addAccount,
        updateAccount,
        deleteAccount,
        addCategory,
        updateCategory,
        deleteCategory,
        addNote,
        updateNote,
        deleteNote,
        updateBudgets,
        updateSettings,
        importBackup,
        resetToSampleData,
        clearAllData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}
