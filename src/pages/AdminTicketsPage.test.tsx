import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { NavigationProvider } from '../contexts/NavigationContext';
import adminApi from '../services/adminApi';
import AdminTicketsPage from './AdminTicketsPage';

jest.mock('../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en', isRTL: false }),
}));

const ticketGroup = {
  correlation_id: 'ticket-group-1',
  items: [
    {
      id: 22,
      title: 'Delivery question',
      content: 'A long ticket message that should wrap across narrow screens.',
      created_at: '2026-11-30T09:00:00Z',
      customer_first_name: 'Jordan',
      customer_last_name: 'Lee',
      replied_by_admin: true,
    },
  ],
};

describe('AdminTicketsPage mobile tickets', () => {
  beforeEach(() => {
    jest.spyOn(adminApi, 'listTickets').mockResolvedValue({
      success: true,
      message: 'OK',
      data: { message: 'OK', groups: [ticketGroup] },
    });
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

  it('shows the ticket summary and opens the full conversation and reply dialogs', async () => {
    render(
      <NavigationProvider>
        <AdminTicketsPage />
      </NavigationProvider>
    );

    await screen.findAllByText('Jordan Lee');
    const showMore = screen.getByRole('button', { name: 'Show more' });
    expect(showMore.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(showMore);
    expect(showMore.getAttribute('aria-expanded')).toBe('true');
    expect(
      screen.getAllByText(
        'A long ticket message that should wrap across narrow screens.'
      ).length
    ).toBeGreaterThan(0);

    const detailsButtons = screen.getAllByRole('button', { name: 'Details' });
    fireEvent.click(detailsButtons[detailsButtons.length - 1]);
    await screen.findByRole('dialog', { name: 'Details' });
    expect(screen.getByText('Admin Reply')).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Reply' }));
    await screen.findByRole('dialog', { name: 'Reply' });
    expect(screen.getByLabelText('Content')).not.toBeNull();
    expect(screen.getByLabelText('Attachment (optional)')).not.toBeNull();
  });

  it('keeps the reply request guarded against duplicate submission', async () => {
    const createReply = jest
      .spyOn(adminApi, 'createTicketReply')
      .mockResolvedValue({
        success: false,
        message: 'Temporary error',
      });

    render(
      <NavigationProvider>
        <AdminTicketsPage />
      </NavigationProvider>
    );
    await screen.findAllByText('Jordan Lee');
    const detailsButtons = screen.getAllByRole('button', { name: 'Details' });
    fireEvent.click(detailsButtons[detailsButtons.length - 1]);
    fireEvent.click(await screen.findByRole('button', { name: 'Reply' }));
    const submit = await screen.findByRole('button', { name: 'Submit' });
    fireEvent.click(submit);
    fireEvent.click(submit);
    await waitFor(() => expect(createReply).toHaveBeenCalledTimes(1));
  });
});
