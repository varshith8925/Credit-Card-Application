import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ClipboardList, Search } from 'lucide-react';
import { adminApi } from '@/api/adminApi';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
  Pagination,
  Table,
  type TableColumn,
} from '@/components/common';
import { Input, Select } from '@/components/forms';
import type { AuditLogResponse, PageResponse } from '@/types/api';
import type { AuditAction } from '@/types/enums';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime } from '@/utils/formatters';

export function AdminAuditLogsPage() {
  const [pageData, setPageData] = useState<PageResponse<AuditLogResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [actionFilter, setActionFilter] = useState<AuditAction | ''>('');
  const [entityTypeFilter, setEntityTypeFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [appliedFilters, setAppliedFilters] = useState<{
    action: AuditAction | '';
    entityType: string;
    from: string;
    to: string;
  }>({ action: '', entityType: '', from: '', to: '' });
  const [selectedLog, setSelectedLog] = useState<AuditLogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminApi.getAuditLogs({
        page,
        size: 10,
        action: appliedFilters.action,
        entityType: appliedFilters.entityType,
        from: appliedFilters.from,
        to: appliedFilters.to,
      });
      setPageData(response);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page, appliedFilters]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const handleApplyFilters = (event: FormEvent) => {
    event.preventDefault();
    setPage(0);
    setAppliedFilters({
      action: actionFilter,
      entityType: entityTypeFilter,
      from: fromDate,
      to: toDate,
    });
  };

  const handleReset = () => {
    setActionFilter('');
    setEntityTypeFilter('');
    setFromDate('');
    setToDate('');
    setPage(0);
    setAppliedFilters({ action: '', entityType: '', from: '', to: '' });
  };

  const columns: TableColumn<AuditLogResponse>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (row) => <span className="font-mono text-xs">#{row.id}</span>,
    },
    {
      key: 'actor',
      header: 'Actor User',
      render: (row) => (
        <span className="font-mono text-xs text-[#475569]">
          {row.actorUserId ? `User #${row.actorUserId}` : 'System'}
        </span>
      ),
    },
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
      key: 'resource',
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
      render: (row) => <span className="text-xs text-[#0F172A]">{row.details}</span>,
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

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Monitoring"
        title="Audit Logs"
        description="System-wide security and operational audit trail."
      />

      <form
        onSubmit={handleApplyFilters}
        className="grid gap-3 rounded-xl border border-[#E4E7EC] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <Select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value as AuditAction | '')}
          aria-label="Filter by audit action"
          options={[
            { value: '', label: 'All Actions' },
            { value: 'USER_REGISTERED', label: 'USER_REGISTERED' },
            { value: 'USER_LOGIN', label: 'USER_LOGIN' },
            { value: 'USER_LOGOUT', label: 'USER_LOGOUT' },
            { value: 'APPLICATION_SUBMITTED', label: 'APPLICATION_SUBMITTED' },
            { value: 'DOCUMENT_VERIFIED', label: 'DOCUMENT_VERIFIED' },
            { value: 'SCORE_CALCULATED', label: 'SCORE_CALCULATED' },
            { value: 'CARD_GENERATED', label: 'CARD_GENERATED' },
            { value: 'PIN_CHANGED', label: 'PIN_CHANGED' },
            { value: 'PIN_CHANGE_FAILED', label: 'PIN_CHANGE_FAILED' },
          ]}
        />
        <Input
          value={entityTypeFilter}
          onChange={(e) => setEntityTypeFilter(e.target.value)}
          placeholder="Entity type (e.g. CREDIT_CARD)"
          aria-label="Filter by entity type"
        />
        <Input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          aria-label="From date"
        />
        <Input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          aria-label="To date"
        />
        <div className="flex gap-2">
          <Button type="submit" fullWidth leftIcon={<Search className="h-4 w-4" />}>
            Filter
          </Button>
          <Button type="button" variant="outline" onClick={handleReset}>
            Reset
          </Button>
        </div>
      </form>

      {loading ? (
        <LoadingState variant="skeleton" rows={5} />
      ) : error || !pageData ? (
        <ErrorState message={error || 'Unable to load audit logs.'} onRetry={loadLogs} />
      ) : pageData.content.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-5 w-5" />}
          title="No audit logs found"
          description="No audit events matched the selected filters."
        />
      ) : (
        <div className="space-y-4">
          <Table
            columns={columns}
            data={pageData.content}
            rowKey={(row) => row.id}
            onRowClick={(row) => setSelectedLog(row)}
          />
          <Pagination
            page={pageData.page}
            totalPages={pageData.totalPages}
            totalElements={pageData.totalElements}
            size={pageData.size}
            onPageChange={setPage}
          />
        </div>
      )}

      <Modal
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title={selectedLog ? `Audit Event #${selectedLog.id}` : ''}
        description="Safe audit event metadata."
        footer={
          <Button variant="outline" size="sm" onClick={() => setSelectedLog(null)}>
            Close
          </Button>
        }
      >
        {selectedLog && (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs text-[#64748B]">Action</dt>
              <dd className="mt-0.5 font-mono font-semibold">{selectedLog.action}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Resource</dt>
              <dd className="mt-0.5 font-mono">
                {selectedLog.entityType} #{selectedLog.entityId}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Actor User ID</dt>
              <dd className="mt-0.5 font-mono">{selectedLog.actorUserId ?? 'System'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Details</dt>
              <dd className="mt-0.5 text-[#0F172A]">{selectedLog.details}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Timestamp</dt>
              <dd className="mt-0.5 font-mono text-xs">{formatDateTime(selectedLog.timestamp)}</dd>
            </div>
          </dl>
        )}
      </Modal>
    </div>
  );
}
