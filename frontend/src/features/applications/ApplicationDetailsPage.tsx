import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { applicationApi } from '@/api/applicationApi';
import { Badge, Button, ErrorState, LoadingState, PageHeader } from '@/components/common';
import type { ApplicationResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime, formatUsd } from '@/utils/formatters';

export function ApplicationDetailsPage() {
  const { applicationId } = useParams<{ applicationId: string }>();
  const [application, setApplication] = useState<ApplicationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetails = useCallback(async () => {
    if (!applicationId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await applicationApi.getById(applicationId);
      setApplication(response);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    void loadDetails();
  }, [loadDetails]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Applications" title="Application Details" />
        <LoadingState variant="skeleton" rows={4} />
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Applications" title="Application Details" />
        <ErrorState message={error || 'Application not found.'} onRetry={loadDetails} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Application #${application.applicationId}`}
        title="Application Details"
        description={`Submitted on ${formatDateTime(application.createdAt)}`}
        actions={
          <Link to="/applications">
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
              Back to History
            </Button>
          </Link>
        }
      />

      <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7EC] pb-4">
          <div>
            <p className="text-xs text-[#64748B]">Decision Status</p>
            <div className="mt-1">
              <Badge variant={application.status === 'APPROVED' ? 'success' : 'info'} dot>
                {application.status}
              </Badge>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#64748B]">Credit Score at Decision</p>
            <p className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
              {application.creditScore}
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Decision Message
          </p>
          <p className="mt-1 text-sm text-[#0F172A]">{application.decisionMessage}</p>
        </div>

        {application.card ? (
          <div className="rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#0F172A]">Issued Card Summary</h2>
            <dl className="grid gap-4 sm:grid-cols-4 text-sm">
              <div>
                <dt className="text-xs text-[#64748B]">Masked Number</dt>
                <dd className="mt-0.5 font-mono font-medium text-[#0F172A]">
                  {application.card.cardNumberMasked}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">Tier</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">{application.card.cardType}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">Credit Limit</dt>
                <dd className="mt-0.5 font-mono font-medium text-[#0F172A]">
                  {formatUsd(application.card.creditLimit)} {application.card.currency}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">PIN Status</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">
                  {application.card.isPinChanged ? 'Configured' : 'Setup Pending'}
                </dd>
              </div>
            </dl>
            <div className="pt-2">
              <Link to={`/cards/${application.card.cardId}`}>
                <Button variant="outline" size="sm">
                  View Card
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF]/60 p-4 text-xs text-[#475569]">
            No card was issued for this application. Additional documents are required, which is
            terminal in this MVP.
          </div>
        )}
      </div>
    </div>
  );
}
