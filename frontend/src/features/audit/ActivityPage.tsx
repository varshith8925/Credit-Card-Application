import { useCallback, useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import { auditApi } from '@/api/auditApi';
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Pagination,
  Table,
  type TableColumn,
} from '@/components/common';
import type { AuditLogResponse, PageResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime } from '@/utils/formatters';

export function ActivityPage() {
  const [pageData, setPageData] = useState<PageResponse<AuditLogResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await auditApi.getOwnLogs(targetPage, 10);
      setPageData(response);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLogs(page);
  }, [loadLogs, page]);

  const columns: TableColumn<AuditLogResponse>[] = [
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <Badge variant={row.action === 'PIN_CHANGE_FAILED' ? 'danger' : 'neutral'}>
          {row.action}
        </Badge>
      ),
    },
    {
      key: 'entity',
      header: 'Resource',
      render: (row) => (
        <span className="font-mono text-xs text-[#475569]">
          {row.entityType} #{row.entityId}
        </span>
      ),
    },
    {
      key: 'details',
      header: 'Details',
      render: (row) => <span className="text-sm text-[#0F172A]">{row.details}</span>,
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs text-[#64748B]">{formatDateTime(row.timestamp)}</span>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Audit" title="Activity History" />
        <LoadingState variant="skeleton" rows={5} />
      </div>
    );
  }

  if (error || !pageData) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Audit" title="Activity History" />
        <ErrorState
          message={error || 'Unable to load activity history.'}
          onRetry={() => loadLogs(page)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Audit"
        title="Activity History"
        description="Security and application events associated with your account."
      />

      {pageData.content.length === 0 ? (
        <EmptyState
          icon={<Activity className="h-5 w-5" />}
          title="No activity recorded"
          description="Your account events will appear here as you use the platform."
        />
      ) : (
        <div className="space-y-4">
          <Table columns={columns} data={pageData.content} rowKey={(row) => row.id} />
          <Pagination
            page={pageData.page}
            totalPages={pageData.totalPages}
            totalElements={pageData.totalElements}
            size={pageData.size}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
