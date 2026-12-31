import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, KeyRound, Lock } from 'lucide-react';
import { cardApi } from '@/api/cardApi';
import { CreditCardPreview } from '@/components/cards/CreditCardPreview';
import { Badge, Button, ErrorState, LoadingState, PageHeader } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import type { CardResponse, PinStatusResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime, formatUsd } from '@/utils/formatters';

export function CardDetailsPage() {
  const { cardId } = useParams<{ cardId: string }>();
  const { user } = useAuth();
  const [card, setCard] = useState<CardResponse | null>(null);
  const [pinStatus, setPinStatus] = useState<PinStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCard = useCallback(async () => {
    if (!cardId) return;
    setLoading(true);
    setError(null);
    try {
      const [cardRes, statusRes] = await Promise.all([
        cardApi.getCard(cardId),
        cardApi.getPinStatus(cardId),
      ]);
      setCard(cardRes);
      setPinStatus(statusRes);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [cardId]);

  useEffect(() => {
    void loadCard();
  }, [loadCard]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Cards" title="Card Details" />
        <LoadingState variant="skeleton" rows={4} />
      </div>
    );
  }

  if (error || !card) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Cards" title="Card Details" />
        <ErrorState message={error || 'Card could not be loaded.'} onRetry={loadCard} />
      </div>
    );
  }

  const effectivePinStatus = pinStatus?.status ?? (card.isPinChanged ? 'PIN_CONFIGURED' : 'PIN_SETUP_REQUIRED');

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Card #${card.cardId}`}
        title={`${card.cardType} Credit Card`}
        description={`Issued on ${formatDateTime(card.issuedAt)}`}
        actions={
          <Link to="/cards">
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
              All Cards
            </Button>
          </Link>
        }
      />

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 flex flex-col items-center rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-xs space-y-3">
          <CreditCardPreview
            cardId={card.cardId}
            cardType={card.cardType}
            cardNumberMasked={card.cardNumberMasked}
            cardholderName={user?.fullName || 'CARDHOLDER'}
            creditLimit={card.creditLimit}
            currency={card.currency}
            issuedAt={card.issuedAt}
            isPinChanged={card.isPinChanged}
          />
          <p className="text-center text-[11px] text-[#64748B]">
            Click <strong>View Card Details</strong> or the card to flip and inspect details inside
            the card. Full card numbers are only shown once upon initial approval.
          </p>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-semibold text-[#0F172A]">Card Summary</h2>
            <dl className="grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <dt className="text-xs text-[#64748B]">Masked Card Number</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#0F172A]">
                  {card.cardNumberMasked}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">Card Tier</dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A]">{card.cardType}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">Credit Limit</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#0F172A] tabular-nums">
                  {formatUsd(card.creditLimit)} {card.currency}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">PIN Status</dt>
                <dd className="mt-1">
                  {effectivePinStatus === 'PIN_CONFIGURED' && (
                    <Badge variant="success" dot>
                      PIN Configured
                    </Badge>
                  )}
                  {effectivePinStatus === 'PIN_SETUP_REQUIRED' && (
                    <Badge variant="warning" dot>
                      PIN Setup Required
                    </Badge>
                  )}
                  {effectivePinStatus === 'TEMPORARILY_LOCKED' && (
                    <Badge variant="danger" dot>
                      Temporarily Locked
                    </Badge>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs">
            {effectivePinStatus === 'PIN_CONFIGURED' ? (
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#047857]" />
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    First-time PIN setup is complete
                  </h3>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Your personal 4-digit PIN is configured. For security, PIN values are never
                    retrievable or displayed.
                  </p>
                </div>
              </div>
            ) : effectivePinStatus === 'TEMPORARILY_LOCKED' ? (
              <div className="flex items-start gap-3">
                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]" />
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    PIN setup is temporarily locked
                  </h3>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Too many failed verification attempts were recorded. Please wait before trying
                    PIN setup again.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      Complete first-time PIN setup
                    </h3>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Use your simulated 16-digit card number, one-time default PIN, and PAN to set
                      your personal 4-digit PIN.
                    </p>
                  </div>
                </div>
                <Link to={`/cards/${card.cardId}/setup-pin`} className="shrink-0">
                  <Button size="sm" leftIcon={<KeyRound className="h-3.5 w-3.5" />}>
                    Set Up PIN
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
