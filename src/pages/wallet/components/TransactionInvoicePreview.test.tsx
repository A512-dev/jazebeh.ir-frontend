import React from 'react';
import { beforeEach, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import * as invoiceDocument from '../../../utils/invoiceDocument/openInvoiceDocument';
import { getWalletCopy } from '../translations';
import TransactionInvoicePreview from './TransactionInvoicePreview';
import { PreviewState } from '../hooks/useTransactionInvoicePreview';

const copy = getWalletCopy('en').invoicePreview;

const invoice = {
  id: 1,
  invoice_number: 17,
  transaction_uuid: 'transaction-uuid',
  invoice_date: '1405-02-03',
  buyer_name: 'Saved buyer',
  created_at: '2026-05-01T00:00:00Z',
  updated_at: '2026-05-01T00:00:00Z',
  items: [],
};

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

it('renders the saved invoice and opens a standalone copy only on button click', () => {
  const openDocument = jest
    .spyOn(invoiceDocument, 'openInvoiceDocument')
    .mockImplementation(() => {});
  const state: PreviewState = {
    status: 'ready',
    transactionUuid: 'transaction-uuid',
    invoice,
  };

  render(
    <TransactionInvoicePreview
      state={state}
      language='en'
      copy={copy}
      onClose={jest.fn()}
      onRetry={jest.fn()}
    />
  );

  expect(screen.getByText('Saved buyer')).toBeTruthy();
  expect(openDocument).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: copy.openInvoice }));
  expect(openDocument).toHaveBeenCalledTimes(1);
  const [source, title, printLabel, blockedMessage] =
    openDocument.mock.calls[0]!;
  expect(source.textContent).toContain('Saved buyer');
  expect(title).toBe(copy.documentTitle);
  expect(printLabel).toBe(copy.print);
  expect(blockedMessage).toBe(copy.blockedPopup);
});

it('keeps Close available while loading', () => {
  const onClose = jest.fn();
  render(
    <TransactionInvoicePreview
      state={{ status: 'loading', transactionUuid: 'transaction-uuid' }}
      language='fa'
      copy={getWalletCopy('fa').invoicePreview}
      onClose={onClose}
      onRetry={jest.fn()}
    />
  );

  expect(screen.getByRole('status').textContent).toBe(
    getWalletCopy('fa').invoicePreview.loading
  );
  fireEvent.click(
    screen.getAllByRole('button', {
      name: getWalletCopy('fa').invoicePreview.close,
    })[0]
  );
  expect(onClose).toHaveBeenCalledTimes(1);
});

it('offers Retry only for temporary load failures', () => {
  const onRetry = jest.fn();
  const { rerender } = render(
    <TransactionInvoicePreview
      state={{
        status: 'error',
        transactionUuid: 'transaction-uuid',
        kind: 'forbidden',
      }}
      language='en'
      copy={copy}
      onClose={jest.fn()}
      onRetry={onRetry}
    />
  );

  expect(screen.getByRole('alert').textContent).toBe(copy.forbidden);
  expect(screen.queryByRole('button', { name: copy.retry })).toBeNull();

  rerender(
    <TransactionInvoicePreview
      state={{
        status: 'error',
        transactionUuid: 'transaction-uuid',
        kind: 'load-failed',
      }}
      language='en'
      copy={copy}
      onClose={jest.fn()}
      onRetry={onRetry}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: copy.retry }));
  expect(onRetry).toHaveBeenCalledTimes(1);
});
