import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  headerRight?: ReactNode;
  maxHeightClass?: string;
  zIndexClass?: string;
  children: ReactNode;
}

export function BottomSheet({
  open,
  onClose,
  title,
  headerRight,
  maxHeightClass = 'max-h-[90dvh]',
  zIndexClass = 'z-50',
  children,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex items-end sm:items-end justify-center bg-[var(--sheet-backdrop)] backdrop-blur-[1.5px] animate-fade-in`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`w-full sm:max-w-[430px] ${maxHeightClass} bg-[var(--surface)] rounded-t-2xl shadow-2xl flex flex-col overflow-hidden animate-sheet-up`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <div className="shrink-0 flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-[var(--border)]" />
        </div>

        {/* Header */}
        {(title || headerRight) && (
          <div className="shrink-0 flex items-center justify-between px-4 pb-2.5 pt-0.5 border-b border-[var(--border)]">
            <div className="flex items-center gap-2 min-w-0">
              {title && <h2 className="text-[16px] font-semibold text-[var(--text-primary)] truncate">{title}</h2>}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {headerRight}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto app-scroll pb-[max(1rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>
  );
}
