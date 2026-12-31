import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, FileWarning, KeyRound } from 'lucide-react';
import { applicationApi } from '@/api/applicationApi';
import { CreditCardPreview } from '@/components/cards/CreditCardPreview';
import { Badge, Button, ErrorState, LoadingState, PageHeader } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import type { ApplicationResponse, CardIssueResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime, formatUsd } from '@/utils/formatters';

function isCardIssueResponse(card: ApplicationResponse['card']): card is CardIssueResponse {
  return Boolean(card && 'defaultPin' in card && typeof card.defaultPin === 'string');
}

export function ApplicationResultPage() {
  const { applicationId } = useParams<{ applicationId: string }>();
  const location = useLocation();
  const { user } = useAuth();
  const immediateResult =
    (location.state as { immediateResult?: ApplicationResponse } | null)?.immediateResult ?? null;

  const [result, setResult] = useState<ApplicationResponse | null>(immediateResult);
  const [loading, setLoading] = useState(!immediateResult);
  const [error, setError] = useState<string | null>(null);

  const loadResult = useCallback(async () => {
    if (!applicationId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await applicationApi.getById(applicationId);
      setResult(data);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    if (!immediateResult) {
      void loadResult();
    }
  }, [immediateResult, loadResult]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Applications" title="Application Decision" />
        <LoadingState variant="skeleton" rows={4} />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Applications" title="Application Decision" />
        <ErrorState
          message={error || 'Application decision could not be loaded.'}
          onRetry={loadResult}
        />
      </div>
    );
  }

  const cardWithOneTimePin = isCardIssueResponse(result.card) ? result.card : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Application #${result.applicationId}`}
        title={
          result.status === 'APPROVED' ? 'Application Approved' : 'Additional Documents Required'
        }
        description={`Evaluated on ${formatDateTime(result.createdAt)}`}
        actions={
          <Badge variant={result.status === 'APPROVED' ? 'success' : 'info'} dot>
            {result.status}
          </Badge>
        }
      />

      {result.status === 'APPROVED' && result.card ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 flex flex-col items-center rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs">
            <CreditCardPreview
              cardId={result.card.cardId}
              cardType={result.card.cardType}
              cardNumberMasked={result.card.cardNumberMasked || '9999 **** **** ****'}
              fullCardNumber={cardWithOneTimePin?.cardNumber}
              cardholderName={user?.fullName || 'CARDHOLDER'}
              creditLimit={result.card.creditLimit}
              currency={result.card.currency}
              issuedAt={result.card.issuedAt}
              isPinChanged={result.card.isPinChanged}
              isNewlyIssued={Boolean(cardWithOneTimePin)}
            />
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/60 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#047857]" />
                <div>
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    {result.card.cardType} Card Issued
                  </h2>
                  <p className="mt-1 text-sm text-[#475569]">{result.decisionMessage}</p>
                </div>
              </div>
              <dl className="mt-4 grid gap-4 sm:grid-cols-3 border-t border-[#A7F3D0]/70 pt-4 text-sm">
                <div>
                  <dt className="text-xs text-[#64748B]">Credit Score</dt>
                  <dd className="font-mono text-lg font-semibold text-[#0F172A]">
                    {result.creditScore}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Card Tier</dt>
                  <dd className="font-semibold text-[#0F172A]">{result.card.cardType}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Credit Limit</dt>
                  <dd className="font-mono font-semibold text-[#0F172A]">
                    {formatUsd(result.card.creditLimit)} {result.card.currency}
                  </dd>
                </div>
              </dl>
            </div>

            {cardWithOneTimePin ? (
              <div
                role="status"
                className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-5 space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      One-Time Default PIN — Save This Now
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                      This default PIN is shown only once immediately after approval and cannot be
                      retrieved again if you leave or reload this page.
                    </p>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 rounded-lg border border-[#FDE68A] bg-white p-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#64748B]">
                      Simulated Card Number
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#0F172A]">
                      {cardWithOneTimePin.cardNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#64748B]">
                      One-Time Default PIN
                    </p>
                    <p
                      data-testid="one-time-default-pin"
                      className="mt-1 font-mono text-lg font-bold tracking-widest text-[#0F172A]"
                    >
                      {cardWithOneTimePin.defaultPin}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 text-xs text-[#64748B]">
                The one-time default PIN is only displayed immediately upon submission and is not
                retrievable on subsequent page loads.
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {!result.card.isPinChanged && (
                <Link to={`/cards/${result.card.cardId}/setup-pin`}>
                  <Button leftIcon={<KeyRound className="h-4 w-4" />}>
                    Complete First-Time PIN Setup
                  </Button>
                </Link>
              )}
              <Link to={`/cards/${result.card.cardId}`}>
                <Button variant="outline">View Card Details</Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="ghost">Back to Dashboard</Button>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <FileWarning className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">More Documents Required</h2>
              <p className="mt-1 text-sm text-[#475569]">{result.decisionMessage}</p>
            </div>
          </div>
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-4 text-sm text-[#475569]">
            <p>
              <strong>Credit Score at Decision:</strong>{' '}
              <span className="font-mono font-semibold text-[#0F172A]">{result.creditScore}</span>
            </p>
            <p className="mt-2 text-xs text-[#64748B]">
              In this MVP, <code>MORE_DOCS_REQUIRED</code> is terminal: no card is issued and
              follow-up document upload is not supported.
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/applications">
              <Button variant="outline">View Application History</Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="ghost">Back to Dashboard</Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
