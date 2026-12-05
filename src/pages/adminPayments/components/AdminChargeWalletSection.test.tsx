import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { adminPaymentsApi } from '../api';
import { adminPaymentsTranslations } from '../translations';
import { AdminCustomerDetailDTO } from '../../../types/admin';
import AdminChargeWalletSection from './AdminChargeWalletSection';

let mockLanguage = 'en';
const mockShowError = jest.fn();
jest.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: mockLanguage, isRTL: mockLanguage === 'fa' }),
}));
jest.mock('../../../contexts/NavigationContext', () => ({
  useNavigation: () => ({ navigate: () => undefined }),
}));
jest.mock('../../../hooks/useToast', () => ({
  useToast: () => ({
    showError: mockShowError,
    showSuccess: () => undefined,
  }),
}));

const customer: AdminCustomerDetailDTO = {
  id: 17,
  uuid: 'customer-17',
  agency_referer_code: 'AG17',
  account_type_id: 1,
  account_type_name: 'Standard',
  representative_first_name: 'Avery',
  representative_last_name: 'Longname',
  representative_mobile: '09120000000',
  email: 'avery@example.com',
  created_at: '2026-11-30T09:00:00Z',
};

const copy = adminPaymentsTranslations.en;

describe('AdminChargeWalletSection mobile controls', () => {
  beforeEach(() => {
    mockLanguage = 'en';
    mockShowError.mockClear();
    jest.spyOn(adminPaymentsApi, 'listCustomers').mockResolvedValue({
      success: true,
      message: 'OK',
      data: { message: 'OK', items: [customer], total: 1 },
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('previews the tax-inclusive amount using the existing calculator', async () => {
    const preview = jest
      .spyOn(adminPaymentsApi, 'previewWalletChargeImpact')
      .mockResolvedValue({
        success: true,
        message: 'OK',
        data: {
          success: true,
          message: 'OK',
          customer_id: 17,
          agency_id: 4,
          agency_discount_id: 3,
          discount_rate: 0.1,
          amount_with_tax: 11000,
          amount: 10000,
          tax: 1000,
          free_increase: 50,
          credit_increase: 10000,
          agency_share_with_tax: 200,
          system_share_with_tax: 800,
        },
      });

    render(<AdminChargeWalletSection />);
    await screen.findByRole('option', { name: /Avery Longname/ });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '17' } });
    fireEvent.change(screen.getByPlaceholderText(copy.form.amountPlaceholder), {
      target: { value: '10000' },
    });
    fireEvent.click(screen.getByRole('button', { name: copy.preview.action }));

    await waitFor(() =>
      expect(preview).toHaveBeenCalledWith({
        customer_id: 17,
        amount_with_tax: 11000,
      })
    );
    expect(screen.getByText(copy.preview.title)).not.toBeNull();
    expect(
      screen.getByRole('button', { name: copy.form.submit }).className
    ).toContain('min-h-11');
  });

  it('accepts 2 billion before tax and rejects an amount above the limit', async () => {
    const preview = jest
      .spyOn(adminPaymentsApi, 'previewWalletChargeImpact')
      .mockResolvedValue({ success: false, message: 'test error' });
    render(<AdminChargeWalletSection />);
    await screen.findByRole('option', { name: /Avery Longname/ });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '17' } });
    const input = screen.getByPlaceholderText(copy.form.amountPlaceholder);
    fireEvent.change(input, { target: { value: '2000000000' } });
    fireEvent.click(screen.getByRole('button', { name: copy.preview.action }));
    await waitFor(() =>
      expect(preview).toHaveBeenCalledWith({
        customer_id: 17,
        amount_with_tax: 2_200_000_000,
      })
    );
    fireEvent.change(input, { target: { value: '2000000001' } });
    fireEvent.click(screen.getByRole('button', { name: copy.preview.action }));
    expect(preview).toHaveBeenCalledTimes(1);
  });

  it.each(['preview', 'charge'])(
    'requires a 10,000 Toman increment before tax for %s',
    async action => {
      const preview = jest.spyOn(adminPaymentsApi, 'previewWalletChargeImpact');
      const charge = jest.spyOn(adminPaymentsApi, 'chargeWallet');
      render(<AdminChargeWalletSection />);
      await screen.findByRole('option', { name: /Avery Longname/ });
      fireEvent.change(screen.getByRole('combobox'), {
        target: { value: '17' },
      });
      fireEvent.change(
        screen.getByPlaceholderText(copy.form.amountPlaceholder),
        { target: { value: '15000' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText(copy.form.adminNotePlaceholder),
        { target: { value: 'Approved' } }
      );
      fireEvent.click(
        screen.getByRole('button', {
          name: action === 'preview' ? copy.preview.action : copy.form.submit,
        })
      );
      expect(mockShowError).toHaveBeenCalledWith(
        'Amount before tax must be a multiple of 10,000 Toman.'
      );
      expect(preview).not.toHaveBeenCalled();
      expect(charge).not.toHaveBeenCalled();
    }
  );

  it('requires the existing explicit confirmation before charging', async () => {
    const charge = jest
      .spyOn(adminPaymentsApi, 'chargeWallet')
      .mockResolvedValue({
        success: true,
        message: 'Wallet charged',
        data: {
          success: true,
          message: 'Wallet charged',
          payment_request_id: 101,
          invoice_number: 'INV-101',
          reference_number: 'REF-101',
          customer_id: 17,
          admin_id: 2,
          amount_with_tax: 11000,
        },
      });

    render(<AdminChargeWalletSection />);
    await screen.findByRole('option', { name: /Avery Longname/ });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '17' } });
    fireEvent.change(screen.getByPlaceholderText(copy.form.amountPlaceholder), {
      target: { value: '10000' },
    });
    fireEvent.change(
      screen.getByPlaceholderText(copy.form.adminNotePlaceholder),
      {
        target: { value: 'Approved by finance' },
      }
    );
    fireEvent.click(screen.getByRole('button', { name: copy.form.submit }));

    expect(charge).not.toHaveBeenCalled();
    expect(screen.getByText(copy.confirmation.title)).not.toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: copy.confirmation.confirm })
    );
    await waitFor(() => expect(charge).toHaveBeenCalledTimes(1));
    expect(charge.mock.calls[0][0]).toMatchObject({
      customer_id: 17,
      amount_with_tax: 11000,
      admin_note: 'Approved by finance',
    });
  });

  it.each(['preview', 'charge'])(
    'localizes the increment error for %s',
    async action => {
      mockLanguage = 'fa';
      const fa = adminPaymentsTranslations.fa;
      const failure = {
        success: false,
        message: 'Amount must be a multiple of the required increment',
        error: { code: 'AMOUNT_NOT_MULTIPLE' },
      };
      jest
        .spyOn(adminPaymentsApi, 'previewWalletChargeImpact')
        .mockResolvedValue(failure);
      jest.spyOn(adminPaymentsApi, 'chargeWallet').mockResolvedValue(failure);

      render(<AdminChargeWalletSection />);
      await screen.findByRole('option', { name: /Avery Longname/ });
      fireEvent.change(screen.getByRole('combobox'), {
        target: { value: '17' },
      });
      fireEvent.change(screen.getByPlaceholderText(fa.form.amountPlaceholder), {
        target: { value: '10000' },
      });
      if (action === 'preview') {
        fireEvent.click(
          screen.getByRole('button', { name: fa.preview.action })
        );
        await screen.findByText(fa.errors.amountNotMultiple);
      } else {
        fireEvent.change(
          screen.getByPlaceholderText(fa.form.adminNotePlaceholder),
          {
            target: { value: 'Approved' },
          }
        );
        fireEvent.click(screen.getByRole('button', { name: fa.form.submit }));
        fireEvent.click(
          screen.getByRole('button', { name: fa.confirmation.confirm })
        );
      }
      await waitFor(() =>
        expect(mockShowError).toHaveBeenCalledWith(fa.errors.amountNotMultiple)
      );
    }
  );

  it('translates other server errors and updates a visible preview error when the language changes', async () => {
    jest
      .spyOn(adminPaymentsApi, 'previewWalletChargeImpact')
      .mockResolvedValue({
        success: false,
        message: 'Customer account is inactive',
        error: { code: 'ACCOUNT_INACTIVE' },
      });
    const { rerender } = render(<AdminChargeWalletSection />);
    await screen.findByRole('option', { name: /Avery Longname/ });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '17' } });
    fireEvent.change(screen.getByPlaceholderText(copy.form.amountPlaceholder), {
      target: { value: '10000' },
    });
    fireEvent.click(screen.getByRole('button', { name: copy.preview.action }));
    await screen.findByText('Customer account is inactive.');
    mockLanguage = 'fa';
    rerender(<AdminChargeWalletSection />);
    expect(screen.getByText('حساب مشتری غیرفعال است.')).not.toBeNull();
  });

  it('uses a localized fallback for unknown preview errors', async () => {
    mockLanguage = 'fa';
    const fa = adminPaymentsTranslations.fa;
    jest
      .spyOn(adminPaymentsApi, 'previewWalletChargeImpact')
      .mockResolvedValue({
        success: false,
        message: 'Untranslated server error',
        error: { code: 'NEW_ERROR' },
      });
    render(<AdminChargeWalletSection />);
    await screen.findByRole('option', { name: /Avery Longname/ });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '17' } });
    fireEvent.change(screen.getByPlaceholderText(fa.form.amountPlaceholder), {
      target: { value: '10000' },
    });
    fireEvent.click(screen.getByRole('button', { name: fa.preview.action }));
    await screen.findByText(fa.errors.previewFailed);
  });
});
