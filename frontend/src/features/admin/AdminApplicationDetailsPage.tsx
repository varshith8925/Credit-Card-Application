import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { adminApi } from '@/api/adminApi';
import { Badge, Button, ErrorState, LoadingState, PageHeader } from '@/components/common';
import type { AdminApplicationResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime, formatUsd } from '@/utils/formatters';

export function AdminApplicationDetailsPage() {
  const { applicationId } = useParams<{ applicationId: string }>();
  const [app, setApp] = useState<AdminApplicationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetails = useCallback(async () => {
    if (!applicationId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await adminApi.getApplication(applicationId);
      setApp(response);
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
        <PageHeader eyebrow="Admin Monitoring" title="Application Details" />
        <LoadingState variant="skeleton" rows={5} />
      </div>
    );
  }

  if (error || !app) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Admin Monitoring" title="Application Details" />
        <ErrorState message={error || 'Application not found.'} onRetry={loadDetails} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Application #${app.applicationId}`}
        title={app.customerName}
        description={`${app.customerEmail} · Submitted ${formatDateTime(app.createdAt)}`}
        actions={
          <div className="flex gap-2">
            <Link to={`/admin/customers/${app.customerId}`}>
              <Button variant="outline" size="sm">
                View Customer
              </Button>
            </Link>
            <Link to="/admin/applications">
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                All Applications
              </Button>
            </Link>
          </div>
        }
      />

      <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7EC] pb-4">
          <div>
            <p className="text-xs text-[#64748B]">Decision</p>
            <div className="mt-1 flex items-center gap-2">
              <Badge variant={app.status === 'APPROVED' ? 'success' : 'info'} dot>
                {app.status}
              </Badge>
              <span className="text-sm text-[#475569]">{app.decisionMessage}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#64748B]">Credit Score</p>
            <p className="font-mono text-2xl font-semibold text-[#0F172A]">{app.creditScore}</p>
          </div>
        </div>

        <dl className="grid gap-4 sm:grid-cols-3 text-sm">
          <div>
            <dt className="text-xs text-[#64748B]">Employer</dt>
            <dd className="mt-0.5 text-[#0F172A]">
              {app.employerName} ({app.employmentType})
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B]">Annual Salary</dt>
            <dd className="mt-0.5 font-mono font-semibold text-[#0F172A]">
              {formatUsd(app.annualSalary)} {app.salaryCurrency}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B]">Existing Cards</dt>
            <dd className="mt-0.5 font-mono text-[#0F172A]">{app.existingCardCount}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B]">Document ({app.docType})</dt>
            <dd className="mt-0.5 font-mono text-[#0F172A]">{app.docNumberMasked}</dd>
          </div>
        </dl>

        {app.card && (
          <div className="rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] p-5">
            <h2 className="text-sm font-semibold text-[#0F172A]">Issued Card (Masked)</h2>
            <dl className="mt-3 grid gap-4 sm:grid-cols-4 text-sm">
              <div>
                <dt className="text-xs text-[#64748B]">Masked Number</dt>
                <dd className="mt-0.5 font-mono font-medium text-[#0F172A]">
                  {app.card.cardNumberMasked}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">Card Tier</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">{app.card.cardType}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">Limit</dt>
                <dd className="mt-0.5 font-mono font-medium text-[#0F172A]">
                  {formatUsd(app.card.creditLimit)} {app.card.currency}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">PIN Status</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">
                  {app.card.isPinChanged ? 'Configured' : 'Awaiting Setup'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
