import type { Account, Category, FilterState, Transaction } from '../types/finance';
import { formatDayMonthDot, getWeekBounds, parseLocalDate, toLocalDateString } from './format';

export interface SummaryTotals {
  income: number;
  expenses: number;
  total: number;
}

export interface DayGroup {
  date: string;
  dayNumber: number;
  income: number;
  expenses: number;
  transactions: Transaction[];
}

export interface CalendarCell {
  date: string;
  dayNumber: number;
  dayLabel: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  dayOfWeek: number;
  income: number;
  expenses: number;
  net: number;
  count: number;
}

export interface WeekSlice {
  startDate: string;
  endDate: string;
  label: string;
  income: number;
  expenses: number;
  total: number;
  isCurrentWeek: boolean;
  transactions: Transaction[];
}

export interface MonthSlice {
  monthIndex: number;
  income: number;
  expenses: number;
  total: number;
  weeks: WeekSlice[];
}

export interface CategorySlice {
  categoryId: string;
  name: string;
  emoji: string;
  color: string;
  amount: number;
  pct: number; // 1 decimal
  roundedPct: number; // integer
  transactions: Transaction[];
}

export interface AccountBalanceRow {
  account: Account;
  balance: number; // signed (+ asset, - liability)
  balancePayable: number; // Card payable
  outstandingBalance: number; // Card outstanding
  txCount: number;
}

export interface AccountsSummary {
  assets: number;
  liabilities: number;
  total: number;
  groups: {
    Cash: AccountBalanceRow[];
    Accounts: AccountBalanceRow[];
    Card: AccountBalanceRow[];
  };
  groupTotals: {
    Cash: number;
    Accounts: number;
    CardPayable: number;
    CardOutstanding: number;
  };
}

export function getMonthTransactions(txs: Transaction[], year: number, monthIndex: number): Transaction[] {
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;
  return txs.filter((tx) => tx.date.startsWith(prefix));
}

export function getYearTransactions(txs: Transaction[], year: number): Transaction[] {
  const prefix = `${year}-`;
  return txs.filter((tx) => tx.date.startsWith(prefix));
}

export function getPeriodTransactions(txs: Transaction[], startDate: string, endDate: string): Transaction[] {
  return txs.filter((tx) => tx.date >= startDate && tx.date <= endDate);
}

