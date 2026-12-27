export type TransactionType = 'income' | 'expense' | 'transfer';

export type AccountGroup = 'Bank' | 'Cash' | 'Wallet' | 'Accounts' | 'Card';
export type AccountKind = 'bank' | 'cash' | 'wallet';

export interface Account {
  id: string;
  name: string;
  group: AccountGroup;
  initialBalance: number;
  note?: string;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  type: 'income' | 'expense' | 'transfer';
  color: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD (local date)
  time: string; // HH:mm
  categoryId?: string;
  accountId: string;
  toAccountId?: string;
  note: string;
  starred?: boolean;
  createdAt: number;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  checklist?: ChecklistItem[];
  date: string; // YYYY-MM-DD
  pinned?: boolean;
  updatedAt: number;
}

export interface BudgetConfig {
  monthlyLimit: number | null;
  categoryLimits: Record<string, number>;
}

export interface AppSettings {
  currencySymbol: string;
  darkMode: boolean;
  startOfWeek: 0 | 1;
}

export interface FilterState {
  query: string;
  type: 'all' | TransactionType;
  categoryIds: string[];
  accountIds: string[];
  starredOnly: boolean;
  minAmount: string;
  maxAmount: string;
}

export type StatsPeriod = 'weekly' | 'monthly' | 'annually' | 'period';
export type MainTab = 'trans' | 'stats' | 'accounts' | 'more';
export type TransSubTab = 'daily' | 'calendar' | 'monthly' | 'total' | 'note';

export interface FinanceState {
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  notes: NoteItem[];
  budgets: BudgetConfig;
  settings: AppSettings;
}

export const EMPTY_FILTERS: FilterState = {
  query: '',
  type: 'all',
  categoryIds: [],
  accountIds: [],
  starredOnly: false,
  minAmount: '',
  maxAmount: '',
};
