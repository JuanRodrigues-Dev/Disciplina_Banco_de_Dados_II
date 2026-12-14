'use client';

import { CheckCircle, WarningCircle, X } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-sm',
        isSuccess
          ? 'bg-brand-soft border-brand/25 text-brand-strong'
          : 'bg-danger-soft border-danger/30 text-danger'
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {isSuccess ? (
          <CheckCircle size={18} weight="fill" className="shrink-0" aria-hidden="true" />
        ) : (
          <WarningCircle size={18} weight="fill" className="shrink-0" aria-hidden="true" />
        )}
        <span className="truncate">{toast.text}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Fechar notificação"
        className="p-1 rounded-lg hover:bg-black/5 active:scale-[0.98] transition-colors shrink-0"
      >
        <X size={16} weight="bold" />
      </button>
    </div>
  );
}
