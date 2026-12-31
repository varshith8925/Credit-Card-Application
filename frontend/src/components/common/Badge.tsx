import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'info' | 'danger';

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-[#F0F2F5] text-[#475569] border-[#E4E7EC]',
  success: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  warning: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  info: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  danger: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
};

const dotClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-[#64748B]',
  success: 'bg-[#047857]',
  warning: 'bg-[#B45309]',
  info: 'bg-[#1D4ED8]',
  danger: 'bg-[#B91C1C]',
};

export function Badge({ variant = 'neutral', children, className, dot = false }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium tracking-tight',
        variantClasses[variant],
        className,
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotClasses[variant])} aria-hidden="true" />}
      {children}
    </span>
  );
}
