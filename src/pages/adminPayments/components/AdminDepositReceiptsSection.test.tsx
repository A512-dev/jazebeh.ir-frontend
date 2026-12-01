import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, jest } from '@jest/globals';
import AdminDepositReceiptsSection from './AdminDepositReceiptsSection';

jest.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));
jest.mock('../../../hooks/useToast', () => ({
  useToast: () => ({
    showError: () => undefined,
    showSuccess: () => undefined,
  }),
}));
jest.mock('../hooks/useAdminDepositReceipts', () => ({
  useAdminDepositReceipts: () => ({
    items: ['one', 'two'].map(uuid => ({
      uuid,
      customer_full_name: uuid,
      amount: 100,
      currency: 'IRR',
      status: 'pending',
      created_at: '2026-01-01T00:00:00Z',
      status_reason: `reason ${uuid}`,
    })),
    loading: false,
    error: null,
    refresh: () => undefined,
    mutateStatus: () => undefined,
  }),
}));

describe('receipt mobile records', () => {
  it('allows independent expansion and resets it only when applying changed filters', () => {
    render(<AdminDepositReceiptsSection />);
    const records = screen.getAllByRole('article');
    const first = within(records[0]).getByRole('button', { name: 'Show more' });
    const second = within(records[1]).getByRole('button', {
      name: 'Show more',
    });
    fireEvent.click(first);
    fireEvent.click(second);
    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(second.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /refresh/i }));
    expect(first.getAttribute('aria-expanded')).toBe('true');
    fireEvent.change(screen.getByPlaceholderText(/customer/i), {
      target: { value: 'one' },
    });
    fireEvent.click(screen.getByRole('button', { name: /refresh/i }));
    expect(first.getAttribute('aria-expanded')).toBe('false');
    expect(second.getAttribute('aria-expanded')).toBe('false');
  });
});
