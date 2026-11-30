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
  jest
    .spyOn(apiService, 'getBundle')
    .mockResolvedValue({
      success: true,
      data: { item: { id: 23, title: 'Saved' } },
    } as Awaited<ReturnType<typeof apiService.getBundle>>);
  try {
    const { result } = renderHook(() => useCampaignBundlePages('token', 23));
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
