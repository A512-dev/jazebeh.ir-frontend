import React from 'react';
import { afterEach, beforeEach, expect, it, jest } from '@jest/globals';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import apiService from '../../../services/api';
import { TransactionHistoryItem } from '../../../types/payments';
import { getWalletCopy } from '../translations';
import HistoryTable from './HistoryTable';

const mockShowError = jest.fn();
const mockShowSuccess = jest.fn();
const mockDownloadBlob = jest.fn();

jest.mock('../../../hooks/useToast', () => ({
  useToast: () => ({ showError: mockShowError, showSuccess: mockShowSuccess }),
}));
jest.mock('../../../hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('../utils/download', () => ({
  downloadBlob: (...args: unknown[]) => mockDownloadBlob(...args),
}));

const transaction = (
  overrides: Partial<TransactionHistoryItem> = {}
): TransactionHistoryItem => ({
  uuid: 'transaction-uuid',
  status: 'completed',
  amount: 250,
  customer_credit: 0,
  agency_share_with_tax: 0,
  refund: 0,
  currency: 'IRR',
  operation: 'Wallet Recharge',
  source: 'payment_gateway',
  datetime: '2026-05-01T00:00:00Z',
  balance_before: {},
  balance_after: {},
  ...overrides,
});

const defaultProps = (items: TransactionHistoryItem[]) => ({
  items,
  loading: false,
  error: null,
  page: 1,
  hasNext: false,
  accessToken: 'token',
  language: 'en',
  currencyLabel: 'Toman',
  formatDatetime: () => 'date',
  onNext: jest.fn(),
  onPrev: jest.fn(),
  onRefresh: jest.fn<void | Promise<void>, []>(() => undefined),
  onViewInvoice: jest.fn(),
  copy: getWalletCopy('en'),
});

beforeEach(() => {
  jest.clearAllMocks();
});

afterEach(() => {
  jest.restoreAllMocks();
});

it('keeps file download behavior when a file invoice is available', async () => {
  const file = new Blob(['invoice'], { type: 'application/pdf' });
  const download = jest
    .spyOn(apiService, 'downloadMultimedia')
    .mockResolvedValue({
      success: true,
      message: 'ok',
      blob: file,
      filename: 'invoice.pdf',
    });
  const props = defaultProps([
    transaction({ customer_invoice_uuid: 'file-uuid' }),
  ]);
  render(<HistoryTable {...props} />);

  fireEvent.click(screen.getByRole('button', { name: 'Download invoice' }));
  await waitFor(() => expect(download).toHaveBeenCalledWith('file-uuid'));
  expect(mockDownloadBlob).toHaveBeenCalledWith(file, 'invoice.pdf');
  expect(props.onViewInvoice).not.toHaveBeenCalled();
});

it('opens structured invoices using the transaction UUID', () => {
  const props = defaultProps([transaction({ transaction_invoice_id: 731 })]);
  const download = jest.spyOn(apiService, 'downloadMultimedia');
  const notify = jest.spyOn(apiService, 'notifyInvoiceIssueRequest');
  render(<HistoryTable {...props} />);

  const button = screen.getByRole('button', { name: 'View invoice' });
  expect(screen.getByTitle('View invoice')).toBeTruthy();
  fireEvent.click(button);

  expect(props.onViewInvoice).toHaveBeenCalledWith('transaction-uuid');
  expect(download).not.toHaveBeenCalled();
  expect(notify).not.toHaveBeenCalled();
});

it('updates the invoice action when refreshed history adds a structured invoice', () => {
  const notify = jest.spyOn(apiService, 'notifyInvoiceIssueRequest');
  const props = defaultProps([transaction()]);
  const { rerender } = render(<HistoryTable {...props} />);

  expect(
    screen.getByRole('button', { name: 'Notify invoice issuer' })
  ).toBeTruthy();
  rerender(
    <HistoryTable
      {...props}
      items={[transaction({ transaction_invoice_id: 731 })]}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: 'View invoice' }));
  expect(props.onViewInvoice).toHaveBeenCalledWith('transaction-uuid');
  expect(notify).not.toHaveBeenCalled();
});

it('keeps the existing invoice issuance action when neither invoice exists', async () => {
  const notify = jest
    .spyOn(apiService, 'notifyInvoiceIssueRequest')
    .mockResolvedValue({ success: true, message: 'ok' });
  render(<HistoryTable {...defaultProps([transaction()])} />);

  fireEvent.click(
    screen.getByRole('button', { name: 'Notify invoice issuer' })
  );
  await waitFor(() =>
    expect(notify).toHaveBeenCalledWith({
      transaction_uuid: 'transaction-uuid',
    })
  );
  expect(mockShowSuccess).toHaveBeenCalledWith(
    getWalletCopy('en').invoiceNotifySuccess
  );
});

