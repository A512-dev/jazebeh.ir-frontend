import React, { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, jest as jestGlobals } from '@jest/globals';
import { AdminGetCampaignResponse } from '../../../types/admin';
import { getAdminCampaignManagementCopy } from '../translations';
import CampaignRow from './CampaignRow';

const copy = getAdminCampaignManagementCopy('en');
const campaign: AdminGetCampaignResponse = {
  id: 42,
  uuid: 'campaign-row-42',
  status: 'waiting-for-approval',
  created_at: '2026-11-30T10:00:00Z',
  title: 'Autumn announcement',
  content: 'A long message body lives in the secondary section.',
  customer_full_name: 'A customer',
  platform: 'sms',
  scheduleat: '2026-12-01T10:00:00Z',
};

const CampaignRowHarness: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <table>
      <tbody>
        <CampaignRow
          rowNumber={1}
          campaign={campaign}
          expanded={expanded}
          onToggleExpanded={() => setExpanded(value => !value)}
          copy={copy}
          isActionSubmitting={false}
          formatDateTime={value => value || ''}
          resolveStatusLabel={status => status || ''}
          columnAlignClass='text-left'
          onSelectAction={jestGlobals.fn()}
          onOpenDetails={jestGlobals.fn()}
          onOpenReschedule={jestGlobals.fn()}
        />
      </tbody>
    </table>
  );
};

describe('CampaignRow mobile fields', () => {
  it('keeps permitted actions visible and reveals secondary fields on demand', () => {
    const { container } = render(<CampaignRowHarness />);

    const fields = container.querySelector('#campaign-fields-campaign-row-42');
    expect(fields?.hasAttribute('hidden')).toBe(true);
    expect(
      screen.getAllByRole('button', { name: copy.table.actions.approve }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('button', { name: copy.table.actions.details }).length
    ).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: copy.common.showMore }));
    expect(fields?.hasAttribute('hidden')).toBe(false);
    expect(
      within(fields as HTMLElement).getByText(
        'A long message body lives in the secondary section.'
      )
    ).not.toBeNull();
  });
});
