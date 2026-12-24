import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useFinance } from '../../store/FinanceContext';
import { CATEGORY_COLOR_SWATCHES, EMOJI_PRESETS } from '../../data/seedData';
import { BottomSheet } from '../layout/BottomSheet';

interface CategoryManagerSheetProps {
  open: boolean;
  onClose: () => void;
  onSaved: (msg: string) => void;
}

export function CategoryManagerSheet({ open, onClose, onSaved }: CategoryManagerSheetProps) {
  const { state, addCategory, deleteCategory } = useFinance();
  const [tab, setTab] = useState<'expense' | 'income'>('expense');
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🍜');
  const [color, setColor] = useState(CATEGORY_COLOR_SWATCHES[0]);

  const list = state.categories.filter((c) => c.type === tab);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    addCategory({ name: trimmed, emoji, type: tab, color });
    setName('');
    onSaved(`Added "${trimmed}" category`);
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Manage Categories" maxHeightClass="max-h-[90dvh]">
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg-subtle)]">
          {(['expense', 'income'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`py-2 rounded-lg text-[13.5px] font-semibold capitalize cursor-pointer ${
                tab === t
                  ? 'bg-[var(--surface)] text-[var(--coral)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Add Form */}
        <form onSubmit={handleAdd} className="p-3.5 rounded-xl border border-[var(--border)] space-y-3 bg-[var(--bg-subtle)]/50">
          <div className="flex gap-2">
            <span
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
              style={{ backgroundColor: color }}
            >
              {emoji || '•'}
            </span>
            <input
              type="text"
              placeholder={`New ${tab} category...`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 min-w-0 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[14px] outline-none"
            />
            <button
              type="submit"
              className="px-3.5 rounded-xl bg-[var(--coral)] text-white flex items-center justify-center cursor-pointer"
              aria-label="Add category"
            >
              <Plus className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Emoji Picker */}
          <div className="flex flex-wrap gap-1.5">
            {EMOJI_PRESETS.slice(0, 15).map((em) => (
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
          {list.map((cat) => (
            <div key={cat.id} className="flex items-center justify-between px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                {cat.emoji && <span className="text-[16px] leading-none">{cat.emoji}</span>}
                <span className="text-[14px] text-[var(--text-primary)]">{cat.name}</span>
              </div>
              {list.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    deleteCategory(cat.id);
                    onSaved(`Removed "${cat.name}"`);
                  }}
                  aria-label={`Delete ${cat.name}`}
                  className="p-1.5 text-[var(--text-muted)] hover:text-[var(--expense)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </BottomSheet>
  );
}
