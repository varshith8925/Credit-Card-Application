import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gauge } from 'lucide-react';
import { creditScoreApi } from '@/api/creditScoreApi';
import { Badge, Button, EmptyState, ErrorState, LoadingState, PageHeader } from '@/components/common';
import type { ScoreResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime } from '@/utils/formatters';

function getTierForScore(score: number): { tier: string; limit: string; status: string } {
  if (score >= 500) return { tier: 'PLATINUM', limit: 'USD 40,000', status: 'APPROVED' };
  if (score >= 300) return { tier: 'GOLD', limit: 'USD 20,000', status: 'APPROVED' };
  if (score >= 150) return { tier: 'VISA', limit: 'USD 10,000', status: 'APPROVED' };
  return { tier: 'None', limit: 'None', status: 'MORE_DOCS_REQUIRED' };
}

export function CreditScorePage() {
  const [score, setScore] = useState<ScoreResponse | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadScore = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const response = await creditScoreApi.getOwnScore();
      setScore(response);
    } catch (err) {
      const apiError = normalizeApiError(err);
      if (apiError.code === 'CREDIT_SCORE_NOT_FOUND' || apiError.code === 'CUSTOMER_PROFILE_NOT_FOUND' || apiError.status === 404) {
        setNotFound(true);
      } else {
        setError(apiError.message);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadScore();
  }, [loadScore]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Credit Profile" title="Credit Score" />
        <LoadingState variant="skeleton" rows={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Credit Profile" title="Credit Score" />
        <ErrorState message={error} onRetry={loadScore} />
      </div>
    );
  }

  const mapped = score ? getTierForScore(score.score) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Credit Profile"
        title="Credit Score & Eligibility"
        description="Your persisted credit score calculated by the backend rule engine."
      />

      {notFound || !score || !mapped ? (
        <EmptyState
          icon={<Gauge className="h-5 w-5" />}
          title="No credit score recorded yet"
          description="Your credit score is calculated automatically when you submit your first credit card application."
          action={
            <Link to="/apply">
              <Button size="sm">Apply for a Card</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Current Score
            </p>
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-5xl font-bold text-[#0F172A] tabular-nums">
                {score.score}
              </span>
              <Badge variant={mapped.status === 'APPROVED' ? 'success' : 'info'} dot>
                {mapped.status}
              </Badge>
            </div>
            <dl className="space-y-2 border-t border-[#E4E7EC] pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Eligible Tier</dt>
                <dd className="font-semibold text-[#0F172A]">{mapped.tier}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Credit Limit</dt>
                <dd className="font-mono font-semibold text-[#0F172A]">{mapped.limit}</dd>
              </div>
              {score.source && (
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Source</dt>
                  <dd className="font-mono text-xs text-[#0F172A]">{score.source}</dd>
                </div>
              )}
              {score.calculatedAt && (
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Calculated</dt>
                  <dd className="text-xs text-[#0F172A]">{formatDateTime(score.calculatedAt)}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Scoring &amp; Card Tier Precedence (USD)
            </h2>
            <p className="text-xs text-[#64748B]">
              Existing credit card count (&ge; 2) takes precedence over annual salary.
            </p>
            <div className="divide-y divide-[#E4E7EC] rounded-lg border border-[#E4E7EC] text-sm">
              {[
                { rule: 'Existing credit cards >= 2', score: '300', outcome: 'GOLD — USD 20,000' },
                { rule: 'Annual salary > USD 200,000', score: '500', outcome: 'PLATINUM — USD 40,000' },
                { rule: 'Annual salary USD 50,000 – 200,000', score: '150', outcome: 'VISA — USD 10,000' },
                { rule: 'Annual salary < USD 50,000', score: '50', outcome: 'MORE_DOCS_REQUIRED' },
              ].map((row) => (
                <div
                  key={row.rule}
                  className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="text-[#0F172A]">{row.rule}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#1D4ED8]">
                      Score {row.score}
                    </span>
                    <span className="font-mono text-xs text-[#475569]">{row.outcome}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
