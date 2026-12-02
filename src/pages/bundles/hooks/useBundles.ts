import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { useLanguage } from '../../../hooks/useLanguage';
import apiService from '../../../services/api';
import { getApiErrorMessage } from '../../../utils/errorHandler';
import { BundleListItem } from '../../../types/bundle';
import bundlesApi from '../api';
import { BundlesCopy } from '../translations';
import { getBundleTargetCustomerName } from '../utils';

interface UseBundlesOptions {
  copy: BundlesCopy;
}

const buildCustomerOptions = (bundles: BundleListItem[]): string[] => {
  const seen = new Map<string, string>();
  bundles.forEach(bundle => {
    const name = getBundleTargetCustomerName(bundle);
    const key = name.toLowerCase();
    if (name && !seen.has(key)) {
      seen.set(key, name);
    }
  });
  return Array.from(seen.values());
};

export const useBundles = ({ copy }: UseBundlesOptions) => {
  const { accessToken } = useAuth();
  const { language } = useLanguage();
  const [items, setItems] = useState<BundleListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [titleFilter, setTitleFilter] = useState('');
  const [debouncedTitleFilter, setDebouncedTitleFilter] = useState('');
  const [customerFilter, setCustomerFilter] = useState('');
  const requestIdRef = useRef(0);
  const requestAbortRef = useRef<AbortController | null>(null);

  const fetchBundles = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    requestAbortRef.current?.abort();
    const controller = new AbortController();
    requestAbortRef.current = controller;
    if (!accessToken) {
      setItems([]);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    setItems([]);
    try {
      apiService.setAccessToken(accessToken);
      // Customer filtering is unavailable on the API. Collect every page
      // before filtering so options, totals and pagination share one dataset.
      const bundles = new Map<number, BundleListItem>();
      let nextPage = 1;
      let totalPages = 1;
      do {
        const response = await bundlesApi.list(
          { page: nextPage, limit: 100 },
          controller.signal
        );
        if (requestId !== requestIdRef.current) return;
        if (!response.success || !response.data) {
          throw new Error(
            getApiErrorMessage(response, language, copy.messages.listLoadFailed)
          );
        }
        for (const item of response.data.items || [])
          bundles.set(item.id, item);
        totalPages = Math.max(response.data.pagination.total_pages || 1, 1);
        nextPage += 1;
      } while (nextPage <= totalPages);
      setItems(Array.from(bundles.values()));
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setItems([]);
      setError(
        err instanceof Error ? err.message : copy.messages.listLoadFailed
      );
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, [accessToken, copy.messages.listLoadFailed, language]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedTitleFilter(titleFilter);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [titleFilter]);

  useEffect(() => {
    void fetchBundles();
    return () => {
      requestIdRef.current += 1;
      requestAbortRef.current?.abort();
    };
  }, [fetchBundles]);

  const filteredItems = useMemo(() => {
    const customer = customerFilter.trim().toLowerCase();
    const title = debouncedTitleFilter.trim().toLowerCase();
    return items.filter(
      bundle =>
        (!customer ||
          getBundleTargetCustomerName(bundle).toLowerCase() === customer) &&
        (!title || bundle.title.toLowerCase().includes(title))
    );
  }, [customerFilter, debouncedTitleFilter, items]);
  const customerOptions = useMemo(() => buildCustomerOptions(items), [items]);

  const clearFilters = useCallback(() => {
    setTitleFilter('');
    setCustomerFilter('');
    setPage(1);
  }, []);

  const totalItems = filteredItems.length;
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);
  const currentPage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice(
    (currentPage - 1) * limit,
    currentPage * limit
  );

  return {
    items: pageItems,
    loading,
    error,
    page: currentPage,
    limit,
    titleFilter,
    customerFilter,
    customerOptions,
    totalItems,
    totalPages,
    setPage,
    setLimit,
    setTitleFilter,
    setCustomerFilter,
    clearFilters,
    retry: fetchBundles,
  };
};
