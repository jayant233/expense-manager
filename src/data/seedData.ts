import type { Account, Category, FinanceState, Transaction } from '../types/finance';

export const DEFAULT_ACCOUNTS: Account[] = [
  { id: 'acc-cash', name: 'Cash', group: 'Cash', initialBalance: 0 },
  { id: 'acc-accounts', name: 'Accounts', group: 'Accounts', initialBalance: 0 },
  { id: 'acc-card', name: 'Card', group: 'Card', initialBalance: 0 },
];

export const DEFAULT_CATEGORIES: Category[] = [
  // Expense categories — exact colors & emojis from reference screenshots
  { id: 'cat-other', name: 'Other', emoji: '', type: 'expense', color: '#F86B63' },
  { id: 'cat-food', name: 'Food', emoji: '🍜', type: 'expense', color: '#FA9352' },
  { id: 'cat-transport', name: 'Transport', emoji: '🚕', type: 'expense', color: '#FBC946' },
  { id: 'cat-health', name: 'Health', emoji: '🧘', type: 'expense', color: '#F3E828' },
  // Extra ready-to-use expense categories
  { id: 'cat-shopping', name: 'Shopping', emoji: '🛍️', type: 'expense', color: '#76C776' },
  { id: 'cat-bills', name: 'Bills', emoji: '🧾', type: 'expense', color: '#4AB8E8' },
  { id: 'cat-entertainment', name: 'Entertainment', emoji: '🎬', type: 'expense', color: '#8E7CE6' },
  { id: 'cat-education', name: 'Education', emoji: '📚', type: 'expense', color: '#E673B5' },
  { id: 'cat-groceries', name: 'Groceries', emoji: '🛒', type: 'expense', color: '#56C2B6' },

  // Income categories — exact colors & emojis from reference screenshots
  { id: 'cat-petty', name: 'Petty cash', emoji: '💵', type: 'income', color: '#F86B63' },
  { id: 'cat-allowance', name: 'Allowance', emoji: '🤑', type: 'income', color: '#FA9352' },
  // Extra ready-to-use income categories
  { id: 'cat-salary', name: 'Salary', emoji: '💼', type: 'income', color: '#FBC946' },
  { id: 'cat-bonus', name: 'Bonus', emoji: '🎁', type: 'income', color: '#76C776' },
  { id: 'cat-other-income', name: 'Other Income', emoji: '✨', type: 'income', color: '#4AB8E8' },
];

