import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { jest, it, expect, beforeEach } from '@jest/globals';
import CampaignsTable from './CampaignsTable';
import { getReportsCopy } from '../translations';
import { apiService } from '../../../services/api';
import { prepareCampaignCreationDraft } from '../../../utils/campaignCreationDraft';

jest.mock('../../../services/api');
jest.mock('../../../utils/campaignCreationDraft', () => ({
  ...require('@jest/globals').jest.requireActual(
    '../../../utils/campaignCreationDraft'
  ),
  prepareCampaignCreationDraft: require('@jest/globals').jest.fn(),
}));
jest.mock('../../../hooks/useAuth', () => ({
  useAuth: () => ({ accessToken: 'token', user: { uuid: 'customer-1' } }),
}));
jest.mock('../../../hooks/useToast', () => ({
  useToast: () => ({ showError: () => {}, showSuccess: () => {} }),
}));
jest.mock('../hooks/useCancelCampaign', () => ({
  useCancelCampaign: () => ({
    cancelCampaign: () => {},
    cancelling: {},
    cancelled: {},
  }),
}));

const copy = getReportsCopy('en');
beforeEach(() => {
  sessionStorage.clear();
  jest.mocked(prepareCampaignCreationDraft).mockReturnValue(false);
  jest.mocked(apiService.cloneCampaign).mockResolvedValue({
    success: true,
    data: { id: 8, uuid: 'cloned' },
  } as any);
  jest.spyOn(window, 'confirm').mockReturnValue(true);
});

it.each(['clone', 'resume'] as const)(
  'retries %s draft storage without creating another campaign',
  async action => {
    const campaign = {
      id: 4,
      uuid: 'source',
      title: 'Source',
      status: 'in-progress',
      audience_targeting_method: 'standard',
    } as any;
    const view = render(
      <CampaignsTable
        items={[campaign]}
        copy={copy}
        formatDateTime={() => '-'}
        onTableScroll={() => {}}
        onDetails={() => {}}
        truncateText={value => value}
        bulkHideMode={false}
        bulkUnhideMode={false}
        bulkClickReportMode={false}
        selectedCampaignIds={[]}
        onToggleCampaignSelection={() => {}}
      />
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: action === 'clone' ? copy.clone.button : copy.resume.button,
      })
    );
    const retryLabel =
      action === 'clone' ? copy.clone.retryDraft : copy.resume.retryDraft;
    const retry = await screen.findByRole('button', { name: retryLabel });
    expect(screen.getByRole('alert').textContent).toContain(
      action === 'clone'
        ? copy.clone.draftSaveFailed
        : copy.resume.draftSaveFailed
    );
    expect(retry).toBeTruthy();
    view.unmount();
    if (action === 'resume') campaign.status = 'executed';
    render(
      <CampaignsTable
        items={[campaign]}
        copy={copy}
        formatDateTime={() => '-'}
        onTableScroll={() => {}}
        onDetails={() => {}}
        truncateText={value => value}
        bulkHideMode={false}
        bulkUnhideMode={false}
        bulkClickReportMode={false}
        selectedCampaignIds={[]}
        onToggleCampaignSelection={() => {}}
      />
    );
    localStorage.setItem(
      'campaign_creation_data',
      JSON.stringify({ segment: { campaignTitle: 'newer' } })
    );
    jest.mocked(window.confirm).mockReturnValue(false);
    fireEvent.click(screen.getByRole('button', { name: retryLabel }));
    expect(prepareCampaignCreationDraft).toHaveBeenCalledTimes(1);
    expect(apiService.cloneCampaign).toHaveBeenCalledTimes(1);
    jest.mocked(window.confirm).mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: retryLabel }));
    await waitFor(() =>
      expect(prepareCampaignCreationDraft).toHaveBeenCalledTimes(2)
    );
    expect(apiService.cloneCampaign).toHaveBeenCalledTimes(1);
    const calls = jest.mocked(prepareCampaignCreationDraft).mock.calls;
    expect(calls[0][0].uuid).toBe('cloned');
    expect(calls[1][0]).toEqual(calls[0][0]);
    localStorage.clear();
  }
);
