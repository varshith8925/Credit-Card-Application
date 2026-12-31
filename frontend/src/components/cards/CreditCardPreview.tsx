import { useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, RotateCw, ShieldCheck, Wifi } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { CardType } from '@/types/enums';
import { cn } from '@/utils/cn';
import { formatUsd } from '@/utils/formatters';
import { formatCardNumberGroups } from '@/utils/validators';

export interface CreditCardPreviewProps {
  cardType: CardType;
  cardNumberMasked: string;
  /**
   * Optional full simulated card number, permitted ONLY in the immediate
   * post-application issuance confirmation flow.
   */
  fullCardNumber?: string;
  cardholderName: string;
  creditLimit?: number;
  isPinChanged?: boolean;
  isNewlyIssued?: boolean;
  flipped?: boolean;
  onFlipChange?: (flipped: boolean) => void;
  showStatusPill?: boolean;
  className?: string;
}

interface TierVisualConfig {
  label: string;
  surface: string;
  backSurface: string;
  border: string;
  text: string;
  subtext: string;
  chipBorder: string;
  chipFill: string;
  accentLine: string;
}

const TIER_STYLES: Record<CardType, TierVisualConfig> = {
  PLATINUM: {
    label: 'PLATINUM',
    surface: 'bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0B1120]',
    backSurface: 'bg-gradient-to-br from-[#1E293B] to-[#0F172A]',
    border: 'border-[#334155]',
    text: 'text-white',
    subtext: 'text-[#CBD5E1]',
    chipBorder: 'border-[#94A3B8]/60',
    chipFill: 'bg-gradient-to-br from-[#E2E8F0] to-[#94A3B8]',
    accentLine: 'bg-[#60A5FA]/30',
  },
  GOLD: {
    label: 'GOLD',
    surface: 'bg-gradient-to-br from-[#451A03] via-[#78350F] to-[#291002]',
    backSurface: 'bg-gradient-to-br from-[#78350F] to-[#451A03]',
    border: 'border-[#B45309]/60',
    text: 'text-[#FFFBEB]',
    subtext: 'text-[#FDE68A]',
    chipBorder: 'border-[#FDE68A]/60',
    chipFill: 'bg-gradient-to-br from-[#FEF3C7] to-[#D97706]',
    accentLine: 'bg-[#FBBF24]/30',
  },
  VISA: {
    label: 'VISA',
    surface: 'bg-gradient-to-br from-[#172554] via-[#1E3A8A] to-[#0F172A]',
    backSurface: 'bg-gradient-to-br from-[#1E3A8A] to-[#172554]',
    border: 'border-[#3B82F6]/40',
    text: 'text-white',
    subtext: 'text-[#BFDBFE]',
    chipBorder: 'border-[#93C5FD]/60',
    chipFill: 'bg-gradient-to-br from-[#E2E8F0] to-[#94A3B8]',
    accentLine: 'bg-[#93C5FD]/30',
  },
};