export function applyFilters(
  txs: Transaction[],
  filters: FilterState,
  categories: Category[],
  accounts: Account[]
): Transaction[] {
  const q = filters.query.trim().toLowerCase();
  const minAmt = filters.minAmount !== '' ? Number(filters.minAmount) : null;
  const maxAmt = filters.maxAmount !== '' ? Number(filters.maxAmount) : null;

  return txs.filter((tx) => {
    if (filters.starredOnly && !tx.starred) return false;
    if (filters.type !== 'all' && tx.type !== filters.type) return false;
    if (filters.categoryIds.length > 0 && (!tx.categoryId || !filters.categoryIds.includes(tx.categoryId))) {
      return false;
    }
    if (
      filters.accountIds.length > 0 &&
      !filters.accountIds.includes(tx.accountId) &&
      (!tx.toAccountId || !filters.accountIds.includes(tx.toAccountId))
    ) {
      return false;
    }
    if (minAmt !== null && !Number.isNaN(minAmt) && tx.amount < minAmt) return false;
    if (maxAmt !== null && !Number.isNaN(maxAmt) && tx.amount > maxAmt) return false;

    if (q) {
      const cat = categories.find((c) => c.id === tx.categoryId);
      const acc = accounts.find((a) => a.id === tx.accountId);
      const toAcc = accounts.find((a) => a.id === tx.toAccountId);
      const haystack = [
        tx.note,
        cat?.name ?? '',
        acc?.name ?? '',
        toAcc?.name ?? '',
        tx.amount.toString(),
        tx.date,
        tx.type,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function hasActiveFilters(filters: FilterState): boolean {
  return Boolean(
    filters.query.trim() ||
      filters.type !== 'all' ||
      filters.categoryIds.length > 0 ||
      filters.accountIds.length > 0 ||
      filters.starredOnly ||
      filters.minAmount !== '' ||
      filters.maxAmount !== ''
  );
}

export function computeSummary(txs: Transaction[]): SummaryTotals {
  let income = 0;
  let expenses = 0;
  for (const tx of txs) {
    if (tx.type === 'income') income += tx.amount;
    else if (tx.type === 'expense') expenses += tx.amount;
  }
  return { income, expenses, total: income - expenses };
}

export function groupByDay(txs: Transaction[]): DayGroup[] {
  const map = new Map<string, Transaction[]>();
  for (const tx of txs) {
    const arr = map.get(tx.date) ?? [];
    arr.push(tx);
    map.set(tx.date, arr);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, list]) => {
      const sorted = [...list].sort((a, b) => b.createdAt - a.createdAt);
      const { income, expenses } = computeSummary(sorted);
      return {
        date,
        dayNumber: parseLocalDate(date).getDate(),
        income,
        expenses,
        transactions: sorted,
      };
    });
}

export function buildCalendarGrid(
  year: number,
  monthIndex: number,
  txs: Transaction[],
  todayStr: string
): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const startDay = firstOfMonth.getDay(); // 0 = Sun
  const gridStart = new Date(year, monthIndex, 1 - startDay);

  const byDate = new Map<string, { income: number; expenses: number; count: number }>();
  for (const tx of txs) {
    const cur = byDate.get(tx.date) ?? { income: 0, expenses: 0, count: 0 };
    if (tx.type === 'income') cur.income += tx.amount;
    else if (tx.type === 'expense') cur.expenses += tx.amount;
    cur.count += 1;
    byDate.set(tx.date, cur);
  }

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    const dateStr = toLocalDateString(d);
    const entry = byDate.get(dateStr) ?? { income: 0, expenses: 0, count: 0 };
    const dayNum = d.getDate();
    const isCurrentMonth = d.getMonth() === monthIndex && d.getFullYear() === year;
    const dayLabel = dayNum === 1 ? `1.${d.getMonth() + 1}` : String(dayNum);

    cells.push({
      date: dateStr,
      dayNumber: dayNum,
      dayLabel,
      isCurrentMonth,
      isToday: dateStr === todayStr,
      dayOfWeek: d.getDay(),
      income: entry.income,
      expenses: entry.expenses,
      net: entry.income - entry.expenses,
      count: entry.count,
    });
  }
  return cells;
}

export function buildMonthlyBreakdown(year: number, txs: Transaction[], todayStr: string): MonthSlice[] {
  const todayDate = parseLocalDate(todayStr);
  const todayWeek = getWeekBounds(todayDate);
  const todayWeekStartStr = toLocalDateString(todayWeek.start);

  const months: MonthSlice[] = [];
  for (let m = 11; m >= 0; m--) {
    const monthTxs = getMonthTransactions(txs, year, m);
    const { income, expenses, total } = computeSummary(monthTxs);

    // Build Sun–Sat week slices covering all days of month m
    const first = new Date(year, m, 1);
    const last = new Date(year, m + 1, 0);
    const cursor = getWeekBounds(first).start;
    const weeks: WeekSlice[] = [];

    while (cursor <= last) {
      const wStart = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
      const wEnd = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 6);
      const startDate = toLocalDateString(wStart);
      const endDate = toLocalDateString(wEnd);

      // Only include transactions inside THIS month if it's Dec/boundary, matching Image 3
      const weekTxs = monthTxs.filter((tx) => tx.date >= startDate && tx.date <= endDate);
      const ws = computeSummary(weekTxs);

      weeks.push({
        startDate,
        endDate,
        label: `${formatDayMonthDot(wStart)} ~ ${formatDayMonthDot(wEnd)}`,
        income: ws.income,
        expenses: ws.expenses,
        total: ws.total,
        isCurrentWeek: startDate === todayWeekStartStr,
        transactions: weekTxs,
      });

      cursor.setDate(cursor.getDate() + 7);
    }

    weeks.reverse(); // Latest week at top matching Image 3
    months.push({ monthIndex: m, income, expenses, total, weeks });
  }
  return months;
}

