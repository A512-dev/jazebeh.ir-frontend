import { useCallback, useEffect, useState } from 'react';
import { apiService } from '../../../services/api';

export type BundleOption = {
  value: string;
  label: string;
  jobCategory: string;
  job: string;
};

let bundlesCacheVersion = 0;

export const resetBundlesCache = () => {
  bundlesCacheVersion += 1;
};

export const useBundles = (accessToken: string | null) => {
  const [bundleOptions, setBundleOptions] = useState<BundleOption[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(accessToken));
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!accessToken) {
      setBundleOptions([]);
      setIsLoading(false);
      setError(null);
      setHasMore(false);
      setPage(1);
      return;
    }

    apiService.setAccessToken(accessToken);
    let isActive = true;
    const cacheVersion = bundlesCacheVersion;

    setIsLoading(true);
    setError(null);
    const loadPage = async (requestedPage: number) => {
      try {
        const response = await apiService.listBundles({
          page: requestedPage,
          limit: 10,
        });
        if (!response.success || !response.data) throw new Error(
          response.error?.code || response.message || 'FETCH_FAILED'
        );
        const options = (response.data.items || []).map(item => ({
          value: String(item.id || ''),
          label: item.title || String(item.id || ''),
          jobCategory: item.job_category?.trim() || '-',
          job: item.job?.trim() || '-',
        })).filter(option => option.value);
        if (cacheVersion !== bundlesCacheVersion) return;
        if (!isActive) return;
        setBundleOptions(previous =>
          Array.from(
            new Map(
              [...previous, ...options].map(option => [option.value, option])
            ).values()
          )
        );
        const more = requestedPage < response.data.pagination.total_pages;
        setPage(more ? requestedPage + 1 : 0);
        setHasMore(more);
        setError(null);
      } catch (err: unknown) {
        if (!isActive) return;
        setError(err instanceof Error ? err.message : 'FETCH_FAILED');
        if (isActive) setIsLoading(false);
      }
      if (isActive) setIsLoading(false);
    };

    setPage(1);
    void loadPage(1);

    return () => {
      isActive = false;
    };
  }, [accessToken]);

  const loadMore = useCallback(async () => {
    if (!accessToken || isLoading || !hasMore || page < 2) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiService.listBundles({ page, limit: 10 });
      if (!response.success || !response.data) throw new Error(
        response.error?.code || response.message || 'FETCH_FAILED'
      );
      const options = (response.data.items || []).map(item => ({
        value: String(item.id || ''),
        label: item.title || String(item.id || ''),
        jobCategory: item.job_category?.trim() || '-',
        job: item.job?.trim() || '-',
      })).filter(option => option.value);
      setBundleOptions(previous =>
        Array.from(
          new Map(
            [...previous, ...options].map(option => [option.value, option])
          ).values()
        )
      );
      const more = page < response.data.pagination.total_pages;
      setPage(more ? page + 1 : 0);
      setHasMore(more);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'FETCH_FAILED');
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, hasMore, isLoading, page]);

  return { bundleOptions, isLoading, error, hasMore, loadMore };
};
