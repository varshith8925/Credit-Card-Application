import { useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  RotateCw,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { CardType } from '@/types/enums';
import { cn } from '@/utils/cn';
import { formatDate, formatUsd } from '@/utils/formatters';
import { formatCardNumberGroups } from '@/utils/validators';

export interface CreditCardPreviewProps {
  cardId?: number;
  cardType: CardType;
  cardNumberMasked: string;
  /**
   * Optional full simulated card number, permitted ONLY in the immediate
   * post-application issuance confirmation flow.
   */
  fullCardNumber?: string;
  cardholderName: string;
  creditLimit?: number;
  currency?: string;
  issuedAt?: string;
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
  orbPrimary: string;
  orbSecondary: string;
  chipBorder: string;
  chipFill: string;
  badgeStyle: string;
}

const TIER_STYLES: Record<CardType, TierVisualConfig> = {
  PLATINUM: {
    label: 'PLATINUM',
    surface: 'bg-gradient-to-br from-[#0F172A] via-[#312E81] to-[#1E1B4B]',
    backSurface: 'bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#0F172A]',
    border: 'border-[#818CF8]/45',
    text: 'text-white',
    subtext: 'text-[#C7D2FE]',
    orbPrimary: 'bg-[#6366F1]/35',
    orbSecondary: 'bg-[#06B6D4]/25',
    chipBorder: 'border-[#E2E8F0]/70',
    chipFill: 'bg-gradient-to-br from-[#F8FAFC] via-[#CBD5E1] to-[#94A3B8]',
    badgeStyle: 'border-[#A5B4FC]/40 bg-[#6366F1]/25 text-[#E0E7FF]',
  },
  GOLD: {
    label: 'GOLD',
    surface: 'bg-gradient-to-br from-[#451A03] via-[#B45309] to-[#78350F]',
    backSurface: 'bg-gradient-to-br from-[#78350F] via-[#92400E] to-[#451A03]',
    border: 'border-[#FBBF24]/50',
    text: 'text-[#FFFBEB]',
    subtext: 'text-[#FDE68A]',
    orbPrimary: 'bg-[#F59E0B]/35',
    orbSecondary: 'bg-[#FDE047]/20',
    chipBorder: 'border-[#FDE68A]/80',
    chipFill: 'bg-gradient-to-br from-[#FEF3C7] via-[#FBBF24] to-[#D97706]',
    badgeStyle: 'border-[#FDE68A]/50 bg-[#F59E0B]/25 text-[#FEF3C7]',
  },
  VISA: {
    label: 'VISA',
    surface: 'bg-gradient-to-br from-[#1E3A8A] via-[#0284C7] to-[#0F766E]',
    backSurface: 'bg-gradient-to-br from-[#0F766E] via-[#0369A1] to-[#1E3A8A]',
    border: 'border-[#38BDF8]/45',
    text: 'text-white',
    subtext: 'text-[#BAE6FD]',
    orbPrimary: 'bg-[#38BDF8]/30',
    orbSecondary: 'bg-[#34D399]/25',
    chipBorder: 'border-[#E0F2FE]/70',
    chipFill: 'bg-gradient-to-br from-[#F8FAFC] via-[#BAE6FD] to-[#7DD3FC]',
    badgeStyle: 'border-[#7DD3FC]/45 bg-[#0EA5E9]/25 text-[#E0F2FE]',
  },
};

export function CreditCardPreview({
  cardId,
  cardType,
  cardNumberMasked,
  fullCardNumber,
  cardholderName,
  creditLimit,
  currency = 'USD',
  issuedAt,
  isPinChanged,
  isNewlyIssued = false,
  flipped: controlledFlipped,
  onFlipChange,
  showStatusPill = true,
  className,
}: CreditCardPreviewProps) {
  const [internalFlipped, setInternalFlipped] = useState(false);
  const [isFullyHidden, setIsFullyHidden] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const prefersReducedMotion = useReducedMotion();

  const isFlipped = controlledFlipped !== undefined ? controlledFlipped : internalFlipped;
  const tier = TIER_STYLES[cardType];

  const displayedNumber = isFullyHidden
    ? '•••• •••• •••• ••••'
    : fullCardNumber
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
    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: Number((-(relY - 0.5) * 14).toFixed(2)),
      rotateY: Number(((relX - 0.5) * 16).toFixed(2)),
    });
    setGlare({
      x: Math.round(relX * 100),
      y: Math.round(relY * 100),
      opacity: 0.24,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  const entranceInitial = prefersReducedMotion
    ? false
    : isNewlyIssued
      ? { opacity: 0, y: 24, scale: 0.92 }
      : { opacity: 0, y: 12 };

  const entranceAnimate = prefersReducedMotion ? undefined : { opacity: 1, y: 0, scale: 1 };

  return (
    <motion.div
      initial={entranceInitial}
      animate={entranceAnimate}
      transition={{ duration: isNewlyIssued ? 0.55 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn('w-full max-w-[390px] select-none', className)}
    >
      <div className="perspective-1200">
        <button
          type="button"
          onClick={toggleFlip}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          aria-pressed={isFlipped}
          aria-label={isFlipped ? 'Show card front' : 'Show card back'}
          className={cn(
            'group relative block w-full aspect-[1.586/1] text-left cursor-pointer rounded-2xl',
            'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]',
          )}
        >
          {/* Outer tilt layer preserving 3D space */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { rotateX: 0, rotateY: 0 }
                : { rotateX: tilt.rotateX, rotateY: tilt.rotateY }
            }
            transition={{ type: 'spring', stiffness: 280, damping: 22, mass: 0.5 }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative h-full w-full"
          >
            {/* Inner flip layer */}
            <motion.div
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 220, damping: 24, mass: 0.9 }
              }
              style={{ transformStyle: 'preserve-3d' }}
              className="relative h-full w-full"
            >
              {/* Front Face */}
              <div
                style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                className={cn(
                  'absolute inset-0 overflow-hidden flex flex-col justify-between rounded-2xl border p-5 sm:p-6 shadow-xl',
                  tier.surface,
                  tier.border,
                  tier.text,
                )}
              >
                {/* Colorful ambient orbs */}
                <div
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute -top-12 -right-10 h-36 w-36 rounded-full blur-2xl',
                    tier.orbPrimary,
                  )}
                />
                <div
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute -bottom-12 -left-10 h-32 w-32 rounded-full blur-2xl',
                    tier.orbSecondary,
                  )}
                />

                {/* Specular pointer glare */}
                {!prefersReducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                    style={{
                      opacity: glare.opacity,
                      background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.65), transparent 55%)`,
                    }}
                  />
                )}

                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 opacity-95" aria-hidden="true" />
                    <span className="font-display text-sm font-semibold tracking-wide">
                      Team911
                    </span>
                  </div>
                  <span
                    className={cn(
                      'rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-widest',
                      tier.badgeStyle,
                    )}
                  >
                    {tier.label}
                  </span>
                </div>

                <div className="relative z-10 flex items-center justify-between">
                  {/* Simulated EMV Chip */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      'h-8 w-11 rounded-md border p-1 flex flex-col justify-between shadow-inner',
                      tier.chipBorder,
                      tier.chipFill,
                    )}
                  >
                    <div className="h-px w-full bg-[#0F172A]/25" />
                    <div className="h-px w-full bg-[#0F172A]/25" />
                    <div className="h-px w-full bg-[#0F172A]/25" />
                  </div>
                  <Wifi className="h-5 w-5 rotate-90 opacity-85" aria-hidden="true" />
                </div>

                <div className="relative z-10 space-y-3">
                  <p
                    data-testid="card-number-display"
                    className="font-mono text-base sm:text-lg font-medium tracking-[0.16em] tabular-nums drop-shadow-xs"
                  >
                    {displayedNumber}
                  </p>

                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className={cn('text-[10px] uppercase tracking-wider opacity-80', tier.subtext)}>
                        Cardholder
                      </p>
                      <p className="truncate text-xs sm:text-sm font-semibold uppercase tracking-wide">
                        {cardholderName}
                      </p>
                    </div>
                    {creditLimit !== undefined && (
                      <div className="text-right shrink-0">
                        <p className={cn('text-[10px] uppercase tracking-wider opacity-80', tier.subtext)}>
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

              {/* Back Face with Card Details Inside */}
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
                className={cn(
                  'absolute inset-0 overflow-hidden flex flex-col justify-between rounded-2xl border py-3.5 shadow-xl',
                  tier.backSurface,
                  tier.border,
                  tier.text,
                )}
              >
                {/* Magnetic stripe */}
                <div className="h-8 w-full bg-[#090D16] shadow-inner" aria-hidden="true" />

                <div className="px-4 sm:px-5 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex-1 rounded bg-[#F8FAFC]/95 px-2.5 py-1.5 text-right font-mono text-[10px] text-[#334155]">
                      AUTHORIZED SIGNATURE
                    </div>
                    <div className="rounded bg-white/15 px-2 py-1.5 font-mono text-[11px] tracking-widest">
                      ***
                    </div>
                  </div>

                  {/* Card Details Summary Inside Back Face */}
                  <div
                    data-testid="card-back-details"
                    className="grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-lg border border-white/15 bg-black/25 px-3 py-2 text-[11px]"
                  >
                    <div>
                      <span className={cn('block text-[9px] uppercase tracking-wider opacity-75', tier.subtext)}>
                        Card Tier / ID
                      </span>
                      <span className="font-mono font-semibold">
                        {tier.label} {cardId ? `#${cardId}` : ''}
                      </span>
                    </div>
                    <div>
                      <span className={cn('block text-[9px] uppercase tracking-wider opacity-75', tier.subtext)}>
                        Credit Limit
                      </span>
                      <span className="font-mono font-semibold tabular-nums">
                        {creditLimit !== undefined ? `${formatUsd(creditLimit)} ${currency}` : '—'}
                      </span>
                    </div>
                    <div>
                      <span className={cn('block text-[9px] uppercase tracking-wider opacity-75', tier.subtext)}>
                        Issued
                      </span>
                      <span className="font-mono">
                        {issuedAt ? formatDate(issuedAt) : 'Simulated Demo'}
                      </span>
                    </div>
                    <div>
                      <span className={cn('block text-[9px] uppercase tracking-wider opacity-75', tier.subtext)}>
                        PIN Status
                      </span>
                      <span className="font-semibold">
                        {isPinChanged === undefined
                          ? 'Simulated'
                          : isPinChanged
                            ? 'Configured'
                            : 'Setup Required'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between px-4 sm:px-5 text-[10px] opacity-85">
                  <span>Simulated Team911 Card</span>
                  <span className="font-mono">{displayedNumber}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </button>
      </div>

      {/* Interactive Card Controls */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleFlip}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E7EC] bg-white px-2.5 py-1 text-xs font-medium text-[#0F172A] shadow-2xs transition-colors hover:bg-[#F0F2F5] cursor-pointer"
          >
            <RotateCw className="h-3.5 w-3.5 text-[#4F46E5]" aria-hidden="true" />
            {isFlipped ? 'View Front' : 'View Card Details'}
          </button>

          <button
            type="button"
            onClick={() => setIsFullyHidden((prev) => !prev)}
            aria-label={isFullyHidden ? 'Show masked card number' : 'Hide card number'}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E7EC] bg-white px-2.5 py-1 text-xs font-medium text-[#475569] shadow-2xs transition-colors hover:bg-[#F0F2F5] hover:text-[#0F172A] cursor-pointer"
          >
            {isFullyHidden ? (
              <>
                <Eye className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                Unmask
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                Mask
              </>
            )}
          </button>
        </div>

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