export function CreditCardPreview({
  cardType,
  cardNumberMasked,
  fullCardNumber,
  cardholderName,
  creditLimit,
  isPinChanged,
  isNewlyIssued = false,
  flipped: controlledFlipped,
  onFlipChange,
  showStatusPill = true,
  className,
}: CreditCardPreviewProps) {
  const [internalFlipped, setInternalFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const prefersReducedMotion = useReducedMotion();

  const isFlipped = controlledFlipped !== undefined ? controlledFlipped : internalFlipped;
  const tier = TIER_STYLES[cardType];
  const displayedNumber = fullCardNumber
    ? formatCardNumberGroups(fullCardNumber)
    : cardNumberMasked;

  const toggleFlip = () => {
    const next = !isFlipped;
    if (controlledFlipped === undefined) {
      setInternalFlipped(next);
    }
    onFlipChange?.(next);
  };

  const handleMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion) return;
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 8).toFixed(2)),
      rotateY: Number((x * 10).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const entranceInitial = prefersReducedMotion
    ? false
    : isNewlyIssued
      ? { opacity: 0, y: 20, scale: 0.94 }
      : { opacity: 0, y: 10 };

  const entranceAnimate = prefersReducedMotion
    ? undefined
    : { opacity: 1, y: 0, scale: 1 };

  return (
    <motion.div
      initial={entranceInitial}
      animate={entranceAnimate}
      transition={{ duration: isNewlyIssued ? 0.5 : 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={cn('w-full max-w-[380px] select-none', className)}
    >
      <div className="perspective-1000">
        <button
          type="button"
          onClick={toggleFlip}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          aria-pressed={isFlipped}
          aria-label={isFlipped ? 'Show card front' : 'Show card back'}
          style={{
            transform: prefersReducedMotion
              ? undefined
              : `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          }}
          className={cn(
            'group relative block w-full aspect-[1.586/1] text-left cursor-pointer rounded-2xl',
            'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]',
            'transition-transform duration-200 ease-out',
          )}
        >
          <div
            className={cn(
              'relative h-full w-full preserve-3d',
              prefersReducedMotion ? 'transition-none' : 'transition-transform duration-500 ease-out',
              isFlipped && 'rotate-y-180',
            )}
          >
            {/* Front Face */}
            <div
              className={cn(
                'absolute inset-0 flex flex-col justify-between rounded-2xl border p-5 sm:p-6 shadow-lg backface-hidden',
                tier.surface,
                tier.border,
                tier.text,
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 opacity-90" aria-hidden="true" />
                  <span className="font-display text-sm font-semibold tracking-wide">
                    Aurelia Bank
                  </span>
                </div>
                <span className="rounded border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-widest">
                  {tier.label}
                </span>
              </div>

              <div className="flex items-center justify-between">
                {/* Simulated EMV Chip */}
                <div
                  aria-hidden="true"
                  className={cn(
                    'h-8 w-11 rounded-md border p-1 flex flex-col justify-between',
                    tier.chipBorder,
                    tier.chipFill,
                  )}
                >
                  <div className="h-px w-full bg-[#0F172A]/25" />
                  <div className="h-px w-full bg-[#0F172A]/25" />
                  <div className="h-px w-full bg-[#0F172A]/25" />
                </div>
                <Wifi className="h-5 w-5 rotate-90 opacity-75" aria-hidden="true" />
              </div>

              <div className="space-y-3">
                <p
                  data-testid="card-number-display"
                  className="font-mono text-base sm:text-lg font-medium tracking-[0.16em] tabular-nums"
                >
                  {displayedNumber}
                </p>

                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className={cn('text-[10px] uppercase tracking-wider opacity-75', tier.subtext)}>
                      Cardholder
                    </p>
                    <p className="truncate text-xs sm:text-sm font-semibold uppercase tracking-wide">
                      {cardholderName}
                    </p>
                  </div>
                  {creditLimit !== undefined && (
                    <div className="text-right shrink-0">
                      <p className={cn('text-[10px] uppercase tracking-wider opacity-75', tier.subtext)}>
                        Credit Limit
                      </p>
                      <p className="font-mono text-xs sm:text-sm font-semibold tabular-nums">
                        {formatUsd(creditLimit)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Back Face */}
            <div
              className={cn(
                'absolute inset-0 flex flex-col justify-between rounded-2xl border py-5 shadow-lg backface-hidden rotate-y-180',
                tier.backSurface,
                tier.border,
                tier.text,
              )}
            >
              {/* Magnetic stripe */}
              <div className="h-10 w-full bg-[#090D16]" aria-hidden="true" />

              <div className="px-5 sm:px-6 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex-1 rounded bg-[#F8FAFC]/90 px-3 py-2 text-right font-mono text-xs text-[#334155]">
                    AUTHORIZED SIGNATURE
                  </div>
                  <div className="rounded bg-white/15 px-2.5 py-2 font-mono text-xs tracking-widest">
                    ***
                  </div>
                </div>
                <p className={cn('text-[11px] leading-relaxed', tier.subtext)}>
                  Simulated {tier.label} demonstration card issued by Aurelia Bank. Not valid for
                  real payment-network transactions.
                </p>
              </div>

              <div className="flex items-center justify-between px-5 sm:px-6 text-[11px] opacity-80">
                <span>Aurelia Bank Digital</span>
                <span className="font-mono">{cardNumberMasked}</span>
              </div>
            </div>
          </div>
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          Click or press Enter to flip card
        </span>
        {showStatusPill && isPinChanged !== undefined && (
          <motion.span
            key={isPinChanged ? 'configured' : 'required'}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95 }}
            animate={prefersReducedMotion ? undefined : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium',
              isPinChanged
                ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
                : 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
            )}
          >
            {isPinChanged ? (
              <>
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                PIN Configured
              </>
            ) : (
              <>
                <Clock className="h-3 w-3" aria-hidden="true" />
                PIN Setup Required
              </>
            )}
          </motion.span>
        )}
      </div>
    </motion.div>
  );
}
