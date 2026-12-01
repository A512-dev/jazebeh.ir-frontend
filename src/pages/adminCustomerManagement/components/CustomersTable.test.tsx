import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, jest } from '@jest/globals';
import { AdminCustomersSharesResponse } from '../../../types/admin';
import CustomersTable from './CustomersTable';
import { getAdminCustomerManagementCopy } from '../translations';

const copy = getAdminCustomerManagementCopy('en');
const items: AdminCustomersSharesResponse['items'] = [
  {
    customer_id: 18,
    first_name: 'Ada',
    last_name: 'Lovelace',
    full_name: 'Ada Lovelace',
    company_name: 'Analytical Engines',
    referrer_agency_name: 'North Agency',
    agency_share_with_tax: 1200,
    system_share: 800,
    tax_share: 100,
    total_sent: 42,
    click_rate: 0.12,
    account_type_name: 'Business',
    is_active: true,
  },
];

describe('CustomersTable mobile rows', () => {
  it('shows identity, status, and permitted actions before expansion', () => {
    const { container } = render(
      <CustomersTable
        items={items}
        expansionResetKey={0}
        loading={false}
        error={null}
        copy={copy}
        onToggleActive={jest.fn()}
        onViewDetails={jest.fn()}
        onShowDiscounts={jest.fn()}
        toggleLoadingId={null}
        formatNumber={value => String(value ?? '-')}
        toPct={value => `${value ?? 0}%`}
      />
    );

    expect(screen.getAllByText('Analytical Engines').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Ada Lovelace').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Active: Yes/).length).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('button', { name: copy.table.headers.details }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('button', { name: copy.table.headers.discounts })
        .length
    ).toBeGreaterThan(0);

    const fields = container.querySelector('#customer-fields-customer-18');
    expect(fields?.hasAttribute('hidden')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: copy.common.showMore }));
    expect(fields?.hasAttribute('hidden')).toBe(false);
    expect(
      within(fields as HTMLElement).getByText('North Agency')
    ).not.toBeNull();
    expect(within(fields as HTMLElement).getByText('42')).not.toBeNull();
  });
});
