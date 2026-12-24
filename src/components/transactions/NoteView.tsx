import { CheckSquare, Pin, Square } from 'lucide-react';
import type { NoteItem } from '../../types/finance';

interface NoteViewProps {
  notes: NoteItem[];
  onSelectNote: (note: NoteItem) => void;
  onToggleCheck: (noteId: string, itemId: string) => void;
}

export function NoteView({ notes, onSelectNote, onToggleCheck }: NoteViewProps) {
  if (notes.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20 text-center bg-[var(--surface)]">
        {/* Clean sitting cat + chat bubble empty illustration matching reference Image 5 */}
        <svg
          width="88"
          height="68"
          viewBox="0 0 88 68"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-[var(--border)] mb-2"
          aria-hidden="true"
        >
          <path
            d="M14 55 C8 55 5 51 5 45 C5 38 7 34 8 28 C9 23 13 22 14 27 C15 32 13 36 13 42 C13 46 16 49 20 49"
            stroke="#C7CBD1"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21 55 V32 C21 27 24 23 28 21 L29 12 L36 17 H44 L51 12 L52 21 C56 23 58 27 58 32 V55 M31 55 V40 M48 55 V40 M35 47 H44"
            stroke="#C7CBD1"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M66 15 C74 15 80 19 80 25 C80 30 76 34 70 35 L64 40 V35 C58 34 54 30 54 25 C54 19 59 15 66 15 Z"
            fill="#C7CBD1"
          />
          <circle cx="62" cy="25" r="1.8" fill="#FFFFFF" />
          <circle cx="67" cy="25" r="1.8" fill="#FFFFFF" />
          <circle cx="72" cy="25" r="1.8" fill="#FFFFFF" />
        </svg>
        <p className="text-[14px] text-[#C2C6CC] font-normal">No data available.</p>
      </div>
    );
  }

  const sorted = [...notes].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.updatedAt - a.updatedAt
  );

  return (
    <div className="p-4 pb-24 space-y-3 bg-[var(--surface)] min-h-full">
      {sorted.map((note) => (
        <div
          key={note.id}
          onClick={() => onSelectNote(note)}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-[0_1px_4px_rgba(0,0,0,0.03)] active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)] leading-snug">
              {note.title || 'Untitled note'}
            </h3>
            <div className="flex items-center gap-1.5 shrink-0">
              {note.pinned && <Pin className="w-3.5 h-3.5 text-[var(--coral)] fill-[var(--coral)]" />}
              <span className="text-[11px] text-[var(--text-secondary)] tabular-nums">{note.date}</span>
            </div>
          </div>

          {note.content && (
            <p className="text-[13.5px] text-[var(--text-secondary)] mt-1.5 whitespace-pre-wrap line-clamp-3">
              {note.content}
            </p>
          )}

          {note.checklist && note.checklist.length > 0 && (
            <div className="mt-2.5 space-y-1.5">
              {note.checklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCheck(note.id, item.id);
                  }}
                  className="flex items-center gap-2 text-left text-[13px] w-full cursor-pointer"
                >
                  {item.done ? (
                    <CheckSquare className="w-4 h-4 text-[var(--coral)] shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  )}
                  <span className={item.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}>
                    {item.text}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
