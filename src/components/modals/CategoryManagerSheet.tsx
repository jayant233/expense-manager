import { useEffect, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { Category, TransactionType } from '../../types/finance';
import { useFinance } from '../../store/FinanceContext';
import { CATEGORY_COLOR_SWATCHES, EMOJI_PRESETS } from '../../data/seedData';
import { BottomSheet } from '../layout/BottomSheet';

interface CategoryManagerSheetProps {
  open: boolean;
  initialTab?: TransactionType;
  onClose: () => void;
  onSaved: (msg: string) => void;
}

export function CategoryManagerSheet({
  open,
  initialTab = 'expense',
  onClose,
  onSaved,
}: CategoryManagerSheetProps) {
  const { state, addCategory, updateCategory, deleteCategory } = useFinance();
  const [tab, setTab] = useState<TransactionType>(initialTab);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🍜');
  const [color, setColor] = useState(CATEGORY_COLOR_SWATCHES[0]);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setEditingId(null);
    setName('');
    setEmoji(initialTab === 'income' ? '💵' : initialTab === 'transfer' ? '🔁' : '🍜');
    setColor(initialTab === 'transfer' ? '#2F80ED' : CATEGORY_COLOR_SWATCHES[0]);
  }, [open, initialTab]);

  const list = state.categories.filter((c) => c.type === tab);

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setEmoji(cat.emoji);
    setColor(cat.color);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setEmoji(tab === 'income' ? '💵' : tab === 'transfer' ? '🔁' : '🍜');
    setColor(tab === 'transfer' ? '#2F80ED' : CATEGORY_COLOR_SWATCHES[0]);
  };

  const switchTab = (next: TransactionType) => {
    setTab(next);
    setEditingId(null);
    setName('');
    setEmoji(next === 'income' ? '💵' : next === 'transfer' ? '🔁' : '🍜');
    setColor(next === 'transfer' ? '#2F80ED' : CATEGORY_COLOR_SWATCHES[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    if (editingId) {
      updateCategory(editingId, { name: trimmed, emoji: emoji.trim(), color });
      onSaved(`Updated "${trimmed}"`);
      cancelEdit();
    } else {
      addCategory({ name: trimmed, emoji: emoji.trim(), type: tab, color });
      setName('');
      onSaved(`Added "${trimmed}" category`);
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Manage Categories"
      maxHeightClass="max-h-[90dvh]"
      zIndexClass="z-[60]"
    >
      <div className="p-4 space-y-4">
        {/* 3 Segmented Tabs: Expense | Income | Transfer */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[var(--bg-subtle)]">
          {(['expense', 'income', 'transfer'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => switchTab(t)}
              className={`py-2 rounded-lg text-[13px] font-semibold capitalize transition-all cursor-pointer ${
                tab === t
                  ? 'bg-[var(--surface)] text-[var(--coral)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Add / Edit Category Form */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 rounded-xl border border-[var(--border)] space-y-3 bg-[var(--bg-subtle)]/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-[var(--text-secondary)]">
              {editingId ? 'Edit / Rename Category' : `Add New ${tab} Category`}
            </span>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="flex items-center gap-1 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              aria-label="Category emoji"
              placeholder="😀"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              className="w-11 h-10 rounded-xl text-center text-lg border border-[var(--border)] shrink-0 outline-none text-white"
              style={{ backgroundColor: color }}
            />
            <input
              type="text"
              placeholder={`Category name (${tab})...`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 min-w-0 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[14px] text-[var(--text-primary)] outline-none focus:border-[var(--coral)]"
            />
            <button
              type="submit"
              className="px-3.5 rounded-xl bg-[var(--coral)] text-white flex items-center justify-center gap-1 text-[13px] font-semibold cursor-pointer shrink-0"
              aria-label={editingId ? 'Save category changes' : 'Add category'}
            >
              {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4.5 h-4.5" />}
              {editingId && <span>Save</span>}
            </button>
          </div>

          {/* Emoji Preset Picker */}
          <div className="flex flex-wrap gap-1.5">
            {EMOJI_PRESETS.slice(0, 18).map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEmoji(em)}
                className={`w-8 h-8 rounded-lg text-[15px] flex items-center justify-center cursor-pointer ${
                  emoji === em ? 'bg-[var(--coral-soft)] ring-1 ring-[var(--coral)]' : 'bg-[var(--surface)]'
                }`}
              >
                {em}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setEmoji('')}
              className={`px-2 h-8 rounded-lg text-[11px] font-medium flex items-center justify-center cursor-pointer ${
                emoji === ''
                  ? 'bg-[var(--coral-soft)] ring-1 ring-[var(--coral)] text-[var(--coral)]'
                  : 'bg-[var(--surface)] text-[var(--text-secondary)]'
              }`}
            >
              None
            </button>
          </div>

          {/* Color Picker */}
          <div className="flex flex-wrap gap-2">
            {CATEGORY_COLOR_SWATCHES.map((sw) => (
              <button
                key={sw}
                type="button"
                onClick={() => setColor(sw)}
                className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                  color === sw ? 'scale-125 ring-2 ring-offset-1 ring-[var(--text-primary)]' : ''
                }`}
                style={{ backgroundColor: sw }}
                aria-label={`Select color ${sw}`}
              />
            ))}
          </div>
        </form>

        {/* Existing List */}
        <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] overflow-hidden">
          {list.map((cat) => {
            const isEditing = editingId === cat.id;
            return (
              <div
                key={cat.id}
                className={`flex items-center justify-between px-3.5 py-2.5 transition-colors ${
                  isEditing ? 'bg-[var(--coral-soft)]' : 'bg-[var(--surface)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  {cat.emoji && <span className="text-[16px] leading-none shrink-0">{cat.emoji}</span>}
                  <span className="text-[14px] text-[var(--text-primary)] truncate">{cat.name}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    aria-label={`Edit ${cat.name}`}
                    className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--blue)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  {list.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === cat.id) cancelEdit();
                        deleteCategory(cat.id);
                        onSaved(`Removed "${cat.name}"`);
                      }}
                      aria-label={`Delete ${cat.name}`}
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--expense)] hover:bg-[var(--coral-soft)] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </BottomSheet>
  );
}
