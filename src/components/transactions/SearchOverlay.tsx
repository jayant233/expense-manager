import { useEffect, useRef } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';

interface SearchOverlayProps {
  open: boolean;
  query: string;
  onChange: (q: string) => void;
  onClose: () => void;
}

export function SearchOverlay({ open, query, onChange, onClose }: SearchOverlayProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-[var(--surface)] border-b border-[var(--border)] animate-fade-in">
      <button
        type="button"
        onClick={onClose}
        aria-label="Back"
        className="p-1.5 rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-full bg-[var(--bg-subtle)]">
        <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search category, account, note, amount..."
          className="flex-1 bg-transparent text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none min-w-0"
        />
        {query && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
