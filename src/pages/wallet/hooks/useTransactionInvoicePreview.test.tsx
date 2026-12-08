import { act, renderHook } from '@testing-library/react';
import { expect, it, jest } from '@jest/globals';
import apiService, { ApiResponse } from '../../../services/api';
import { TransactionInvoice } from '../../../types/payments';
import { useTransactionInvoicePreview } from './useTransactionInvoicePreview';

const savedInvoice = (invoiceNumber: number): TransactionInvoice => ({
  id: invoiceNumber,
  invoice_number: invoiceNumber,
  transaction_uuid: 'transaction-uuid',
  created_at: '2026-05-01T00:00:00Z',
  updated_at: '2026-05-01T00:00:00Z',
  items: [],
});

const success = (
  invoice: TransactionInvoice
): ApiResponse<TransactionInvoice> => ({
  success: true,
  message: 'ok',
  data: invoice,
});

const failure = (code: string): ApiResponse<TransactionInvoice> => ({
  success: false,
  message: code,
  error: { code },
});

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => {
    resolve = done;
  });
  return { promise, resolve };
};

it('fetches fresh saved values each time the preview is opened', async () => {
  const request = jest
    .spyOn(apiService, 'getTransactionInvoice')
    .mockResolvedValueOnce(success(savedInvoice(1)))
    .mockResolvedValueOnce(success(savedInvoice(2)));
  const { result } = renderHook(() =>
    useTransactionInvoicePreview('token', jest.fn())
  );

  await act(async () => result.current.open('transaction-uuid'));
  expect(result.current.state).toMatchObject({
    status: 'ready',
    invoice: { invoice_number: 1 },
  });

  act(() => result.current.close());
  act(() => result.current.open('transaction-uuid'));
  await act(async () => Promise.resolve());

  expect(request).toHaveBeenCalledTimes(2);
  expect(result.current.state).toMatchObject({
    status: 'ready',
    invoice: { invoice_number: 2 },
  });
});

it('ignores duplicate opens and prevents a superseded response from winning', async () => {
  const first = deferred<ApiResponse<TransactionInvoice>>();
  const second = deferred<ApiResponse<TransactionInvoice>>();
  const request = jest
    .spyOn(apiService, 'getTransactionInvoice')
    .mockImplementation((uuid, options) =>
      uuid === 'first' ? first.promise : second.promise
    );
  const { result } = renderHook(() =>
    useTransactionInvoicePreview('token', jest.fn())
  );

  act(() => result.current.open('first'));
  const firstSignal = request.mock.calls[0]?.[1]?.signal;
  act(() => result.current.open('first'));
  expect(request).toHaveBeenCalledTimes(1);

  act(() => result.current.open('second'));
  expect(request).toHaveBeenCalledTimes(2);
  expect(firstSignal?.aborted).toBe(true);

  await act(async () => {
    first.resolve(success(savedInvoice(1)));
    await first.promise;
  });
  expect(result.current.state).toMatchObject({
    status: 'loading',
    transactionUuid: 'second',
  });

  await act(async () => second.resolve(success(savedInvoice(2))));
  expect(result.current.state).toMatchObject({
    status: 'ready',
    transactionUuid: 'second',
    invoice: { invoice_number: 2 },
  });
});

it('aborts a pending request when closed and ignores its later response', async () => {
  const pending = deferred<ApiResponse<TransactionInvoice>>();
  const request = jest
    .spyOn(apiService, 'getTransactionInvoice')
    .mockReturnValue(pending.promise);
  const { result } = renderHook(() =>
    useTransactionInvoicePreview('token', jest.fn())
  );

  act(() => result.current.open('transaction-uuid'));
  const signal = request.mock.calls[0]?.[1]?.signal;
  act(() => result.current.close());
  expect(signal?.aborted).toBe(true);

  await act(async () => pending.resolve(success(savedInvoice(9))));
  expect(result.current.state).toEqual({ status: 'closed' });
});

it('retries a temporary failure with a fresh request', async () => {
  const request = jest
    .spyOn(apiService, 'getTransactionInvoice')
    .mockResolvedValueOnce(failure('NETWORK_ERROR'))
    .mockResolvedValueOnce(success(savedInvoice(4)));
  const { result } = renderHook(() =>
    useTransactionInvoicePreview('token', jest.fn())
  );

  await act(async () => result.current.open('transaction-uuid'));
  expect(result.current.state).toMatchObject({
    status: 'error',
    kind: 'load-failed',
  });

  await act(async () => result.current.retry());
  expect(request).toHaveBeenCalledTimes(2);
  expect(result.current.state).toMatchObject({
    status: 'ready',
    invoice: { invoice_number: 4 },
  });
});

it('closes and aborts when authentication changes', async () => {
  const pending = deferred<ApiResponse<TransactionInvoice>>();
  const request = jest
    .spyOn(apiService, 'getTransactionInvoice')
    .mockReturnValue(pending.promise);
  const { result, rerender } = renderHook(
    ({ token }) => useTransactionInvoicePreview(token, jest.fn()),
    { initialProps: { token: 'token-one' as string | null } }
  );

  act(() => result.current.open('transaction-uuid'));
  const signal = request.mock.calls[0]?.[1]?.signal;
  rerender({ token: 'token-two' });

  expect(signal?.aborted).toBe(true);
  expect(result.current.state).toEqual({ status: 'closed' });
  await act(async () => pending.resolve(success(savedInvoice(5))));
  expect(result.current.state).toEqual({ status: 'closed' });
});

it('aborts the active request on unmount', () => {
  const pending = deferred<ApiResponse<TransactionInvoice>>();
  const request = jest
    .spyOn(apiService, 'getTransactionInvoice')
    .mockReturnValue(pending.promise);
  const { result, unmount } = renderHook(() =>
    useTransactionInvoicePreview('token', jest.fn())
  );

  act(() => result.current.open('transaction-uuid'));
  const signal = request.mock.calls[0]?.[1]?.signal;
  unmount();

  expect(signal?.aborted).toBe(true);
});

it('refreshes history when an invoice is unavailable and closes on unauthorized errors', async () => {
  const refreshHistory = jest.fn(() => undefined);
  const request = jest
    .spyOn(apiService, 'getTransactionInvoice')
    .mockResolvedValueOnce(failure('TRANSACTION_INVOICE_NOT_FOUND'))
    .mockResolvedValueOnce(failure('UNAUTHORIZED'));
  const { result } = renderHook(() =>
    useTransactionInvoicePreview('token', refreshHistory)
  );

  await act(async () => result.current.open('missing'));
  expect(result.current.state).toMatchObject({
    status: 'error',
    kind: 'unavailable',
  });
  expect(refreshHistory).toHaveBeenCalledTimes(1);

  act(() => result.current.open('unauthorized'));
  await act(async () => Promise.resolve());
  expect(request).toHaveBeenCalledTimes(2);
  expect(result.current.state).toEqual({ status: 'closed' });
});