// Exact Dec 2026 transactions verified against all 9 reference images:
// Income: 2,060.00 (Petty cash 1,410.00 / 68.4%, Allowance 650.00 / 31.6%)
// Expenses: 3,722.00 (Other 1,840.00 / 49.4%, Food 1,332.00 / 35.8%, Transport 500.00 / 13.4%, Health 50.00 / 1.3%)
// Accounts: Cash +630.00 (Assets), Accounts -2,292.00 (Liabilities), Card 0.00, Total -1,662.00
export const SEED_TRANSACTIONS: Transaction[] = [
  // Dec 24 (Thu) — Income 210, Expense 0
  {
    id: 'tx-20261224-1',
    type: 'income',
    amount: 210,
    date: '2026-12-24',
    time: '10:30',
    categoryId: 'cat-petty',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1798088400000,
  },
  // Dec 23 (Wed) — Income 150, Expense 292 (ordered top-to-bottom as in Image 1)
  {
    id: 'tx-20261223-1',
    type: 'expense',
    amount: 230,
    date: '2026-12-23',
    time: '19:45',
    categoryId: 'cat-food',
    accountId: 'acc-accounts',
    note: '',
    createdAt: 1798035300000,
  },
  {
    id: 'tx-20261223-2',
    type: 'income',
    amount: 150,
    date: '2026-12-23',
    time: '14:15',
    categoryId: 'cat-petty',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1798015500000,
  },
  {
    id: 'tx-20261223-3',
    type: 'expense',
    amount: 62,
    date: '2026-12-23',
    time: '09:10',
    categoryId: 'cat-food',
    accountId: 'acc-accounts',
    note: '',
    createdAt: 1797997200000,
  },
  // Dec 22 (Tue) — Income 200, Expense 450 (ordered top-to-bottom as in Image 1)
  {
    id: 'tx-20261222-1',
    type: 'expense',
    amount: 400,
    date: '2026-12-22',
    time: '20:00',
    categoryId: 'cat-food',
    accountId: 'acc-accounts',
    note: '',
    createdAt: 1797949800000,
  },
  {
    id: 'tx-20261222-2',
    type: 'expense',
    amount: 50,
    date: '2026-12-22',
    time: '13:20',
    categoryId: 'cat-food',
    accountId: 'acc-accounts',
    note: '',
    createdAt: 1797925800000,
  },
  {
    id: 'tx-20261222-3',
    type: 'income',
    amount: 200,
    date: '2026-12-22',
    time: '08:30',
    categoryId: 'cat-allowance',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1797908400000,
  },
  // Dec 21 (Mon) — Income 500
  {
    id: 'tx-20261221-1',
    type: 'income',
    amount: 500,
    date: '2026-12-21',
    time: '11:00',
    categoryId: 'cat-petty',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1797831000000,
  },
  // Dec 20 (Sun) — Income 200, Expense 800
  {
    id: 'tx-20261220-1',
    type: 'expense',
    amount: 600,
    date: '2026-12-20',
    time: '18:00',
    categoryId: 'cat-other',
    accountId: 'acc-accounts',
    note: '',
    createdAt: 1797769800000,
  },
  {
    id: 'tx-20261220-2',
    type: 'expense',
    amount: 200,
    date: '2026-12-20',
    time: '15:10',
    categoryId: 'cat-other',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1797759600000,
  },
  {
    id: 'tx-20261220-3',
    type: 'income',
    amount: 200,
    date: '2026-12-20',
    time: '09:30',
    categoryId: 'cat-petty',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1797739200000,
  },
  // Dec 18 (Fri) — Income 350
  {
    id: 'tx-20261218-1',
    type: 'income',
    amount: 350,
    date: '2026-12-18',
    time: '12:00',
    categoryId: 'cat-petty',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1797575400000,
  },
  // Dec 17 (Thu) — Expense 150
  {
    id: 'tx-20261217-1',
    type: 'expense',
    amount: 50,
    date: '2026-12-17',
    time: '17:30',
    categoryId: 'cat-health',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1797508800000,
  },
  {
    id: 'tx-20261217-2',
    type: 'expense',
    amount: 100,
    date: '2026-12-17',
    time: '13:00',
    categoryId: 'cat-food',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1797492600000,
  },
  // Dec 15 (Tue) — Expense 1,080
  {
    id: 'tx-20261215-1',
    type: 'expense',
    amount: 1040,
    date: '2026-12-15',
    time: '19:00',
    categoryId: 'cat-other',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1797341400000,
  },
  {
    id: 'tx-20261215-2',
    type: 'expense',
    amount: 40,
    date: '2026-12-15',
    time: '10:15',
    categoryId: 'cat-food',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1797309900000,
  },
  // Dec 14 (Mon) — Income 200, Expense 450
  {
    id: 'tx-20261214-1',
    type: 'expense',
    amount: 450,
    date: '2026-12-14',
    time: '20:10',
    categoryId: 'cat-food',
    accountId: 'acc-accounts',
    note: '',
    createdAt: 1797259200000,
  },
  {
    id: 'tx-20261214-2',
    type: 'income',
    amount: 200,
    date: '2026-12-14',
    time: '09:00',
    categoryId: 'cat-allowance',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1797219000000,
  },
  // Dec 12 (Sat) — Income 250, Expense 500
  {
    id: 'tx-20261212-1',
    type: 'expense',
    amount: 500,
    date: '2026-12-12',
    time: '16:45',
    categoryId: 'cat-transport',
    accountId: 'acc-accounts',
    note: '',
    createdAt: 1797074100000,
  },
  {
    id: 'tx-20261212-2',
    type: 'income',
    amount: 250,
    date: '2026-12-12',
    time: '11:30',
    categoryId: 'cat-allowance',
    accountId: 'acc-cash',
    note: '',
    createdAt: 1797055200000,
  },
];

export const INITIAL_STATE: FinanceState = {
  transactions: SEED_TRANSACTIONS,
  accounts: DEFAULT_ACCOUNTS,
  categories: DEFAULT_CATEGORIES,
  notes: [],
  budgets: {
    monthlyLimit: null,
    categoryLimits: {},
  },
  settings: {
    currencySymbol: '₹',
    darkMode: false,
    startOfWeek: 0,
  },
};

export const CATEGORY_COLOR_SWATCHES = [
  '#F86B63',
  '#FA9352',
  '#FBC946',
  '#F3E828',
  '#76C776',
  '#56C2B6',
  '#4AB8E8',
  '#6488EA',
  '#8E7CE6',
  '#E673B5',
  '#A2887B',
  '#7E8B9B',
];

export const EMOJI_PRESETS = [
  '🍜', '🍔', '☕', '🛒', '🚕', '🚌', '⛽', '🧘', '💊', '🏥',
  '🛍️', '👕', '🧾', '💡', '📱', '🎬', '🎮', '📚', '🏠', '✈️',
  '💵', '🤑', '💼', '🎁', '💰', '📈', '✨', '🐾', '🎂', '🏋️',
];
