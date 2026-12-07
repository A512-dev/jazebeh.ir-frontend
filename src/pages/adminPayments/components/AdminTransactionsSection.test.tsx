import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import AdminTransactionsSection from './AdminTransactionsSection';

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    },
  });
});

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
        customer_invoice_uuid: i === 1 ? 'file-invoice-uuid' : undefined,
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

  it('retains an HTML invoice draft for the transaction after closing', () => {
    render(<AdminTransactionsSection />);
    const first = screen.getAllByRole('article')[0];

    fireEvent.click(
      within(first).getByRole('button', { name: 'Create HTML invoice' })
    );
    const description = screen.getByRole('textbox', {
      name: 'Goods / service 1',
    });
    fireEvent.change(description, {
      target: { value: 'Monthly platform fee' },
    });
    expect(screen.getAllByText('Unavailable').length).toBeGreaterThan(0);

    const closeButtons = screen.getAllByRole('button', { name: 'Close' });
    fireEvent.click(closeButtons[closeButtons.length - 1]);
    fireEvent.click(
      within(first).getByRole('button', { name: 'Create HTML invoice' })
    );

    expect(
      (
        screen.getByRole('textbox', {
          name: 'Goods / service 1',
        }) as HTMLInputElement
      ).value
    ).toBe('Monthly platform fee');
  });

  it('retains monetary overrides for a transaction across pagination', () => {
    render(<AdminTransactionsSection />);
    const first = screen.getAllByRole('article')[0];
    fireEvent.click(
      within(first).getByRole('button', { name: 'Create HTML invoice' })
    );
    fireEvent.change(screen.getByRole('textbox', { name: 'Final amount 1' }), {
      target: { value: '15' },
    });
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Manual override' })[0]
    );
    fireEvent.change(
      screen.getByRole('textbox', { name: 'Services subtotal' }),
      {
        target: { value: '41' },
      }
    );
    const closeButtons = screen.getAllByRole('button', { name: 'Close' });
    fireEvent.click(closeButtons[closeButtons.length - 1]);
    fireEvent.click(screen.getByRole('button', { name: /next/i }));

    fireEvent.click(
      within(screen.getAllByRole('article')[0]).getByRole('button', {
        name: 'Create HTML invoice',
      })
    );

    expect(
      (
        screen.getByRole('textbox', {
          name: 'Services subtotal',
        }) as HTMLInputElement
      ).value
    ).toBe('41');
    expect(
      screen.getByRole('button', { name: 'Use calculated value' })
    ).toBeTruthy();
  });

  it('calculates totals with backend rules and preserves a subtotal override', () => {
    render(<AdminTransactionsSection />);
    fireEvent.click(
      within(screen.getAllByRole('article')[0]).getByRole('button', {
        name: 'Create HTML invoice',
      })
    );

    fireEvent.change(screen.getByRole('textbox', { name: 'Final amount 1' }), {
      target: { value: '15' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add line item' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Final amount 2' }), {
      target: { value: '5' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: 'Other charges' }), {
      target: { value: '3' },
    });

    expect(
      (
        screen.getByRole('textbox', {
          name: 'Services subtotal',
        }) as HTMLInputElement
      ).value
    ).toBe('20');
    expect(
      (
        screen.getByRole('textbox', {
          name: 'Tax and duties',
        }) as HTMLInputElement
      ).value
    ).toBe('2');
    expect(
      (
        screen.getByRole('textbox', {
          name: 'Amount payable',
        }) as HTMLInputElement
      ).value
    ).toBe('25');

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Manual override' })[0]
    );
    fireEvent.change(
      screen.getByRole('textbox', { name: 'Services subtotal' }),
      {
        target: { value: '250' },
      }
    );

    expect(
      (
        screen.getByRole('textbox', {
          name: 'Amount payable',
        }) as HTMLInputElement
      ).value
    ).toBe('278');

    fireEvent.change(screen.getByRole('textbox', { name: 'Final amount 1' }), {
      target: { value: '30' },
    });
    expect(
      (
        screen.getByRole('textbox', {
          name: 'Services subtotal',
        }) as HTMLInputElement
      ).value
    ).toBe('250');
  });

  it('accepts Persian digits and rounds the default tax half away from zero', () => {
    render(<AdminTransactionsSection />);
    fireEvent.click(
      within(screen.getAllByRole('article')[0]).getByRole('button', {
        name: 'Create HTML invoice',
      })
    );
    fireEvent.change(screen.getByRole('textbox', { name: 'Final amount 1' }), {
      target: { value: '۱۵' },
    });

    expect(
      (
        screen.getByRole('textbox', {
          name: 'Tax and duties',
        }) as HTMLInputElement
      ).value
    ).toBe('2');

    fireEvent.change(screen.getByRole('textbox', { name: 'Final amount 1' }), {
      target: { value: '-15' },
    });
    expect(
      (
        screen.getByRole('textbox', {
          name: 'Tax and duties',
        }) as HTMLInputElement
      ).value
    ).toBe('-2');
  });

  it('keeps zero values and incomplete monetary input safe', () => {
    render(<AdminTransactionsSection />);
    fireEvent.click(
      within(screen.getAllByRole('article')[0]).getByRole('button', {
        name: 'Create HTML invoice',
      })
    );
    fireEvent.change(screen.getByRole('textbox', { name: 'Final amount 1' }), {
      target: { value: '0' },
    });
    expect(
      (
        screen.getByRole('textbox', {
          name: 'Amount payable',
        }) as HTMLInputElement
      ).value
    ).toBe('0');

    fireEvent.change(screen.getByRole('textbox', { name: 'Final amount 1' }), {
      target: { value: '10.' },
    });
    expect(
      (
        screen.getByRole('textbox', {
          name: 'Services subtotal',
        }) as HTMLInputElement
      ).value
    ).toBe('Unavailable');
  });

  it('keeps line totals manual when quantity, price, or discount changes', () => {
    render(<AdminTransactionsSection />);
    fireEvent.click(
      within(screen.getAllByRole('article')[0]).getByRole('button', {
        name: 'Create HTML invoice',
      })
    );

    const lineTotal = screen.getByRole('textbox', { name: 'Final amount 1' });
    fireEvent.change(lineTotal, { target: { value: '125' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Quantity 1' }), {
      target: { value: '2.5' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: 'Unit price 1' }), {
      target: { value: '900' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: 'Discount 1' }), {
      target: { value: '25' },
    });

    expect((lineTotal as HTMLInputElement).value).toBe('125');
    expect(
      (
        screen.getByRole('textbox', {
          name: 'Services subtotal',
        }) as HTMLInputElement
      ).value
    ).toBe('125');
    expect(
      screen
        .getByRole('textbox', { name: 'Quantity 1' })
        .getAttribute('aria-invalid')
    ).toBe('false');
  });

  it('rejects unsupported monetary magnitudes and malformed quantities', () => {
    render(<AdminTransactionsSection />);
    fireEvent.click(
      within(screen.getAllByRole('article')[0]).getByRole('button', {
        name: 'Create HTML invoice',
      })
    );

    const lineTotal = screen.getByRole('textbox', { name: 'Final amount 1' });
    fireEvent.change(lineTotal, {
      target: { value: '9007199254740992' },
    });
    expect(lineTotal.getAttribute('aria-invalid')).toBe('true');
    expect(
      (
        screen.getByRole('textbox', {
          name: 'Services subtotal',
        }) as HTMLInputElement
      ).value
    ).toBe('Unavailable');

    const quantity = screen.getByRole('textbox', { name: 'Quantity 1' });
    fireEvent.change(quantity, { target: { value: '1.' } });
    expect(quantity.getAttribute('aria-invalid')).toBe('true');
    fireEvent.change(quantity, { target: { value: '۱٫۵' } });
    expect(quantity.getAttribute('aria-invalid')).toBe('false');
  });

  it('shows saved-file lifecycle controls and blocks HTML creation', () => {
    render(<AdminTransactionsSection />);
    const savedFile = screen.getAllByRole('article')[1];

    expect(
      (
        within(savedFile).getByRole('button', {
          name: 'Another invoice is already saved',
        }) as HTMLButtonElement
      ).disabled
    ).toBe(true);
    fireEvent.click(
      within(savedFile).getByRole('button', { name: 'Delete invoice' })
    );

    expect(screen.getByText('Delete saved invoice?')).toBeTruthy();
    expect(
      (
        screen.getByRole('button', {
          name: 'Deletion unavailable',
        }) as HTMLButtonElement
      ).disabled
    ).toBe(true);
  });
});
