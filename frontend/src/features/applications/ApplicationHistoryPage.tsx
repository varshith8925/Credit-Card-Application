import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { applicationApi } from '@/api/applicationApi';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Pagination,
  Table,
  type TableColumn,
} from '@/components/common';
import type { ApplicationResponse, PageResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime, formatUsd } from '@/utils/formatters';

export function ApplicationHistoryPage() {
  const navigate = useNavigate();
  const [pageData, setPageData] = useState<PageResponse<ApplicationResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationApi.getHistory(targetPage, 10);
      setPageData(response);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory(page);
  }, [loadHistory, page]);

  const columns: TableColumn<ApplicationResponse>[] = [
    {
      key: 'id',
      header: 'Application ID',
      render: (row) => <span className="font-mono font-medium">#{row.applicationId}</span>,
    },
    {
      key: 'createdAt',
      header: 'Submitted',
      render: (row) => <span className="text-[#475569]">{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'APPROVED' ? 'success' : 'info'} dot>
          {row.status === 'APPROVED' ? 'Approved' : 'More Docs Required'}
        </Badge>
      ),
    },
    {
      key: 'score',
      header: 'Credit Score',
      render: (row) => <span className="font-mono font-semibold tabular-nums">{row.creditScore}</span>,
    },
    {
      key: 'card',
      header: 'Issued Card',
      render: (row) =>
        row.card ? (
          <span className="font-mono text-xs">
            {row.card.cardType} ({formatUsd(row.card.creditLimit)})
          </span>
        ) : (
          <span className="text-xs text-[#64748B]">None</span>
        ),
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (row) => (
        <Link
          to={`/applications/${row.applicationId}`}
          onClick={(e) => e.stopPropagation()}
          className="text-xs font-medium text-[#1D4ED8] hover:underline"
        >
          Details
        </Link>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Applications" title="Application History" />
        <LoadingState variant="skeleton" rows={5} />
      </div>
    );
  }

  if (error || !pageData) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Applications" title="Application History" />
        <ErrorState
          message={error || 'Unable to load application history.'}
          onRetry={() => loadHistory(page)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Applications"
        title="Application History"
        description="Review all submitted credit card applications and automated decisions."
        actions={
          <Link to="/apply">
            <Button size="sm">New Application</Button>
          </Link>
        }
      />

      {pageData.content.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title="No applications submitted"
          description="Start your first credit card application to see your evaluation history here."
          action={
            <Link to="/apply">
              <Button size="sm">Apply for a Card</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <Table
            columns={columns}
            data={pageData.content}
            rowKey={(row) => row.applicationId}
            onRowClick={(row) => navigate(`/applications/${row.applicationId}`)}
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
