import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard } from 'lucide-react';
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
import { Select } from '@/components/forms';
import type { AdminCardResponse, PageResponse } from '@/types/api';
import type { CardType } from '@/types/enums';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDateTime, formatUsd } from '@/utils/formatters';

export function AdminCardsPage() {
  const [pageData, setPageData] = useState<PageResponse<AdminCardResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [cardType, setCardType] = useState<CardType | ''>('');
  const [selectedCard, setSelectedCard] = useState<AdminCardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCards = useCallback(async (targetPage: number, tier: CardType | '') => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminApi.getCards(targetPage, 10, tier);
      setPageData(response);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCards(page, cardType);
  }, [loadCards, page, cardType]);

  const columns: TableColumn<AdminCardResponse>[] = [
    {
      key: 'cardId',
      header: 'Card ID',
      render: (row) => <span className="font-mono font-medium">#{row.cardId}</span>,
    },
    {
      key: 'customerId',
      header: 'Customer',
      render: (row) => (
        <Link
          to={`/admin/customers/${row.customerId}`}
          onClick={(e) => e.stopPropagation()}
          className="font-mono text-xs font-medium text-[#1D4ED8] hover:underline"
        >
          Customer #{row.customerId}
        </Link>
      ),
    },
    {
      key: 'cardType',
      header: 'Tier',
      render: (row) => <span className="font-mono font-semibold">{row.cardType}</span>,
    },
    {
      key: 'masked',
      header: 'Masked Number',
      render: (row) => <span className="font-mono text-xs">{row.cardNumberMasked}</span>,
    },
    {
      key: 'limit',
      header: 'Limit',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums">
          {formatUsd(row.creditLimit)} {row.currency}
        </span>
      ),
    },
    {
      key: 'pin',
      header: 'PIN Status',
      render: (row) => (
        <Badge variant={row.isPinChanged ? 'success' : 'warning'} dot>
          {row.isPinChanged ? 'Configured' : 'Awaiting Setup'}
        </Badge>
      ),
    },
    {
      key: 'issuedAt',
      header: 'Issued',
      render: (row) => <span className="text-xs text-[#64748B]">{formatDateTime(row.issuedAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Monitoring"
        title="Issued Cards"
        description="Monitor issued credit cards with masked numbers. PIN data is never exposed."
        actions={
          <div className="w-44">
            <Select
              value={cardType}
              aria-label="Filter by card tier"
              onChange={(e) => {
                setPage(0);
                setCardType(e.target.value as CardType | '');
              }}
              options={[
                { value: '', label: 'All Card Tiers' },
                { value: 'PLATINUM', label: 'PLATINUM' },
                { value: 'GOLD', label: 'GOLD' },
                { value: 'VISA', label: 'VISA' },
              ]}
            />
          </div>
        }
      />

      {loading ? (
        <LoadingState variant="skeleton" rows={5} />
      ) : error || !pageData ? (
        <ErrorState
          message={error || 'Unable to load cards.'}
          onRetry={() => loadCards(page, cardType)}
        />
      ) : pageData.content.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-5 w-5" />}
          title="No issued cards found"
          description="No cards matched the selected tier filter."
        />
      ) : (
        <div className="space-y-4">
          <Table
            columns={columns}
            data={pageData.content}
            rowKey={(row) => row.cardId}
            onRowClick={(row) => setSelectedCard(row)}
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
        open={Boolean(selectedCard)}
        onClose={() => setSelectedCard(null)}
        title={selectedCard ? `Card #${selectedCard.cardId} (${selectedCard.cardType})` : ''}
        description="Read-only masked card summary."
        footer={
          <Button variant="outline" size="sm" onClick={() => setSelectedCard(null)}>
            Close
          </Button>
        }
      >
        {selectedCard && (
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#64748B]">Masked Number</dt>
              <dd className="mt-0.5 font-mono font-semibold">{selectedCard.cardNumberMasked}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Credit Limit</dt>
              <dd className="mt-0.5 font-mono font-semibold">
                {formatUsd(selectedCard.creditLimit)} {selectedCard.currency}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Customer ID</dt>
              <dd className="mt-0.5 font-mono">#{selectedCard.customerId}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Application ID</dt>
              <dd className="mt-0.5 font-mono">#{selectedCard.applicationId}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">PIN Status</dt>
              <dd className="mt-0.5">
                {selectedCard.isPinChanged ? 'PIN Configured' : 'PIN Setup Required'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Issued At</dt>
              <dd className="mt-0.5 text-xs">{formatDateTime(selectedCard.issuedAt)}</dd>
            </div>
          </dl>
        )}
      </Modal>
    </div>
  );
}
