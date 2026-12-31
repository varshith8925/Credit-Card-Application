import { Loader2 } from 'lucide-react';
import { Skeleton } from './Skeleton';

export interface LoadingStateProps {
  title?: string;
  rows?: number;
  variant?: 'spinner' | 'skeleton';
}

export function LoadingState({
  title = 'Loading data...',
  rows = 3,
  variant = 'spinner',
}: LoadingStateProps) {
  if (variant === 'skeleton') {
    return (
      <div className="space-y-3 rounded-xl border border-[#E4E7EC] bg-white p-6" aria-busy="true">
        <Skeleton className="h-5 w-44" />
        {Array.from({ length: rows }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-[#E4E7EC] bg-white px-6 py-14 text-center"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-6 w-6 animate-spin text-[#1D4ED8]" aria-hidden="true" />
      <p className="mt-3 text-sm font-medium text-[#475569]">{title}</p>
    </div>
  );
}
