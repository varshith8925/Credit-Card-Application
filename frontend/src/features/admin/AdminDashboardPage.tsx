import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, CreditCard, FileCheck2, Users } from 'lucide-react';
import { adminApi } from '@/api/adminApi';
import {
  Badge,
  ErrorState,
  LoadingState,
  PageHeader,
  SectionHeader,
} from '@/components/common';
import type { AdminDashboardResponse, AuditLogResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime } from '@/utils/formatters';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardResponse | null>(null);
  const [recentLogs, setRecentLogs] = useState<AuditLogResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashboardData, auditData] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getAuditLogs({ page: 0, size: 6 }),
      ]);
      setStats(dashboardData);
      setRecentLogs(auditData.content);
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
        <PageHeader eyebrow="Admin Monitoring" title="System Overview" />
        <LoadingState variant="skeleton" rows={4} />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Admin Monitoring" title="System Overview" />
        <ErrorState message={error || 'Unable to load admin metrics.'} onRetry={loadDashboard} />
      </div>
    );
  }

  const approvalRate =
    stats.totalApplications > 0
      ? Math.round((stats.approvedApplications / stats.totalApplications) * 100)
      : 0;
  const pinConfiguredRate =
    stats.totalCardsIssued > 0
      ? Math.round((stats.cardsWithPinConfigured / stats.totalCardsIssued) * 100)
      : 0;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Admin Monitoring"
        title="System Overview"
        description="Read-only monitoring of persisted customers, applications, issued cards, and PIN setup."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E4E7EC] border-t-4 border-t-[#6366F1] bg-white p-5 shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-[#64748B]">
            <span>Total Customers</span>
            <Users className="h-4 w-4 text-[#6366F1]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
            {stats.totalCustomers}
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] border-t-4 border-t-[#0284C7] bg-white p-5 shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-[#64748B]">
            <span>Total Applications</span>
            <FileCheck2 className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
            {stats.totalApplications}
          </p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            {stats.approvedApplications} approved · {stats.moreDocumentsRequired} more docs
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] border-t-4 border-t-[#10B981] bg-white p-5 shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-[#64748B]">
            <span>Total Cards Issued</span>
            <CreditCard className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
            {stats.totalCardsIssued}
          </p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            {stats.cardsWithPinConfigured} PIN configured · {stats.cardsAwaitingPinSetup} awaiting
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] border-t-4 border-t-[#F59E0B] bg-white p-5 shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Approval Rate
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
            {approvalRate}%
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F0F2F5]">
            <div className="h-full bg-[#10B981]" style={{ width: `${approvalRate}%` }} />
          </div>
        </div>
      </div>

      {/* Distribution & Recent Audit Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs space-y-5">
          <SectionHeader title="Operational Breakdown" />

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[#0F172A]">Application Decisions</span>
                <span className="font-mono text-[#64748B]">
                  {stats.approvedApplications} / {stats.totalApplications} approved
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EFF6FF]">
                <div className="h-full bg-[#047857]" style={{ width: `${approvalRate}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[#0F172A]">Card PIN Configuration</span>
                <span className="font-mono text-[#64748B]">
                  {stats.cardsWithPinConfigured} / {stats.totalCardsIssued} configured
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#FFFBEB]">
                <div className="h-full bg-[#0F172A]" style={{ width: `${pinConfiguredRate}%` }} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-[#E4E7EC] pt-4 text-xs">
            <Link to="/admin/customers" className="font-medium text-[#1D4ED8] hover:underline">
              Browse Customers &rarr;
            </Link>
            <Link to="/admin/applications" className="font-medium text-[#1D4ED8] hover:underline">
              Monitor Applications &rarr;
            </Link>
            <Link to="/admin/cards" className="font-medium text-[#1D4ED8] hover:underline">
              Monitor Cards &rarr;
            </Link>
            <Link to="/admin/audit-logs" className="font-medium text-[#1D4ED8] hover:underline">
              Inspect Audit Logs &rarr;
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <SectionHeader
            title="Recent System Activity"
            actions={
              <Link to="/admin/audit-logs" className="text-xs font-medium text-[#1D4ED8] hover:underline">
                View all logs
              </Link>
            }
          />
          {recentLogs.length === 0 ? (
            <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 text-center text-xs text-[#64748B]">
              No system audit events recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E4E7EC] rounded-xl border border-[#E4E7EC] bg-white">
              {recentLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Activity className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
                      <Badge variant={log.action === 'PIN_CHANGE_FAILED' ? 'danger' : 'neutral'}>
                        {log.action}
                      </Badge>
                      <span className="font-mono text-xs text-[#64748B]">
                        {log.entityType} #{log.entityId}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-[#475569]">{log.details}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[#64748B]">
                    {formatDateTime(log.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
