import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gauge } from 'lucide-react';
import { adminApi } from '@/api/adminApi';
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
import type { PageResponse, ScoreResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime } from '@/utils/formatters';

export function AdminCreditScoresPage() {
  const [pageData, setPageData] = useState<PageResponse<ScoreResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadScores = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminApi.getCreditScores(targetPage, 10);
      setPageData(response);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadScores(page);
  }, [loadScores, page]);

  const columns: TableColumn<ScoreResponse>[] = [
    {
      key: 'customerId',
      header: 'Customer',
      render: (row) =>
        row.customerId ? (
          <Link
            to={`/admin/customers/${row.customerId}`}
            className="font-mono font-medium text-[#1D4ED8] hover:underline"
          >
            #{row.customerId}
          </Link>
        ) : (
          '—'
        ),
    },
    {
      key: 'doc',
      header: 'Masked Document',
      render: (row) => (
        <span className="font-mono text-xs text-[#64748B]">{row.docNumberMasked || '—'}</span>
      ),
    },
    {
      key: 'score',
      header: 'Score',
      render: (row) => (
        <span className="font-mono text-sm font-semibold text-[#0F172A]">{row.score}</span>
      ),
    },
    {
      key: 'decision',
      header: 'Mapped Tier',
      render: (row) => (
        <Badge variant={row.score >= 150 ? 'success' : 'info'}>
          {row.score >= 500
            ? 'PLATINUM'
            : row.score >= 300
              ? 'GOLD'
              : row.score >= 150
                ? 'VISA'
                : 'MORE_DOCS_REQUIRED'}
        </Badge>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (row) => <span className="font-mono text-xs text-[#475569]">{row.source || '—'}</span>,
    },
    {
      key: 'calculatedAt',
      header: 'Calculated',
      render: (row) => (
        <span className="text-xs text-[#64748B]">
          {row.calculatedAt ? formatDateTime(row.calculatedAt) : '—'}
        </span>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Admin Monitoring" title="Credit Scores" />
        <LoadingState variant="skeleton" rows={5} />
      </div>
    );
  }

  if (error || !pageData) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Admin Monitoring" title="Credit Scores" />
        <ErrorState message={error || 'Unable to load credit scores.'} onRetry={() => loadScores(page)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Monitoring"
        title="Credit Scores"
        description="Persisted credit scores and masked identity references."
      />

      {pageData.content.length === 0 ? (
        <EmptyState
          icon={<Gauge className="h-5 w-5" />}
          title="No credit scores recorded"
          description="Scores will appear here once customers submit applications."
        />
      ) : (
        <div className="space-y-4">
          <Table
            columns={columns}
            data={pageData.content}
            rowKey={(row) => `${row.customerId ?? 's'}-${row.calculatedAt ?? row.score}`}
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
    </div>
  );
}
