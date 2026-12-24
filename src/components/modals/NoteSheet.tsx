import { useEffect, useState } from 'react';
import { Pin, Plus, Trash2, X } from 'lucide-react';
import type { ChecklistItem, NoteItem } from '../../types/finance';
import { useFinance } from '../../store/FinanceContext';
import { uid } from '../../utils/format';
import { BottomSheet } from '../layout/BottomSheet';

interface NoteSheetProps {
  open: boolean;
  editingNote: NoteItem | null;
  defaultDate: string;
  onClose: () => void;
  onSaved: (msg: string) => void;
}

export function NoteSheet({ open, editingNote, defaultDate, onClose, onSaved }: NoteSheetProps) {
  const { addNote, updateNote, deleteNote } = useFinance();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [pinned, setPinned] = useState(false);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [newItemText, setNewItemText] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingNote) {
      setTitle(editingNote.title);
      setContent(editingNote.content);
      setDate(editingNote.date);
      setPinned(Boolean(editingNote.pinned));
      setChecklist(editingNote.checklist ?? []);
    } else {
      setTitle('');
      setContent('');
      setDate(defaultDate);
      setPinned(false);
      setChecklist([]);
    }
    setNewItemText('');
  }, [open, editingNote, defaultDate]);

  const handleAddItem = () => {
    const t = newItemText.trim();
    if (!t) return;
    setChecklist((prev) => [...prev, { id: uid('chk'), text: t, done: false }]);
    setNewItemText('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim() && checklist.length === 0) {
      onClose();
      return;
    }
    const payload = {
      title: title.trim() || 'Untitled note',
      content: content.trim(),
      checklist,
      date,
      pinned,
    };
    if (editingNote) {
      updateNote(editingNote.id, payload);
      onSaved('Note updated');
    } else {
      addNote(payload);
      onSaved('Note added');
    }
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={editingNote ? 'Edit Note' : 'New Note'}
      headerRight={
        <button
          type="button"
          onClick={() => setPinned((p) => !p)}
          aria-label="Pin note"
          className={`p-1.5 rounded-full cursor-pointer ${
            pinned ? 'text-[var(--coral)] bg-[var(--coral-soft)]' : 'text-[var(--text-secondary)]'
          }`}
        >
          <Pin className={`w-4 h-4 ${pinned ? 'fill-[var(--coral)]' : ''}`} />
        </button>
      }
    >
      <form onSubmit={handleSave} className="p-4 space-y-4">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[15px] font-medium text-[var(--text-primary)] outline-none focus:border-[var(--coral)]"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-2.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[12.5px] text-[var(--text-primary)] outline-none"
          />
        </div>

        <textarea
          rows={4}
          placeholder="Write a quick reminder, bill note, or spending plan..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[14px] text-[var(--text-primary)] outline-none focus:border-[var(--coral)] resize-none"
        />

        {/* Checklist Items */}
        <div className="space-y-2">
          <label className="block text-[11.5px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            Checklist
          </label>
          {checklist.map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={item.done}
                onChange={() =>
                  setChecklist((prev) =>
                    prev.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c))
                  )
                }
                className="w-4 h-4 accent-[var(--coral)]"
              />
              <span className={`flex-1 text-[13.5px] ${item.done ? 'line-through text-[var(--text-muted)]' : ''}`}>
                {item.text}
              </span>
              <button
                type="button"
                onClick={() => setChecklist((prev) => prev.filter((c) => c.id !== item.id))}
                className="text-[var(--text-muted)] hover:text-[var(--expense)] p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add checklist item..."
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddItem();
                }
              }}
              className="flex-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-[13.5px] outline-none"
            />
            <button
              type="button"
              onClick={handleAddItem}
              className="px-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-primary)] cursor-pointer"
              aria-label="Add checklist item"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-2 pt-1">
          {editingNote && (
            <button
              type="button"
              onClick={() => {
                deleteNote(editingNote.id);
                onSaved('Note deleted');
                onClose();
              }}
              aria-label="Delete note"
              className="w-12 h-12 rounded-xl border border-[var(--expense)]/40 text-[var(--expense)] flex items-center justify-center hover:bg-[var(--coral-soft)] cursor-pointer"
            >
              <Trash2 className="w-4.5 h-4.5" />
            </button>
          )}
          <button
            type="submit"
            className="flex-1 h-12 rounded-xl bg-[var(--coral)] text-white text-[15px] font-semibold hover:opacity-95 cursor-pointer"
          >
            {editingNote ? 'Save Note' : 'Add Note'}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
