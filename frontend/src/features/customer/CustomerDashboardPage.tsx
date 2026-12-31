import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  FilePlus2,
  FileText,
  Gauge,
  UserCircle,
} from 'lucide-react';
import { dashboardApi } from '@/api/auditApi';
import { CreditCardPreview } from '@/components/cards/CreditCardPreview';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  SectionHeader,
} from '@/components/common';
import type { CustomerDashboardResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime, formatUsd } from '@/utils/formatters';

export function CustomerDashboardPage() {
  const [data, setData] = useState<CustomerDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await dashboardApi.getCustomerDashboard();
      setData(response);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Customer Portal" title="Dashboard" />
        <LoadingState variant="skeleton" rows={4} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Customer Portal" title="Dashboard" />
        <ErrorState
          title="Could not load dashboard"
          message={error || 'Unable to load dashboard summary.'}
          onRetry={loadDashboard}
        />
      </div>
    );
  }

  const primaryCard = data.cards[0] ?? null;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Customer Portal"
        title={`Welcome, ${data.customer.fullName}`}
        description={data.customer.email}
        actions={
          data.customer.profileCompleted ? (
            <Link to="/apply">
              <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Apply for a Card</Button>
            </Link>
          ) : (
            <Link to="/profile">
              <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Complete Profile</Button>
            </Link>
          )
        }
      />

      {/* Profile completion notice */}
      {!data.customer.profileCompleted && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">Complete your customer profile</p>
            <p className="mt-0.5 text-xs text-[#475569]">
              You need a completed profile with employment and PAN details before submitting a
              credit card application.
            </p>
          </div>
          <Link to="/profile" className="shrink-0">
            <Button size="sm">Set Up Profile</Button>
          </Link>
        </div>
      )}

      {/* Key Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E4E7EC] border-t-4 border-t-[#6366F1] bg-white p-5 shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Profile Status
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            {data.customer.profileCompleted ? (
              <Badge variant="success" dot>
                Completed
              </Badge>
            ) : (
              <Badge variant="warning" dot>
                Setup Required
              </Badge>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] border-t-4 border-t-[#0284C7] bg-white p-5 shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Latest Application
          </p>
          <div className="mt-2.5">
            {data.latestApplication ? (
              <div className="flex items-center justify-between gap-2">
                <Badge
                  variant={data.latestApplication.status === 'APPROVED' ? 'success' : 'info'}
                  dot
                >
                  {data.latestApplication.status === 'APPROVED' ? 'Approved' : 'More Docs Required'}
                </Badge>
                <Link
                  to={`/applications/${data.latestApplication.applicationId}`}
                  className="font-mono text-xs font-medium text-[#1D4ED8] hover:underline"
                >
                  #{data.latestApplication.applicationId}
                </Link>
              </div>
            ) : (
              <span className="text-sm text-[#64748B]">No applications yet</span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] border-t-4 border-t-[#10B981] bg-white p-5 shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Credit Score
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
            {data.latestApplication?.creditScore ?? '—'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] border-t-4 border-t-[#F59E0B] bg-white p-5 shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Issued Cards
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
            {data.cards.length}
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Card Summary */}
        <div className="lg:col-span-7 space-y-4">
          <SectionHeader
            title="Issued Card"
            description="Interactive preview of your latest issued card."
            actions={
              <Link to="/cards" className="text-xs font-medium text-[#1D4ED8] hover:underline">
                View all cards
              </Link>
            }
          />

          {primaryCard ? (
            <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs">
              <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
                <CreditCardPreview
                  cardId={primaryCard.cardId}
                  cardType={primaryCard.cardType}
                  cardNumberMasked={primaryCard.cardNumberMasked}
                  cardholderName={data.customer.fullName}
                  creditLimit={primaryCard.creditLimit}
                  currency={primaryCard.currency}
                  issuedAt={primaryCard.issuedAt}
                  isPinChanged={primaryCard.isPinChanged}
                  className="max-w-[340px]"
                />
                <div className="flex-1 space-y-3 w-full">
                  <div>
                    <p className="text-xs text-[#64748B]">Card Tier</p>
                    <p className="text-sm font-semibold text-[#0F172A]">{primaryCard.cardType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Credit Limit</p>
                    <p className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                      {formatUsd(primaryCard.creditLimit)} {primaryCard.currency}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">PIN Status</p>
                    <div className="mt-1 flex items-center gap-1.5 text-xs font-medium">
                      {primaryCard.isPinChanged ? (
                        <span className="inline-flex items-center gap-1 text-[#047857]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          PIN Configured
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#B45309]">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          First-time PIN setup required
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Link to={`/cards/${primaryCard.cardId}`}>
                      <Button variant="outline" size="sm">
                        Card Details
                      </Button>
                    </Link>
                    {!primaryCard.isPinChanged && (
                      <Link to={`/cards/${primaryCard.cardId}/setup-pin`}>
                        <Button size="sm">Set Up PIN</Button>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<CreditCard className="h-5 w-5" />}
              title="No credit card issued yet"
              description="Once you submit an application and receive an approval decision, your simulated card will appear here."
              action={
                data.customer.profileCompleted ? (
                  <Link to="/apply">
                    <Button size="sm">Start Application</Button>
                  </Link>
                ) : (
                  <Link to="/profile">
                    <Button size="sm">Complete Profile First</Button>
                  </Link>
                )
              }
            />
          )}
        </div>

        {/* Quick Actions & Recent Activity */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <SectionHeader title="Quick Actions" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {[
                { label: 'Apply for a credit card', to: '/apply', icon: FilePlus2 },
                { label: 'View applications', to: '/applications', icon: FileText },
                { label: 'View credit score', to: '/credit-score', icon: Gauge },
                { label: 'View cards', to: '/cards', icon: CreditCard },
                { label: 'Manage profile', to: '/profile', icon: UserCircle },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="flex items-center justify-between rounded-lg border border-[#E4E7EC] bg-white px-4 py-3 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F7F8FA]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                      {action.label}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <SectionHeader
              title="Recent Activity"
              actions={
                <Link to="/activity" className="text-xs font-medium text-[#1D4ED8] hover:underline">
                  View all
                </Link>
              }
            />
            {data.recentActivity.length > 0 ? (
              <div className="divide-y divide-[#E4E7EC] rounded-xl border border-[#E4E7EC] bg-white">
                {data.recentActivity.map((item, idx) => (
                  <div key={`${item.action}-${idx}`} className="flex items-center justify-between px-4 py-3">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[#0F172A]">
                      <Activity className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                      {item.action.replace(/_/g, ' ')}
                    </span>
                    <span className="font-mono text-[11px] text-[#64748B]">
                      {formatDateTime(item.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 text-center text-xs text-[#64748B]">
                No recent account activity recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
