import { useEffect } from 'react';
import { CheckCircle2, Info } from 'lucide-react';

interface ToastProps {
  message: string | null;
  variant?: 'success' | 'info';
  onDone: () => void;
}

export function Toast({ message, variant = 'success', onDone }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 2400);
    return () => clearTimeout(t);
  }, [message, onDone]);

  if (!message) return null;

  return (
    <div className="fixed left-1/2 bottom-[84px] z-[60] animate-toast pointer-events-none">
      <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1E2022] text-white text-[13px] font-medium shadow-lg whitespace-nowrap">
        {variant === 'success' ? (
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
        ) : (
          <Info className="w-4 h-4 text-[#60A5FA] shrink-0" />
        )}
        <span>{message}</span>
      </div>
    </div>
  );
}
