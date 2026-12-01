import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, jest } from '@jest/globals';
import AdminTransactionsSection from './AdminTransactionsSection';

jest.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));
jest.mock('../../../hooks/useToast', () => ({
  useToast: () => ({
    showError: () => undefined,
    showSuccess: () => undefined,
  }),
}));
jest.mock('../hooks/useAdminTransactions', () => ({
  useAdminTransactions: () => ({
    data: {
      items: ['one', 'two'].map((uuid, i) => ({
        uuid,
        customer_id: i + 1,
        customer_full_name: uuid,
        amount: 100,
        currency: 'IRR',
        datetime: '2026-01-01T00:00:00Z',
      })),
      pagination: {
        current_page: 1,
        total_pages: 2,
        has_previous: false,
        has_next: true,
      },
    },
    params: { page: 1 },
    loading: false,
    refresh: () => Promise.resolve({ success: true }),
    setInvoiceAttached: () => undefined,
  }),
}));

describe('transaction mobile records', () => {
  it('expands multiple records and resets expansion on page change', () => {
    render(<AdminTransactionsSection />);
    const records = screen.getAllByRole('article');
    const first = within(records[0]).getByRole('button', { name: 'Show more' });
    const second = within(records[1]).getByRole('button', {
      name: 'Show more',
    });
    fireEvent.click(first);
    fireEvent.click(second);
    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(second.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(first.getAttribute('aria-expanded')).toBe('false');
    expect(second.getAttribute('aria-expanded')).toBe('false');
  });
});
