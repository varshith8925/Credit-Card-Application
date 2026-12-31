import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { adminApi } from '@/api/adminApi';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Pagination,
  SectionHeader,
  Table,
  type TableColumn,
} from '@/components/common';
import type { AdminApplicationResponse, PageResponse, ProfileResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime, formatUsd } from '@/utils/formatters';

export function AdminCustomerDetailsPage() {
  const { customerId } = useParams<{ customerId: string }>();
  const [customer, setCustomer] = useState<ProfileResponse | null>(null);
  const [apps, setApps] = useState<PageResponse<AdminApplicationResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (targetPage: number) => {
    if (!customerId) return;
    setLoading(true);
    setError(null);
    try {
      const [custRes, appsRes] = await Promise.all([
        adminApi.getCustomer(customerId),
        adminApi.getCustomerApplications(customerId, targetPage, 10),
      ]);
      setCustomer(custRes);
      setApps(appsRes);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    void loadData(page);
  }, [loadData, page]);

  const appColumns: TableColumn<AdminApplicationResponse>[] = [
    {
      key: 'id',
      header: 'Application ID',
      render: (row) => <span className="font-mono font-medium">#{row.applicationId}</span>,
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
      header: 'Issued Card',
      render: (row) =>
        row.card ? (
          <span className="font-mono text-xs">
            {row.card.cardType} · {row.card.cardNumberMasked}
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
        <PageHeader eyebrow="Admin Monitoring" title="Customer Details" />
        <LoadingState variant="skeleton" rows={5} />
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Admin Monitoring" title="Customer Details" />
        <ErrorState message={error || 'Customer not found.'} onRetry={() => loadData(page)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Customer #${customer.customerId}`}
        title={customer.fullName}
        description={customer.email}
        actions={
          <Link to="/admin/customers">
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
              Back to Customers
            </Button>
          </Link>
        }
      />

      <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs">
        <dl className="grid gap-4 sm:grid-cols-3 text-sm">
          <div>
            <dt className="text-xs text-[#64748B]">Phone</dt>
            <dd className="mt-0.5 font-mono text-[#0F172A]">{customer.phone}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B]">Employer</dt>
            <dd className="mt-0.5 text-[#0F172A]">
              {customer.employerName} ({customer.employmentType})
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B]">Annual Salary</dt>
            <dd className="mt-0.5 font-mono font-semibold text-[#0F172A]">
              {formatUsd(customer.annualSalary)} {customer.salaryCurrency}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B]">Existing Cards</dt>
            <dd className="mt-0.5 font-mono text-[#0F172A]">{customer.existingCardCount}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B]">Identity Document ({customer.docType})</dt>
            <dd className="mt-0.5 font-mono text-[#0F172A]">{customer.docNumberMasked}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B]">Profile Created</dt>
            <dd className="mt-0.5 text-[#0F172A]">{formatDateTime(customer.createdAt)}</dd>
          </div>
        </dl>
      </div>

      <div className="space-y-4">
        <SectionHeader title="Customer Application History" />
        {!apps || apps.content.length === 0 ? (
          <EmptyState
            title="No applications for this customer"
            description="This customer has not submitted any credit card applications yet."
          />
        ) : (
          <div className="space-y-4">
            <Table columns={appColumns} data={apps.content} rowKey={(row) => row.applicationId} />
            <Pagination
              page={apps.page}
              totalPages={apps.totalPages}
              totalElements={apps.totalElements}
              size={apps.size}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
