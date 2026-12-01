import type { MockedFunction } from 'jest-mock';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, jest } from '@jest/globals';
import { useBundles } from './useBundles';
import { getBundlesCopy } from '../translations';
import bundlesApi from '../api';

jest.mock('../../../hooks/useAuth', () => ({
  useAuth: () => ({ accessToken: 'token' }),
}));
jest.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));
jest.mock('../api');
const list = bundlesApi.list as MockedFunction<typeof bundlesApi.list>;
afterEach(() => {
  jest.resetAllMocks();
});

const response = (page: number) =>
  ({
    success: true,
    data: {
      items: Array.from({ length: page === 3 ? 3 : 10 }, (_, index) => {
        const id = (page - 1) * 10 + index + 1;
        return {
          id,
          title: `Bundle ${id}`,
          target_customer_name: id <= 10 ? 'Alice' : 'Bob',
        };
      }),
      pagination: { page, limit: 10, total_pages: 3, total_items: 23 },
    },
  }) as Awaited<ReturnType<typeof bundlesApi.list>>;

it('filters the complete dataset before paginating and keeps all customer choices', async () => {
  list.mockImplementation(async ({ page }) => response(page));
  const copy = getBundlesCopy('en');
  const { result } = renderHook(() => useBundles({ copy }));
  await waitFor(() => expect(result.current.totalItems).toBe(23));
  expect(list.mock.calls.map(([params]) => params.page)).toEqual([1, 2, 3]);
  expect(result.current.customerOptions).toEqual(['Alice', 'Bob']);
  act(() => {
    result.current.setCustomerFilter('Bob');
    result.current.setPage(1);
  });
  expect(result.current.totalItems).toBe(13);
  expect(result.current.totalPages).toBe(2);
  expect(result.current.items.map(item => item.id)).toEqual([
    11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
  ]);
  act(() => result.current.setPage(2));
  expect(result.current.items.map(item => item.id)).toEqual([21, 22, 23]);
  expect(result.current.customerOptions).toEqual(['Alice', 'Bob']);
  act(() => {
    result.current.setTitleFilter('23');
    result.current.setPage(1);
  });
  await waitFor(() => expect(result.current.totalItems).toBe(1));
  expect(result.current.items[0].id).toBe(23);
  expect(list).toHaveBeenCalledTimes(3);
});

it('does not expose an incomplete dataset when a later page fails and retries from page one', async () => {
  list
    .mockResolvedValueOnce(response(1))
    .mockRejectedValueOnce(new Error('offline'));
  const copy = getBundlesCopy('en');
  const { result } = renderHook(() => useBundles({ copy }));
  await waitFor(() => expect(result.current.error).toBe('offline'));
  expect(result.current.items).toEqual([]);
  expect(result.current.customerOptions).toEqual([]);
  list.mockImplementation(async ({ page }) => response(page));
  await act(async () => result.current.retry());
  expect(result.current.totalItems).toBe(23);
  expect(result.current.error).toBeNull();
});