it('prioritizes file download when both invoice fields exist', async () => {
  const download = jest
    .spyOn(apiService, 'downloadMultimedia')
    .mockResolvedValue({
      success: true,
      message: 'ok',
      blob: new Blob(['invoice']),
    });
  const notify = jest.spyOn(apiService, 'notifyInvoiceIssueRequest');
  const props = defaultProps([
    transaction({
      customer_invoice_uuid: 'file-uuid',
      transaction_invoice_id: 731,
    }),
  ]);
  render(<HistoryTable {...props} />);

  fireEvent.click(screen.getByRole('button', { name: 'Download invoice' }));
  await waitFor(() => expect(download).toHaveBeenCalledWith('file-uuid'));
  expect(notify).not.toHaveBeenCalled();
  expect(props.onViewInvoice).not.toHaveBeenCalled();
});

it('keeps invoice actions unavailable for credit, agency share, and refund rows', () => {
  render(
    <HistoryTable
      {...defaultProps([
        transaction({ amount: 0, customer_credit: 100 }),
        transaction({
          uuid: 'agency-share',
          amount: 0,
          agency_share_with_tax: 200,
        }),
        transaction({ uuid: 'refund', amount: 0, refund: 300 }),
      ])}
    />
  );

  expect(screen.queryByRole('button', { name: 'View invoice' })).toBeNull();
  expect(
    screen.queryByRole('button', { name: 'Notify invoice issuer' })
  ).toBeNull();
  const rows = screen.getAllByRole('row').slice(1);
  expect(rows).toHaveLength(3);
  for (const row of rows) {
    expect(within(row).getAllByText('-').length).toBeGreaterThan(0);
  }
});

it('prevents duplicate invoice issuance while a request is pending', async () => {
  let resolveRequest!: (value: { success: boolean; message: string }) => void;
  const notify = jest
    .spyOn(apiService, 'notifyInvoiceIssueRequest')
    .mockReturnValue(
      new Promise(resolve => {
        resolveRequest = resolve;
      })
    );
  render(<HistoryTable {...defaultProps([transaction()])} />);

  const button = screen.getByRole('button', {
    name: 'Notify invoice issuer',
  });
  fireEvent.click(button);
  fireEvent.click(button);
  expect(notify).toHaveBeenCalledTimes(1);

  resolveRequest({ success: true, message: 'ok' });
  await waitFor(() =>
    expect(mockShowSuccess).toHaveBeenCalledWith(
      getWalletCopy('en').invoiceNotifySuccess
    )
  );
});

it.each(['CONFLICT_ERROR', 'INVOICE_ALREADY_ASSIGNED'])(
  'shows conflict feedback and refreshes history for %s',
  async errorCode => {
    const refresh = jest.fn<void | Promise<void>, []>(() => undefined);
    jest.spyOn(apiService, 'notifyInvoiceIssueRequest').mockResolvedValue({
      success: false,
      message: 'invoice conflict',
      error: { code: errorCode },
    });
    render(
      <HistoryTable {...defaultProps([transaction()])} onRefresh={refresh} />
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Notify invoice issuer' })
    );
    await waitFor(() =>
      expect(mockShowError).toHaveBeenCalledWith(
        getWalletCopy('en').invoiceErrors.alreadyAssigned
      )
    );
    expect(refresh).toHaveBeenCalledTimes(1);
  }
);

it('preserves cooldown feedback without refreshing history', async () => {
  const refresh = jest.fn<void | Promise<void>, []>(() => undefined);
  jest.spyOn(apiService, 'notifyInvoiceIssueRequest').mockResolvedValue({
    success: false,
    message: 'rate limited',
    error: { code: 'INVOICE_ISSUE_REQUEST_RATE_LIMITED' },
  });
  render(
    <HistoryTable {...defaultProps([transaction()])} onRefresh={refresh} />
  );

  fireEvent.click(
    screen.getByRole('button', { name: 'Notify invoice issuer' })
  );
  await waitFor(() =>
    expect(mockShowError).toHaveBeenCalledWith(
      getWalletCopy('en').invoiceErrors.rateLimited
    )
  );
  expect(refresh).not.toHaveBeenCalled();
});
