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

jest.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en', isRTL: false }),
}));
jest.mock('../../../contexts/NavigationContext', () => ({
  useNavigation: () => ({ navigate: () => undefined }),
}));
jest.mock('../../../hooks/useToast', () => ({
  useToast: () => ({
    showError: () => undefined,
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
});
