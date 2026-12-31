import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileCheck2, Search } from 'lucide-react';
import { adminApi } from '@/api/adminApi';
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
import { Input, Select } from '@/components/forms';
import type { AdminApplicationResponse, PageResponse } from '@/types/api';
import type { ApplicationStatus } from '@/types/enums';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime, formatUsd } from '@/utils/formatters';

export function AdminApplicationsPage() {
  const navigate = useNavigate();
  const [pageData, setPageData] = useState<PageResponse<AdminApplicationResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>('');
  const [searchInput, setSearchInput] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [appliedFilters, setAppliedFilters] = useState<{
    status: ApplicationStatus | '';
    search: string;
    from: string;
    to: string;
  }>({ status: '', search: '', from: '', to: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminApi.getApplications({
        page,
        size: 10,
        status: appliedFilters.status,
        search: appliedFilters.search,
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
    void loadApplications();
  }, [loadApplications]);

  const handleApplyFilters = (event: FormEvent) => {
    event.preventDefault();
    setPage(0);
    setAppliedFilters({
      status: statusFilter,
      search: searchInput,
      from: fromDate,
      to: toDate,
    });
  };

  const handleReset = () => {
    setStatusFilter('');
    setSearchInput('');
    setFromDate('');
    setToDate('');
    setPage(0);
    setAppliedFilters({ status: '', search: '', from: '', to: '' });
  };

  const columns: TableColumn<AdminApplicationResponse>[] = [
    {
      key: 'id',
      header: 'App ID',
      render: (row) => <span className="font-mono font-medium">#{row.applicationId}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => (
        <div>
          <p className="font-medium text-[#0F172A]">{row.customerName}</p>
          <p className="text-xs text-[#64748B]">{row.customerEmail}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'APPROVED' ? 'success' : 'info'} dot>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'score',
      header: 'Score',
      render: (row) => <span className="font-mono font-semibold">{row.creditScore}</span>,
    },
    {
      key: 'card',
      header: 'Card Tier / Limit',
      render: (row) =>
        row.card ? (
          <span className="font-mono text-xs">
            {row.card.cardType} · {formatUsd(row.card.creditLimit)}
          </span>
        ) : (
          <span className="text-xs text-[#64748B]">None</span>
        ),
    },
    {
      key: 'createdAt',
      header: 'Submitted',
      render: (row) => <span className="text-xs text-[#64748B]">{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (row) => (
        <Link
          to={`/admin/applications/${row.applicationId}`}
          onClick={(e) => e.stopPropagation()}
          className="text-xs font-medium text-[#1D4ED8] hover:underline"
        >
          Details
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Monitoring"
        title="Applications"
        description="Monitor all credit card applications, scores, and automated decisions."
      />

      <form
        onSubmit={handleApplyFilters}
        className="grid gap-3 rounded-xl border border-[#E4E7EC] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search ID, name, or email..."
          aria-label="Search applications"
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | '')}
          aria-label="Filter by status"
          options={[
            { value: '', label: 'All Statuses' },
            { value: 'APPROVED', label: 'Approved' },
            { value: 'MORE_DOCS_REQUIRED', label: 'More Docs Required' },
          ]}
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
        <ErrorState message={error || 'Unable to load applications.'} onRetry={loadApplications} />
      ) : pageData.content.length === 0 ? (
        <EmptyState
          icon={<FileCheck2 className="h-5 w-5" />}
          title="No matching applications"
          description="Try adjusting your status, date range, or search filters."
        />
      ) : (
        <div className="space-y-4">
          <Table
            columns={columns}
            data={pageData.content}
            rowKey={(row) => row.applicationId}
            onRowClick={(row) => navigate(`/admin/applications/${row.applicationId}`)}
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
