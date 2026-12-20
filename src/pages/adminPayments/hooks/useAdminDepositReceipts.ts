import { useCallback, useEffect, useRef, useState } from 'react';
import { adminPaymentsApi } from '../api';
import {
  AdminListDepositReceiptsParams,
  DepositReceiptItem,
} from '../../../types/payments';

const PAGE_SIZE = 10;

export const useAdminDepositReceipts = (
  initialParams: AdminListDepositReceiptsParams = {}
) => {
  const [items, setItems] = useState<DepositReceiptItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const paramsRef = useRef<AdminListDepositReceiptsParams>(initialParams);
  const requestIdRef = useRef(0);
  const loadingMoreRef = useRef(false);

  const fetchReceipts = useCallback(
    async (
      overrides?: AdminListDepositReceiptsParams,
      append = false
    ) => {
      if (overrides) paramsRef.current = { ...paramsRef.current, ...overrides };
      const requestedPage = append ? page + 1 : 1;
      if (append && (loadingMoreRef.current || page >= totalPages)) return;
      const requestId = ++requestIdRef.current;
      if (!append) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
      loadingMoreRef.current = append;
      append ? setLoadingMore(true) : setLoading(true);
      setError(null);
      try {
        const res = await adminPaymentsApi.listDepositReceipts({
          ...paramsRef.current,
          limit: undefined,
          offset: undefined,
          page: requestedPage,
          page_size: PAGE_SIZE,
        });
        if (requestId !== requestIdRef.current) return;
        if (!res.success || !res.data) {
          setError(res.message || 'Failed to load deposit receipts');
          if (!append) setItems([]);
        } else {
          const nextItems = res.data.items || [];
          setItems(current => (append ? [...current, ...nextItems] : nextItems));
          setPage(res.data.pagination?.page || requestedPage);
          setTotalPages(Math.max(res.data.pagination?.total_pages || 1, 1));
        }
      } catch (e) {
        if (requestId !== requestIdRef.current) return;
        setError(e instanceof Error ? e.message : 'Network error');
      } finally {
        if (requestId === requestIdRef.current) {
          loadingMoreRef.current = false;
          append ? setLoadingMore(false) : setLoading(false);
        }
      }
    },
    [page, totalPages]
  );

  useEffect(() => {
    void fetchReceipts();
  }, []); // Initial page only.

  const refresh = useCallback(
    (overrides?: AdminListDepositReceiptsParams) => {
      setPage(1);
      setTotalPages(1);
      return fetchReceipts(overrides, false);
    },
    [fetchReceipts]
  );

  const loadNextPage = useCallback(
    () => fetchReceipts(undefined, true),
    [fetchReceipts]
  );

  return {
    items,
    loading,
    loadingMore,
    hasMore: page < totalPages,
    error,
    refresh,
    loadNextPage,
    params: paramsRef.current,
    mutateStatus: (uuid: string, status: string) =>
      setItems(prev =>
        prev.map(item => (item.uuid === uuid ? { ...item, status } : item))
      ),
  };
};

export type UseAdminDepositReceiptsReturn = ReturnType<
  typeof useAdminDepositReceipts
>;
