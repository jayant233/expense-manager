import * as XLSX from 'xlsx';
import type { Account, Category, FinanceState, Transaction } from '../types/finance';
import { computeAccountOverview, computeCategoryBreakdown, getAccountKindLabel } from './calc';
import { formatMonthYear } from './format';

export function exportMonthToExcel(
  year: number,
  monthIndex: number,
  monthTxs: Transaction[],
  allTxs: Transaction[],
  categories: Category[],
  accounts: Account[]
): string {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const accMap = new Map(accounts.map((a) => [a.id, a]));

  // Sheet 1: Transactions
  const txRows = [...monthTxs]
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))
    .map((tx) => {
      const catName = catMap.get(tx.categoryId ?? '')?.name;
      return {
        Date: tx.date,
        Time: tx.time,
        Type: tx.type.charAt(0).toUpperCase() + tx.type.slice(1),
        Category: tx.type === 'transfer' ? (catName ? `Transfer (${catName})` : 'Transfer') : (catName ?? 'Other'),
        Account: accMap.get(tx.accountId)?.name ?? '',
        'To Account': tx.toAccountId ? (accMap.get(tx.toAccountId)?.name ?? '') : '',
        Amount: tx.amount,
        Note: tx.note,
        Starred: tx.starred ? 'Yes' : 'No',
      };
    });

  // Sheet 2: Category Summary
  const expSummary = computeCategoryBreakdown(monthTxs, 'expense', categories).map((s) => ({
    Type: 'Expense',
    Category: s.name,
    Amount: s.amount,
    'Share %': `${s.pct.toFixed(1)}%`,
  }));
  const incSummary = computeCategoryBreakdown(monthTxs, 'income', categories).map((s) => ({
    Type: 'Income',
    Category: s.name,
    Amount: s.amount,
    'Share %': `${s.pct.toFixed(1)}%`,
  }));

  // Sheet 3: Accounts
  const accOverview = computeAccountOverview(accounts, allTxs, year, monthIndex);
  const accRows = accOverview.items.map((item) => ({
    Type: getAccountKindLabel(item.account.group),
    Account: item.account.name,
    'Available Balance (INR)': item.availableBalance,
    'Added This Month': item.addedThisMonth,
    'Spent This Month': item.spentThisMonth,
    'Transactions Count': item.txCount,
  }));

  const wb = XLSX.utils.book_new();
  const wsTx = XLSX.utils.json_to_sheet(txRows.length ? txRows : [{ Date: '', Type: 'No transactions this month' }]);
  const wsCat = XLSX.utils.json_to_sheet([...incSummary, ...expSummary]);
  const wsAcc = XLSX.utils.json_to_sheet(accRows);

  wsTx['!cols'] = [
    { wch: 12 }, { wch: 8 }, { wch: 10 }, { wch: 22 },
    { wch: 16 }, { wch: 16 }, { wch: 12 }, { wch: 24 }, { wch: 8 },
  ];
  wsCat['!cols'] = [{ wch: 10 }, { wch: 18 }, { wch: 12 }, { wch: 10 }];
  wsAcc['!cols'] = [{ wch: 10 }, { wch: 18 }, { wch: 22 }, { wch: 18 }, { wch: 18 }, { wch: 18 }];

  XLSX.utils.book_append_sheet(wb, wsTx, 'Transactions');
  XLSX.utils.book_append_sheet(wb, wsCat, 'Category Summary');
  XLSX.utils.book_append_sheet(wb, wsAcc, 'Accounts');

  const fileName = `ExpenseManager_${formatMonthYear(year, monthIndex).replace(/\s+/g, '_')}.xlsx`;
  XLSX.writeFile(wb, fileName);
  return fileName;
}

export function exportJsonBackup(state: FinanceState): string {
  const payload = {
    app: 'Expense Manager',
    version: 2,
    exportedAt: new Date().toISOString(),
    data: state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const fileName = `expense-manager-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
  return fileName;
}

export function parseJsonBackup(text: string): FinanceState | null {
  try {
    const parsed = JSON.parse(text);
    const candidate = parsed?.data ?? parsed;
    if (
      !candidate ||
      !Array.isArray(candidate.transactions) ||
      !Array.isArray(candidate.accounts) ||
      !Array.isArray(candidate.categories)
    ) {
      return null;
    }
    return {
      transactions: candidate.transactions,
      accounts: candidate.accounts,
      categories: candidate.categories,
      notes: Array.isArray(candidate.notes) ? candidate.notes : [],
      budgets: candidate.budgets ?? { monthlyLimit: null, categoryLimits: {} },
      settings: {
        currencySymbol: '₹',
        darkMode: Boolean(candidate.settings?.darkMode),
        startOfWeek: candidate.settings?.startOfWeek ?? 0,
      },
    };
  } catch {
    return null;
  }
}
