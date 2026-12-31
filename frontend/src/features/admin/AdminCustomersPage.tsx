import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Users } from 'lucide-react';
import { adminApi } from '@/api/adminApi';
import {
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Pagination,
  Table,
  type TableColumn,
} from '@/components/common';
import { Input } from '@/components/forms';
import type { PageResponse, ProfileResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDate, formatUsd } from '@/utils/formatters';

export function AdminCustomersPage() {
  const navigate = useNavigate();
  const [pageData, setPageData] = useState<PageResponse<ProfileResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = useCallback(async (targetPage: number, query: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminApi.getCustomers(targetPage, 10, query);
      setPageData(response);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCustomers(page, activeSearch);
  }, [loadCustomers, page, activeSearch]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(0);
    setActiveSearch(searchInput);
  };

  const columns: TableColumn<ProfileResponse>[] = [
    {
      key: 'id',
      header: 'Customer ID',
      render: (row) => <span className="font-mono font-medium">#{row.customerId}</span>,
    },
    {
      key: 'name',
      header: 'Name',
      render: (row) => <span className="font-medium text-[#0F172A]">{row.fullName}</span>,
    },
    {
      key: 'email',
      header: 'Email',
      render: (row) => <span className="text-[#475569]">{row.email}</span>,
    },
    {
      key: 'salary',
      header: 'Salary (USD)',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums">{formatUsd(row.annualSalary)}</span>
      ),
    },
    {
      key: 'doc',
      header: 'Masked Doc',
      render: (row) => (
        <span className="font-mono text-xs text-[#64748B]">{row.docNumberMasked}</span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Registered',
      render: (row) => <span className="text-xs text-[#64748B]">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (row) => (
        <Link
          to={`/admin/customers/${row.customerId}`}
          onClick={(e) => e.stopPropagation()}
          className="text-xs font-medium text-[#1D4ED8] hover:underline"
        >
          Inspect
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Monitoring"
        title="Customers"
        description="Search and inspect customer profiles with masked identity information."
      />

      <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, email, or phone..."
            aria-label="Search customers"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" size="md" leftIcon={<Search className="h-4 w-4" />}>
            Search
          </Button>
          {activeSearch && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearchInput('');
                setActiveSearch('');
                setPage(0);
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </form>

      {loading ? (
        <LoadingState variant="skeleton" rows={5} />
      ) : error || !pageData ? (
        <ErrorState
          message={error || 'Unable to load customers.'}
          onRetry={() => loadCustomers(page, activeSearch)}
        />
      ) : pageData.content.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" />}
          title="No customers found"
          description="No customer profiles matched your search criteria."
        />
      ) : (
        <div className="space-y-4">
          <Table
            columns={columns}
            data={pageData.content}
            rowKey={(row) => row.customerId}
            onRowClick={(row) => navigate(`/admin/customers/${row.customerId}`)}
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
