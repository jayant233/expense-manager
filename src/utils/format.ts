const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatNumber(val: number): string {
  const safe = Math.abs(val) < 0.005 ? 0 : val;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatCurrency(val: number, symbol = '₹'): string {
  const safe = Math.abs(val) < 0.005 ? 0 : val;
  if (safe < 0) {
    return `${symbol} -${formatNumber(Math.abs(safe))}`;
  }
  return `${symbol} ${formatNumber(safe)}`;
}

export function formatCompactCurrency(val: number, symbol = '₹'): string {
  const abs = Math.abs(val);
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(abs);
  return `${val < 0 ? '-' : ''}${symbol}${formatted}`;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toLocalDateString(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayLocal(): string {
  return toLocalDateString(new Date());
}

export function getCurrentTimeLocal(): string {
  const now = new Date();
  return `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
}

export function formatMonthYear(year: number, monthIndex: number): string {
  return `${SHORT_MONTHS[monthIndex]} ${year}`;
}

export function formatShortMonth(monthIndex: number): string {
  return SHORT_MONTHS[monthIndex];
}

export function formatFullMonthYear(year: number, monthIndex: number): string {
  return `${FULL_MONTHS[monthIndex]} ${year}`;
}

export function formatDayName(dateStr: string): string {
  return DAY_NAMES[parseLocalDate(dateStr).getDay()];
}

export function getDayOfWeekIndex(dateStr: string): number {
  return parseLocalDate(dateStr).getDay();
}

export function formatDotMonthYear(dateStr: string): string {
  const [y, m] = dateStr.split('-');
  return `${m}.${y}`;
}

export function formatDayMonthDot(date: Date): string {
  return `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}`;
}

export function formatMonthRangeShort(year: number, monthIndex: number): string {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  const yy = String(year).slice(-2);
  const mm = pad2(monthIndex + 1);
  return `01.${mm}.${yy} ~ ${pad2(lastDay)}.${mm}.${yy}`;
}

export function formatMonthRangeDDMM(year: number, monthIndex: number): string {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  const mm = pad2(monthIndex + 1);
  return `01.${mm} ~ ${pad2(lastDay)}.${mm}`;
}

export function getWeekBounds(anchorDate: Date): { start: Date; end: Date } {
  const start = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate());
  start.setDate(start.getDate() - start.getDay()); // Sunday
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  end.setDate(end.getDate() + 6); // Saturday
  return { start, end };
}

export function formatWeekLabel(anchorDate: Date): string {
  const { start, end } = getWeekBounds(anchorDate);
  return `${formatDayMonthDot(start)} ~ ${formatDayMonthDot(end)}`;
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
