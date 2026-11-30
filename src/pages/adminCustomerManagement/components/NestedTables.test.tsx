import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AdminCustomerWithCampaignsResponse } from '../../../types/admin';
import DetailsModal from './DetailsModal';
import DiscountsHistoryModal from './DiscountsHistoryModal';
import { getAdminCustomerManagementCopy } from '../translations';

const copy = getAdminCustomerManagementCopy('en');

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

const details = {
  customer: {
    id: 18,
    uuid: 'customer-18',
    agency_referer_code: 'AG-18',
    account_type_id: 1,
    account_type_name: 'Business',
    company_name: 'Analytical Engines',
    representative_first_name: 'Ada',
    representative_last_name: 'Lovelace',
    representative_mobile: '09120000000',
    email: 'ada@example.test',
    created_at: '2026-10-01T10:00:00Z',
  },
  campaigns: [
    {
      id: 31,
      campaign_id: 31,
      uuid: 'campaign-31',
      status: 'Sent',
      created_at: '2026-10-02T10:00:00Z',
      title: 'Test campaign',
      line_number: 'Line 01',
      platform: 'sms',
      click_rate: 0.1,
      num_audience: 250,
      total_sent: 30,
      scheduleat: '2026-10-03T10:00:00Z',
    },
  ],
} as unknown as AdminCustomerWithCampaignsResponse;

describe('Customer management nested tables', () => {
  it('keeps campaign details accessible in the full-screen customer window', () => {
    const onViewCampaign = jest.fn();
    render(
      <DetailsModal
        isOpen
        loading={false}
        error={null}
        details={details}
        copy={copy}
        onClose={jest.fn()}
        onViewCampaign={onViewCampaign}
        formatDateTime={value => value || '-'}
        formatNumber={value => String(value ?? '-')}
        toPct={value => `${value ?? 0}%`}
      />
    );

    const dialog = screen.getByRole('dialog', {
      name: copy.modals.detailsTitle,
    });
    expect(dialog.hasAttribute('open')).toBe(true);
    const fields = dialog.querySelector(
      '#customer-campaign-fields-campaign-31'
    );
    expect(fields?.hasAttribute('hidden')).toBe(true);

    fireEvent.click(
      within(dialog).getByRole('button', { name: copy.common.showMore })
    );
    expect(fields?.hasAttribute('hidden')).toBe(false);
    expect(within(fields as HTMLElement).getByText('Line 01')).not.toBeNull();
    fireEvent.click(
      within(dialog).getByRole('button', { name: copy.campaignsTable.details })
    );
    expect(onViewCampaign).toHaveBeenCalledWith(31);
  });

  it('expands secondary discount-history values inside its dialog', () => {
    render(
      <DiscountsHistoryModal
        isOpen
        loading={false}
        error={null}
        items={[
          {
            discount_rate: 0.15,
            created_at: '2026-10-01T10:00:00Z',
            expires_at: '2026-11-01T10:00:00Z',
            total_sent: 55,
            agency_share_with_tax: 800,
          },
        ]}
        copy={copy}
        onClose={jest.fn()}
        formatDateTime={value => value || '-'}
        formatNumber={value => String(value ?? '-')}
      />
    );

    const dialog = screen.getByRole('dialog', {
      name: copy.modals.discountsTitle,
    });
    const fields = dialog.ownerDocument.getElementById(
      'discount-fields-2026-10-01T10:00:00Z-0.15'
    );
    expect(fields?.hasAttribute('hidden')).toBe(true);
    fireEvent.click(
      within(dialog).getByRole('button', { name: copy.common.showMore })
    );
    expect(fields?.hasAttribute('hidden')).toBe(false);
    expect(within(fields as HTMLElement).getByText('55')).not.toBeNull();
  });
});
