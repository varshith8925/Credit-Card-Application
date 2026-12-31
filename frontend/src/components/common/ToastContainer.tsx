import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import type { ToastVariant } from '@/context/toastContextValue';
import { cn } from '@/utils/cn';

const variantStyles: Record<ToastVariant, string> = {
  info: 'border-[#BFDBFE] bg-white text-[#0F172A]',
  success: 'border-[#A7F3D0] bg-white text-[#0F172A]',
  warning: 'border-[#FDE68A] bg-white text-[#0F172A]',
  error: 'border-[#FECACA] bg-white text-[#0F172A]',
};

const iconMap: Record<ToastVariant, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
};

const iconColorMap: Record<ToastVariant, string> = {
  info: 'text-[#1D4ED8]',
  success: 'text-[#047857]',
  warning: 'text-[#B45309]',
  error: 'text-[#B91C1C]',
};

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const Icon = iconMap[toast.variant];
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'flex items-start gap-3 rounded-xl border p-4 shadow-lg',
              variantStyles[toast.variant],
            )}
          >
            <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', iconColorMap[toast.variant])} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#0F172A]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#64748B]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-[#64748B] hover:bg-[#F0F2F5] hover:text-[#0F172A]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
