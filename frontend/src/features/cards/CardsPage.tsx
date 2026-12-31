import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, KeyRound } from 'lucide-react';
import { cardApi } from '@/api/cardApi';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Pagination,
} from '@/components/common';
import type { CardResponse, PageResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { formatDate, formatUsd } from '@/utils/formatters';

export function CardsPage() {
  const [pageData, setPageData] = useState<PageResponse<CardResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCards = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await cardApi.getCards(targetPage, 10);
      setPageData(response);
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCards(page);
  }, [loadCards, page]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Cards" title="My Credit Cards" />
        <LoadingState variant="skeleton" rows={4} />
      </div>
    );
  }

  if (error || !pageData) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Cards" title="My Credit Cards" />
        <ErrorState message={error || 'Unable to load cards.'} onRetry={() => loadCards(page)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Cards"
        title="My Credit Cards"
        description="View your issued simulated credit cards, credit limits, and PIN configuration status."
      />

      {pageData.content.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-5 w-5" />}
          title="No issued cards found"
          description="Submit an application to receive an automated card decision."
          action={
            <Link to="/apply">
              <Button size="sm">Apply for a Card</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            {pageData.content.map((card) => (
              <div
                key={card.cardId}
                className="flex flex-col justify-between rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs font-semibold text-[#1D4ED8]">
                        {card.cardType}
                      </span>
                      <p className="mt-1 font-mono text-lg font-semibold text-[#0F172A]">
                        {card.cardNumberMasked}
                      </p>
                    </div>
                    <Badge variant={card.isPinChanged ? 'success' : 'warning'} dot>
                      {card.isPinChanged ? 'PIN Configured' : 'PIN Setup Required'}
                    </Badge>
                  </div>

                  <dl className="grid grid-cols-2 gap-4 border-t border-[#E4E7EC] pt-4 text-sm">
                    <div>
                      <dt className="text-xs text-[#64748B]">Credit Limit</dt>
                      <dd className="mt-0.5 font-mono font-semibold text-[#0F172A] tabular-nums">
                        {formatUsd(card.creditLimit)} {card.currency}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#64748B]">Issued Date</dt>
                      <dd className="mt-0.5 text-[#0F172A]">{formatDate(card.issuedAt)}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#E4E7EC] pt-4">
                  <Link to={`/cards/${card.cardId}`}>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </Link>
                  {!card.isPinChanged && (
                    <Link to={`/cards/${card.cardId}/setup-pin`}>
                      <Button size="sm" leftIcon={<KeyRound className="h-3.5 w-3.5" />}>
                        Set Up PIN
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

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