export function computeCategoryBreakdown(
  txs: Transaction[],
  type: 'income' | 'expense',
  categories: Category[]
): CategorySlice[] {
  const filtered = txs.filter((tx) => tx.type === type);
  const grandTotal = filtered.reduce((sum, tx) => sum + tx.amount, 0);
  const map = new Map<string, { amount: number; transactions: Transaction[] }>();

  for (const tx of filtered) {
    const key = tx.categoryId || (type === 'expense' ? 'cat-other' : 'cat-other-income');
    const entry = map.get(key) ?? { amount: 0, transactions: [] };
    entry.amount += tx.amount;
    entry.transactions.push(tx);
    map.set(key, entry);
  }

  return Array.from(map.entries())
    .map(([categoryId, data]) => {
      const cat = categories.find((c) => c.id === categoryId);
      const rawPct = grandTotal > 0 ? (data.amount / grandTotal) * 100 : 0;
      return {
        categoryId,
        name: cat?.name ?? 'Other',
        emoji: cat?.emoji ?? '',
        color: cat?.color ?? '#F86B63',
        amount: data.amount,
        pct: Math.round(rawPct * 10) / 10,
        roundedPct: Math.round(rawPct),
        transactions: [...data.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt),
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

export function computeAccountBalances(accounts: Account[], txs: Transaction[]): AccountsSummary {
  const balances = new Map<string, number>();
  const counts = new Map<string, number>();

  for (const acc of accounts) {
    balances.set(acc.id, acc.initialBalance || 0);
    counts.set(acc.id, 0);
  }

  for (const tx of txs) {
    counts.set(tx.accountId, (counts.get(tx.accountId) ?? 0) + 1);
    if (tx.type === 'income') {
      balances.set(tx.accountId, (balances.get(tx.accountId) ?? 0) + tx.amount);
    } else if (tx.type === 'expense') {
      balances.set(tx.accountId, (balances.get(tx.accountId) ?? 0) - tx.amount);
    } else if (tx.type === 'transfer') {
      balances.set(tx.accountId, (balances.get(tx.accountId) ?? 0) - tx.amount);
      if (tx.toAccountId) {
        balances.set(tx.toAccountId, (balances.get(tx.toAccountId) ?? 0) + tx.amount);
        counts.set(tx.toAccountId, (counts.get(tx.toAccountId) ?? 0) + 1);
      }
    }
  }

  const groups: AccountsSummary['groups'] = { Cash: [], Accounts: [], Card: [] };
  let assets = 0;
  let liabilities = 0;

  for (const acc of accounts) {
    const bal = balances.get(acc.id) ?? 0;
    if (bal > 0) assets += bal;
    else if (bal < 0) liabilities += Math.abs(bal);

    const row: AccountBalanceRow = {
      account: acc,
      balance: bal,
      balancePayable: acc.group === 'Card' && bal < 0 ? Math.abs(bal) : 0,
      outstandingBalance: acc.group === 'Card' && bal < 0 ? Math.abs(bal) : 0,
      txCount: counts.get(acc.id) ?? 0,
    };
    groups[acc.group].push(row);
  }

  return {
    assets,
    liabilities,
    total: assets - liabilities,
    groups,
    groupTotals: {
      Cash: groups.Cash.reduce((s, r) => s + r.balance, 0),
      Accounts: groups.Accounts.reduce((s, r) => s + r.balance, 0),
      CardPayable: groups.Card.reduce((s, r) => s + r.balancePayable, 0),
      CardOutstanding: groups.Card.reduce((s, r) => s + r.outstandingBalance, 0),
    },
  };
}

export function computeTotalScreenStats(
  year: number,
  monthIndex: number,
  allTxs: Transaction[],
  accounts: Account[]
) {
  const currentTxs = getMonthTransactions(allTxs, year, monthIndex);
  const prevDate = new Date(year, monthIndex - 1, 1);
  const prevTxs = getMonthTransactions(allTxs, prevDate.getFullYear(), prevDate.getMonth());

  const currentExpenses = computeSummary(currentTxs).expenses;
  const prevExpenses = computeSummary(prevTxs).expenses;

  let comparedPct = 0;
  if (prevExpenses === 0 && currentExpenses > 0) comparedPct = 100;
  else if (prevExpenses > 0) comparedPct = Math.round((currentExpenses / prevExpenses) * 100);

  const accMap = new Map(accounts.map((a) => [a.id, a]));
  let cashAccountsExpenses = 0;
  let cardExpenses = 0;
  let transfersTotal = 0;

  for (const tx of currentTxs) {
    const acc = accMap.get(tx.accountId);
    if (tx.type === 'expense') {
      if (acc?.group === 'Card') cardExpenses += tx.amount;
      else cashAccountsExpenses += tx.amount;
    } else if (tx.type === 'transfer') {
      transfersTotal += tx.amount;
    }
  }

  return {
    comparedPct,
    cashAccountsExpenses,
    cardExpenses,
    transfersTotal,
  };
}

// Safe recursive-descent math expression evaluator (supports +, -, *, /, ×, ÷, decimals, parentheses)
export function evaluateMathExpression(raw: string): number | null {
  const cleaned = raw.replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  if (!cleaned) return null;
  if (!/^[0-9+\-*/().]+$/.test(cleaned)) return null;

  let pos = 0;

  function parseExpression(): number {
    let left = parseTerm();
    while (pos < cleaned.length && (cleaned[pos] === '+' || cleaned[pos] === '-')) {
      const op = cleaned[pos++];
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (pos < cleaned.length && (cleaned[pos] === '*' || cleaned[pos] === '/')) {
      const op = cleaned[pos++];
      const right = parseFactor();
      if (op === '*') left *= right;
      else {
        if (right === 0) throw new Error('Division by zero');
        left /= right;
      }
    }
    return left;
  }

  function parseFactor(): number {
    if (cleaned[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (cleaned[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (cleaned[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (cleaned[pos] === ')') pos++;
      return val;
    }
    const start = pos;
    while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos])) pos++;
    const numStr = cleaned.slice(start, pos);
    if (!numStr || Number.isNaN(Number(numStr))) throw new Error('Invalid number');
    return Number(numStr);
  }

  try {
    const result = parseExpression();
    if (pos !== cleaned.length || !Number.isFinite(result)) return null;
    return Math.round(result * 100) / 100;
  } catch {
    return null;
  }
}
