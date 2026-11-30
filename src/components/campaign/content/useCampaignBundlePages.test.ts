import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it, jest } from '@jest/globals';
import { apiService } from '../../../services/api';
import { useCampaignBundlePages } from './useCampaignBundlePages';

it('loads ten at a time, retries a failed page, and restores an older selection', async () => {
  let fail = true;
  const list = jest
    .spyOn(apiService, 'listBundles')
    .mockImplementation(async ({ page }) => {
      if (page === 2 && fail) {
        fail = false;
        throw new Error('offline');
      }
      const items = Array.from({ length: page === 3 ? 3 : 10 }, (_, i) => ({
        id: (page - 1) * 10 + i + 1,
      }));
      return {
        success: true,
        data: { items, pagination: { total_pages: 3 } },
      } as Awaited<ReturnType<typeof apiService.listBundles>>;
    });
  jest.spyOn(apiService, 'getBundle').mockResolvedValue({
    success: true,
    data: { item: { id: 23, title: 'Saved' } },
  } as Awaited<ReturnType<typeof apiService.getBundle>>);
  try {
    const { result } = renderHook(() => useCampaignBundlePages('token', 23));
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 310));
    });
    await waitFor(() => expect(result.current.selected?.label).toBe('Saved'));
    expect(result.current.options).toHaveLength(10);
    await act(() => result.current.load());
    expect(result.current.failed).toBe(true);
    await act(async () => {
      await Promise.all([result.current.load(), result.current.load()]);
    });
    expect(result.current.options).toHaveLength(20);
    await act(() => result.current.load());
    await act(() => result.current.load());
    expect(result.current.options).toHaveLength(23);
    expect(list.mock.calls.map(([params]) => params)).toEqual(
      [1, 2, 2, 3].map(page => ({ page, limit: 10 }))
    );
  } finally {
    jest.restoreAllMocks();
  }
});

it('sends partial title searches to the server and paginates with the same title', async () => {
  const list = jest.spyOn(apiService, 'listBundles').mockImplementation(
    async ({ page, title }) =>
      ({
        success: true,
        message: 'ok',
        data: {
          items: [{ id: page, title: `${title} ${page}` }],
          pagination: { total_pages: 2 },
        },
      }) as Awaited<ReturnType<typeof apiService.listBundles>>
  );
  try {
    const { result } = renderHook(() =>
      useCampaignBundlePages('token', null, 'pha')
    );
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 310));
    });
    expect(list.mock.calls[0][0]).toEqual({ page: 1, limit: 10, title: 'pha' });
    await act(async () => result.current.load());
    expect(list.mock.calls[1][0]).toEqual({ page: 2, limit: 10, title: 'pha' });
    expect(result.current.options.map(option => option.label)).toEqual([
      'pha 1',
      'pha 2',
    ]);
  } finally {
    jest.restoreAllMocks();
  }
});

it('clearing search resets pagination and loads the unfiltered first page', async () => {
  const list = jest.spyOn(apiService, 'listBundles').mockImplementation(
    async ({ page, title }) =>
      ({
        success: true,
        message: 'ok',
        data: {
          items: [{ id: page, title: title || 'All' }],
          pagination: { total_pages: 2 },
        },
      }) as Awaited<ReturnType<typeof apiService.listBundles>>
  );
  try {
    const { result, rerender } = renderHook(
      ({ term }) => useCampaignBundlePages('token', null, term),
      { initialProps: { term: 'alpha' } }
    );
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 310));
    });
    await act(async () => result.current.load());
    rerender({ term: '' });
    expect(result.current.options).toEqual([]);
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 310));
    });
    expect(list.mock.calls[2][0]).toEqual({ page: 1, limit: 10 });
    expect(result.current.options[0].label).toBe('All');
  } finally {
    jest.restoreAllMocks();
  }
});

it('ignores an in-flight response after the search term changes', async () => {
  let resolveFirst!: (
    value: Awaited<ReturnType<typeof apiService.listBundles>>
  ) => void;
  const list = jest
    .spyOn(apiService, 'listBundles')
    .mockImplementation(({ title }) =>
      title === 'old'
        ? new Promise(resolve => {
            resolveFirst = resolve;
          })
        : Promise.resolve({
            success: true,
            message: 'ok',
            data: {
              items: [{ id: 2, title: 'New result' }],
              pagination: { total_pages: 1 },
            },
          } as Awaited<ReturnType<typeof apiService.listBundles>>)
    );
  try {
    const { result, rerender } = renderHook(
      ({ term }) => useCampaignBundlePages('token', null, term),
      { initialProps: { term: 'old' } }
    );
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 310));
    });
    rerender({ term: 'new' });
    await act(async () => {
      resolveFirst({
        success: true,
        message: 'ok',
        data: {
          items: [{ id: 1, title: 'Old result' }],
          pagination: { total_pages: 1 },
        },
      } as Awaited<ReturnType<typeof apiService.listBundles>>);
    });
    expect(result.current.options).toEqual([]);
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 310));
    });
    expect(list.mock.calls[1][0]).toEqual({ page: 1, limit: 10, title: 'new' });
    expect(result.current.options[0].label).toBe('New result');
  } finally {
    jest.restoreAllMocks();
  }
});

it('keeps a saved selection available when it is outside the search results', async () => {
  jest.spyOn(apiService, 'listBundles').mockResolvedValue({
    success: true,
    data: {
      items: [{ id: 1, title: 'Search match' }],
      pagination: { total_pages: 1 },
    },
  } as Awaited<ReturnType<typeof apiService.listBundles>>);
  jest.spyOn(apiService, 'getBundle').mockResolvedValue({
    success: true,
    data: { item: { id: 23, title: 'Saved selection' } },
  } as Awaited<ReturnType<typeof apiService.getBundle>>);
  try {
    const { result } = renderHook(() =>
      useCampaignBundlePages('token', 23, 'search')
    );
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 310));
    });
    await waitFor(() =>
      expect(result.current.selected?.label).toBe('Saved selection')
    );
    expect(result.current.options.map(option => option.label)).toEqual([
      'Search match',
    ]);
  } finally {
    jest.restoreAllMocks();
  }
});
