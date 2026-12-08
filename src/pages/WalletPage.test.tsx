import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, jest } from '@jest/globals';
import WalletPage from './WalletPage';
import apiService from '../services/api';

let mockLanguage = 'en';
jest.mock('../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: mockLanguage }),
}));
jest.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ accessToken: 'token', user: {} }),
}));
jest.mock('./wallet/hooks/useWalletBalance', () => ({
  useWalletBalance: () => ({ balances: {}, loading: false, error: null }),
}));
jest.mock('./wallet/hooks/useWalletHistory', () => ({
  useWalletHistory: () => ({
    items: [],
    page: 1,
    hasNext: false,
    loading: false,
    error: null,
    goNext: () => undefined,
    goPrev: () => undefined,
    refresh: () => undefined,
  }),
}));
jest.mock('./wallet/components/WalletHeader', () => () => null);
jest.mock('./wallet/components/BalanceSummary', () => () => null);
jest.mock(
  './wallet/components/HistoryTable',
  () =>
    ({
      onViewInvoice,
    }: {
      onViewInvoice: (transactionUuid: string) => void;
    }) => (
      <button onClick={() => onViewInvoice('selected-transaction-uuid')}>
        Open structured invoice
      </button>
    )
);
jest.mock(
  './wallet/components/PaymentSummaryModal',
  () =>
    ({ isOpen, onConfirm }: { isOpen: boolean; onConfirm: () => void }) =>
      isOpen ? <button onClick={onConfirm}>Confirm charge</button> : null
);

describe('wallet charge submission', () => {
  it('mounts the structured invoice preview in the history flow', async () => {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    const getInvoice = jest
      .spyOn(apiService, 'getTransactionInvoice')
      .mockResolvedValue({
        success: true,
        message: 'ok',
        data: {
          id: 1,
          invoice_number: 14,
          transaction_uuid: 'selected-transaction-uuid',
          buyer_name: 'Fresh structured invoice',
          created_at: '2026-05-01T00:00:00Z',
          updated_at: '2026-05-01T00:00:00Z',
          items: [],
        },
      });

    render(<WalletPage />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Open structured invoice' })
    );

    expect(await screen.findByText('Fresh structured invoice')).toBeTruthy();
    expect(getInvoice).toHaveBeenCalledWith(
      'selected-transaction-uuid',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
    jest.restoreAllMocks();
  });

  it('updates visible validation messages when the language changes', () => {
    mockLanguage = 'en';
    const { rerender } = render(<WalletPage />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '1151000' } });
    expect(
      screen.getByText('Amount must be a multiple of 10,000 Toman')
    ).toBeTruthy();
    mockLanguage = 'fa';
    rerender(<WalletPage />);
    expect(
      screen.getByText('مبلغ باید مضربی از ۱۰٬۰۰۰ تومان باشد')
    ).toBeTruthy();
    mockLanguage = 'en';
    rerender(<WalletPage />);
    expect(
      screen.getByText('Amount must be a multiple of 10,000 Toman')
    ).toBeTruthy();
  });

  it('offers and selects the larger recommended amounts in order', () => {
    render(<WalletPage />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    const amounts = [
      '100,000,000',
      '200,000,000',
      '500,000,000',
      '1,000,000,000',
      '2,000,000,000',
    ];
    const buttons = screen
      .getAllByRole('button')
      .filter(button =>
        amounts.some(amount => button.textContent === `${amount} Toman`)
      );
    expect(buttons.map(button => button.textContent)).toEqual(
      amounts.map(amount => `${amount} Toman`)
    );
    for (const [index, button] of buttons.entries()) {
      fireEvent.click(button);
      expect(input.value).toBe(amounts[index]);
    }
  });

  it('keeps an amount above the limit and shows a validation error', () => {
    render(<WalletPage />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '2000000001' } });
    expect(input.value).toBe('2,000,000,001');
    expect(
      screen.getByText('Amount must be at most 2,000,000,000 Toman')
    ).toBeTruthy();
    expect(
      (
        screen.getByRole('button', {
          name: 'Pay (Gateway)',
        }) as HTMLButtonElement
      ).disabled
    ).toBe(true);
    fireEvent.change(input, { target: { value: '99999999999999999999' } });
    expect(input.value).toBe('99,999,999,999,999,999,999');
    expect(
      screen.getByText('Amount must be at most 2,000,000,000 Toman')
    ).toBeTruthy();
  });

  it('explains the deposit increment while accepting the gateway increment', () => {
    render(<WalletPage />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '1150000' } });
    expect(screen.queryByText(/multiple of/)).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: 'Pay via Deposit Receipt' })
    );
    expect(
      screen.getByText('Deposit amount must be a multiple of 100,000 Toman')
    ).toBeTruthy();
    expect(
      (
        screen.getByRole('button', {
          name: 'Pay (Gateway)',
        }) as HTMLButtonElement
      ).disabled
    ).toBe(false);
    fireEvent.change(input, { target: { value: '1200000' } });
    expect(screen.queryByText(/multiple of/)).toBeNull();
  });

  it('sends a numeric amount with existing tax at the new maximum', async () => {
    const charge = jest
      .spyOn(apiService, 'startWalletCharge')
      .mockResolvedValue({ success: false, message: 'test error' });
    render(<WalletPage />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '2,000,000,000' } });
    expect(input.value).toBe('2,000,000,000');
    fireEvent.click(screen.getByRole('button', { name: 'Pay (Gateway)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm charge' }));
    await waitFor(() =>
      expect(charge).toHaveBeenCalledWith(2_200_000_000, 'en')
    );
    jest.restoreAllMocks();
  });
});
