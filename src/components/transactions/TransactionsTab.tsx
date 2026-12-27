import { useState } from 'react';
import { ChevronLeft, ChevronRight, ListFilter, Search, Star, X } from 'lucide-react';
import type {
  FilterState,
  NoteItem,
  Transaction,
  TransSubTab,
} from '../../types/finance';
import { EMPTY_FILTERS } from '../../types/finance';
import { useFinance } from '../../store/FinanceContext';
import {
  applyFilters,
  computeSummary,
  getMonthTransactions,
  getYearTransactions,
  hasActiveFilters,
  type WeekSlice,
} from '../../utils/calc';
import { formatMonthYear, formatNumber, getTodayLocal } from '../../utils/format';
import { DailyView } from './DailyView';
import { CalendarView } from './CalendarView';
import { MonthlyView } from './MonthlyView';
import { TotalView } from './TotalView';
import { NoteView } from './NoteView';
import { SearchOverlay } from './SearchOverlay';
import { FilterSheet } from './FilterSheet';
import { BottomSheet } from '../layout/BottomSheet';

interface TransactionsTabProps {
  year: number;
  monthIndex: number;
  subTab: TransSubTab;
  selectedDate: string;
  onSubTabChange: (sub: TransSubTab) => void;
  onChangeMonth: (delta: number) => void;
  onChangeYear: (delta: number) => void;
  onSelectDate: (date: string) => void;
  onEditTransaction: (tx: Transaction) => void;
  onAddTransactionForDate: (date: string) => void;
  onOpenBudget: () => void;
  onEditNote: (note: NoteItem) => void;
  onExportExcel: () => void;
}

const SUB_TABS: { id: TransSubTab; label: string }[] = [
  { id: 'daily', label: 'Daily' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'total', label: 'Total' },
  { id: 'note', label: 'Note' },
];

