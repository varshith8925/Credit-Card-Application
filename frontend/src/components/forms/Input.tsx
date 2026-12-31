import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        aria-invalid={hasError || undefined}
        className={cn(
          'block w-full h-10 rounded-lg border bg-white px-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8]',
          'transition-colors duration-150',
          'focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]',
          'disabled:cursor-not-allowed disabled:bg-[#F0F2F5] disabled:text-[#64748B]',
          hasError
            ? 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/15'
            : 'border-[#CBD5E1] hover:border-[#94A3B8]',
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = 'Input';
