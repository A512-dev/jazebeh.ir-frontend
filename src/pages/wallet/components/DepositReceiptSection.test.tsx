import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, jest } from '@jest/globals';
import DepositReceiptSection from './DepositReceiptSection';
import apiService from '../../../services/api';

jest.mock('../../../components/ConfirmationModal', () => () => null);
jest.mock('../../../hooks/useToast', () => ({
  useToast: () => ({
    showError: () => undefined,
    showSuccess: () => undefined,
  }),
}));
jest.mock('../hooks/useDepositReceipts', () => ({
  useDepositReceipts: () => ({
    items: [],
    loading: false,
    error: null,
    refresh: () => undefined,
  }),
}));

describe('deposit charge limit', () => {
  it('rejects amounts that are not multiples of 100,000 Toman', () => {
    render(
      <DepositReceiptSection
        accessToken='token'
        language='en'
        currencyLabel='Toman'
        amount={1_150_000}
      />
    );
    expect(screen.getByText(/Enter amount first/)).toBeTruthy();
    expect(
      (
        screen.getByRole('button', {
          name: /choose file/i,
        }) as HTMLButtonElement
      ).disabled
    ).toBe(true);
  });

  it('shows the charge, tax and transfer total in English and Persian', () => {
    const { rerender } = render(
      <DepositReceiptSection
        accessToken='token'
        language='en'
        currencyLabel='Toman'
        amount={100_000_000}
      />
    );
    expect(screen.getByText('Charge Amount: 100,000,000 Toman')).toBeTruthy();
    expect(screen.getByText('Tax (10%): 10,000,000 Toman')).toBeTruthy();
    expect(
      screen.getByText('Total to transfer: 110,000,000 Toman')
    ).toBeTruthy();
    rerender(
      <DepositReceiptSection
        accessToken='token'
        language='fa'
        currencyLabel='تومان'
        amount={100_000_000}
      />
    );
    expect(screen.getByText('مبلغ شارژ: ۱۰۰٬۰۰۰٬۰۰۰ تومان')).toBeTruthy();
    expect(screen.getByText('مالیات (۱۰٪): ۱۰٬۰۰۰٬۰۰۰ تومان')).toBeTruthy();
    expect(screen.getByText('مبلغ قابل واریز: ۱۱۰٬۰۰۰٬۰۰۰ تومان')).toBeTruthy();
  });

  it('accepts 2 billion and requests a numeric preview including tax', async () => {
    jest
      .spyOn(apiService, 'setAccessToken')
      .mockImplementation(() => undefined);
    const preview = jest
      .spyOn(apiService, 'previewProformaInvoiceByAmount')
      .mockResolvedValue({ success: false, message: 'test error' });
    const { rerender } = render(
      <DepositReceiptSection
        accessToken='token'
        language='en'
        currencyLabel='Toman'
        amount={2_000_000_000}
      />
    );
    const button = screen.getByRole('button', {
      name: /download proforma/i,
    }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    fireEvent.click(button);
    await waitFor(() =>
      expect(preview).toHaveBeenCalledWith(2_200_000_000, 'EN')
    );
    rerender(
      <DepositReceiptSection
        accessToken='token'
        language='en'
        currencyLabel='Toman'
        amount={2_000_100_000}
      />
    );
    expect(button.disabled).toBe(true);
    jest.restoreAllMocks();
  });
});