export function TransactionsTab({
  year,
  monthIndex,
  subTab,
  selectedDate,
  onSubTabChange,
  onChangeMonth,
  onChangeYear,
  onSelectDate,
  onEditTransaction,
  onAddTransactionForDate,
  onOpenBudget,
  onEditNote,
  onExportExcel,
}: TransactionsTabProps) {
  const { state, updateNote } = useFinance();
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [daySheetDate, setDaySheetDate] = useState<string | null>(null);
  const [weekSheet, setWeekSheet] = useState<WeekSlice | null>(null);

  const isMonthly = subTab === 'monthly';
  const isNote = subTab === 'note';
  const currency = state.settings.currencySymbol;

  const baseTxs = isMonthly
    ? getYearTransactions(state.transactions, year)
    : getMonthTransactions(state.transactions, year, monthIndex);

  const filteredTxs = applyFilters(baseTxs, filters, state.categories, state.accounts);
  const summary = computeSummary(filteredTxs);
  const filtersActive = hasActiveFilters(filters);

  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;
  const monthNotes = state.notes.filter((n) => n.date.startsWith(monthPrefix));

  const daySheetTxs = daySheetDate
    ? filteredTxs.filter((tx) => tx.date === daySheetDate).sort((a, b) => b.createdAt - a.createdAt)
    : [];
  const daySheetSummary = computeSummary(daySheetTxs);

  const handleCalendarDayClick = (date: string) => {
    onSelectDate(date);
    setDaySheetDate(date);
  };

  const handleToggleChecklist = (noteId: string, itemId: string) => {
    const note = state.notes.find((n) => n.id === noteId);
    if (!note?.checklist) return;
    updateNote(noteId, {
      checklist: note.checklist.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it)),
    });
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[var(--surface)]">
      {/* Top Header or Search Bar */}
      {searchOpen ? (
        <SearchOverlay
          open={searchOpen}
          query={filters.query}
          onChange={(q) => setFilters((f) => ({ ...f, query: q }))}
          onClose={() => setSearchOpen(false)}
        />
      ) : (
        <header className="shrink-0 flex items-center justify-between px-3 pt-3 pb-2 bg-[var(--surface)]">
          {/* Date Selector */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => (isMonthly ? onChangeYear(-1) : onChangeMonth(-1))}
              aria-label="Previous"
              className="p-1.5 rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] active:scale-95 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={1.8} />
            </button>
            <span className="text-[18px] font-medium text-[var(--text-primary)] min-w-[84px] text-center tabular-nums">
              {isMonthly ? String(year) : formatMonthYear(year, monthIndex)}
            </span>
            <button
              type="button"
              onClick={() => (isMonthly ? onChangeYear(1) : onChangeMonth(1))}
              aria-label="Next"
              className="p-1.5 rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] active:scale-95 transition-all cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={1.8} />
            </button>
          </div>

          {/* Action Icons: Starred / Search / Filter */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, starredOnly: !f.starredOnly }))}
              aria-label="Toggle starred filter"
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                filters.starredOnly
                  ? 'text-[#F59E0B] bg-[#FEF3C7]/70'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <Star className={`w-[20px] h-[20px] ${filters.starredOnly ? 'fill-[#F59E0B]' : ''}`} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search transactions"
              className="p-2 rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            >
              <Search className="w-[20px] h-[20px]" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              aria-label="Filter transactions"
              className="relative p-2 rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            >
              <ListFilter className="w-[20px] h-[20px]" strokeWidth={1.6} />
              {filtersActive && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--coral)]" />
              )}
            </button>
          </div>
        </header>
      )}

      {/* 5 Sub-tabs */}
      <div className="shrink-0 grid grid-cols-5 border-b border-[var(--border)] bg-[var(--surface)] select-none">
        {SUB_TABS.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSubTabChange(t.id)}
              className={`relative py-2.5 text-[14px] transition-colors cursor-pointer ${
                active ? 'font-semibold text-[var(--text-primary)]' : 'font-normal text-[var(--text-secondary)]'
              }`}
            >
              {t.label}
              {active && (
                <span className="absolute left-0 right-0 bottom-0 h-[2.5px] bg-[var(--coral)] rounded-t-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* 3-Column Summary Strip (shown on Daily, Calendar, Monthly, Total; hidden on Note) */}
      {!isNote && (
        <div className="shrink-0 grid grid-cols-3 py-2.5 px-2 border-b border-[var(--border)] bg-[var(--surface)] text-center tabular-nums">
          <div>
            <div className="text-[12px] text-[var(--text-primary)] font-medium leading-tight">Income</div>
            <div className="text-[14.5px] font-medium text-[var(--blue)] mt-0.5">
              {formatNumber(summary.income)}
            </div>
          </div>
          <div>
            <div className="text-[12px] text-[var(--text-primary)] font-medium leading-tight">Expenses</div>
            <div className="text-[14.5px] font-medium text-[var(--expense)] mt-0.5">
              {formatNumber(summary.expenses)}
            </div>
          </div>
          <div>
            <div className="text-[12px] text-[var(--text-primary)] font-medium leading-tight">Total</div>
            <div className="text-[14.5px] font-medium text-[var(--text-primary)] mt-0.5">
              {formatNumber(summary.total)}
            </div>
          </div>
        </div>
      )}

      {/* Active Filter Pill Banner */}
      {filtersActive && !isNote && (
        <div className="shrink-0 flex items-center justify-between px-4 py-1.5 bg-[var(--coral-soft)] border-b border-[var(--border)] text-[12px]">
          <span className="text-[var(--coral)] font-medium truncate">
            Filtered view · {filteredTxs.length} {filteredTxs.length === 1 ? 'entry' : 'entries'}
          </span>
          <button
            type="button"
            onClick={() => setFilters(EMPTY_FILTERS)}
            className="flex items-center gap-1 text-[var(--coral)] font-semibold hover:underline cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      )}

      {/* Sub-view Body */}
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto app-scroll">
        {subTab === 'daily' && (
          <DailyView
            transactions={filteredTxs}
            categories={state.categories}
            accounts={state.accounts}
            currencySymbol={currency}
            onSelectTransaction={onEditTransaction}
            onAddForDate={onAddTransactionForDate}
          />
        )}
        {subTab === 'calendar' && (
          <CalendarView
            year={year}
            monthIndex={monthIndex}
            transactions={filteredTxs}
            selectedDate={selectedDate}
            onSelectDate={handleCalendarDayClick}
          />
        )}
        {subTab === 'monthly' && (
          <MonthlyView
            year={year}
            transactions={filteredTxs}
            referenceToday={getTodayLocal()}
            currencySymbol={currency}
            onSelectWeek={(week) => setWeekSheet(week)}
          />
        )}
        {subTab === 'total' && (
          <TotalView
            year={year}
            monthIndex={monthIndex}
            allTransactions={state.transactions}
            accounts={state.accounts}
            categories={state.categories}
            budgets={state.budgets}
            currencySymbol={currency}
            onOpenBudget={onOpenBudget}
            onExportExcel={onExportExcel}
          />
        )}
        {subTab === 'note' && (
          <NoteView
            notes={monthNotes}
            onSelectNote={onEditNote}
            onToggleCheck={handleToggleChecklist}
          />
        )}
      </div>

      {/* Filter Bottom Sheet */}
      <FilterSheet
        open={filterOpen}
        filters={filters}
        categories={state.categories}
        accounts={state.accounts}
        onChange={setFilters}
        onClose={() => setFilterOpen(false)}
      />

      {/* Calendar Day Detail Sheet */}
      <BottomSheet
        open={Boolean(daySheetDate)}
        onClose={() => setDaySheetDate(null)}
        title={daySheetDate ?? ''}
        headerRight={
          daySheetDate && (
            <button
              type="button"
              onClick={() => {
                const d = daySheetDate;
                setDaySheetDate(null);
                onAddTransactionForDate(d);
              }}
              className="text-[12.5px] font-semibold text-white bg-[var(--coral)] px-3 py-1 rounded-full cursor-pointer"
            >
              + Add
            </button>
          )
        }
      >
        <div className="p-4 space-y-3">
          <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[var(--bg-subtle)] text-center tabular-nums text-[12px]">
            <div>
              <div className="text-[var(--text-secondary)]">Income</div>
              <div className="text-[var(--blue)] font-semibold mt-0.5">{formatNumber(daySheetSummary.income)}</div>
            </div>
            <div>
              <div className="text-[var(--text-secondary)]">Expenses</div>
              <div className="text-[var(--expense)] font-semibold mt-0.5">{formatNumber(daySheetSummary.expenses)}</div>
            </div>
            <div>
              <div className="text-[var(--text-secondary)]">Total</div>
              <div className="text-[var(--text-primary)] font-semibold mt-0.5">{formatNumber(daySheetSummary.total)}</div>
            </div>
          </div>

          {daySheetTxs.length === 0 ? (
            <p className="text-center text-[13.5px] text-[var(--text-secondary)] py-6">
              No transactions on this date.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] overflow-hidden">
              {daySheetTxs.map((tx) => {
                const cat = state.categories.find((c) => c.id === tx.categoryId);
                const acc = state.accounts.find((a) => a.id === tx.accountId);
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => {
                      setDaySheetDate(null);
                      onEditTransaction(tx);
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-3 text-left hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                        {tx.type === 'transfer'
                          ? 'Transfer'
                          : `${cat?.emoji ? `${cat.emoji} ` : ''}${cat?.name ?? 'Other'}`}
                      </div>
                      <div className="text-[12px] text-[var(--text-secondary)] truncate">
                        {tx.note ? `${tx.note} · ` : ''}
                        {acc?.name ?? ''}
                      </div>
                    </div>
                    <span
                      className={`text-[14px] font-semibold tabular-nums shrink-0 ${
                        tx.type === 'income'
                          ? 'text-[var(--blue)]'
                          : tx.type === 'expense'
                            ? 'text-[var(--expense)]'
                            : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {currency} {formatNumber(tx.amount)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </BottomSheet>

      {/* Monthly Week Detail Sheet */}
      <BottomSheet
        open={Boolean(weekSheet)}
        onClose={() => setWeekSheet(null)}
        title={weekSheet ? `Week ${weekSheet.label}` : ''}
      >
        {weekSheet && (
          <div className="p-4 space-y-3">
            <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[var(--bg-subtle)] text-center tabular-nums text-[12px]">
              <div>
                <div className="text-[var(--text-secondary)]">Income</div>
                <div className="text-[var(--blue)] font-semibold mt-0.5">{formatNumber(weekSheet.income)}</div>
              </div>
              <div>
                <div className="text-[var(--text-secondary)]">Expenses</div>
                <div className="text-[var(--expense)] font-semibold mt-0.5">{formatNumber(weekSheet.expenses)}</div>
              </div>
              <div>
                <div className="text-[var(--text-secondary)]">Total</div>
                <div className="text-[var(--text-primary)] font-semibold mt-0.5">{formatNumber(weekSheet.total)}</div>
              </div>
            </div>
            {weekSheet.transactions.length === 0 ? (
              <p className="text-center text-[13.5px] text-[var(--text-secondary)] py-6">No entries in this week.</p>
            ) : (
              <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] overflow-hidden">
                {weekSheet.transactions.map((tx) => {
                  const cat = state.categories.find((c) => c.id === tx.categoryId);
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => {
                        setWeekSheet(null);
                        onEditTransaction(tx);
                      }}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 text-left hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-[var(--text-primary)] truncate">
                          {tx.type === 'transfer'
                            ? 'Transfer'
                            : `${cat?.emoji ? `${cat.emoji} ` : ''}${cat?.name ?? 'Other'}`}
                        </div>
                        <div className="text-[11.5px] text-[var(--text-secondary)] tabular-nums">{tx.date}</div>
                      </div>
                      <span
                        className={`text-[13.5px] font-semibold tabular-nums ${
                          tx.type === 'income' ? 'text-[var(--blue)]' : 'text-[var(--expense)]'
                        }`}
                      >
                        {currency} {formatNumber(tx.amount)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
