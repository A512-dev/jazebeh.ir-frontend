import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { expect, it, jest } from '@jest/globals';
import type { MockedFunction } from 'jest-mock';
import { apiService } from '../../../services/api';
import { useCampaign } from '../../../hooks/useCampaign';
import { createCampaignCreationDraft } from '../../../utils/campaignCreationDraft';
import { getSmartTargetingCapacityContextKey } from '../../../utils/smartTargetingExecutionCalculation';
import BudgetStep from './BudgetStep';

jest.mock('../../../hooks/useCampaign');
jest.mock('../../../hooks/useAuth', () => ({
  useAuth: () => ({ accessToken: 'token' }),
}));
jest.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));
jest.mock('../../../hooks/useToast', () => ({
  useToast: () => ({ showToast: () => undefined }),
}));
jest.mock('../../../hooks/usePlatformSettingsList', () => ({
  usePlatformSettingsList: () => ({ items: [] }),
}));
jest.mock('./BudgetSelector', () => () => null);
jest.mock('./TestMessageSection', () => () => null);

it('starts capacity for saved changed execution targeting before calculating cost', async () => {
  const campaign = createCampaignCreationDraft({
    id: 7,
    uuid: 'uuid',
    segment: {
      audienceTargetingMethod: 'smart_targeting',
      phase: 'execution',
      platform: 'sms',
      bundleId: 3,
      selectedTagIds: [1],
      smartTargetingScoreClasses: ['A'],
      smartTargetingExactCapacityRequired: true,
    },
    content: { lineNumber: '111' },
    budget: { totalBudget: 100000 },
  });
  campaign.segment.smartTargetingCapacitySavedInputs = {
    campaignUuid: 'uuid',
    contextKey: getSmartTargetingCapacityContextKey(campaign),
  };
  const updateLevel = jest.fn();
  (useCampaign as MockedFunction<typeof useCampaign>).mockReturnValue({
    campaignData: campaign,
    updateLevel,
    updateBudget: jest.fn(),
  } as any);
  const pending = {
    calculation_id: 42,
    campaign_id: 7,
    bundle_id: 3,
    status: 'calculating',
    is_current: false,
    recalculation_required: false,
    selected_score_classes: ['A'],
    selected_tag_count: 1,
    created_at: '2026-12-04T00:00:00Z',
  };
  const start = jest
    .spyOn(apiService, 'startSmartTargetingCapacityCalculation')
    .mockResolvedValue({ success: true, data: pending } as any);
  const cost = jest.spyOn(apiService, 'calculateCampaignCost');
  const view = render(<BudgetStep />);
  await waitFor(() =>
    expect(updateLevel).toHaveBeenCalledWith(
      {
        smartTargetingCapacityCalculation: expect.objectContaining({
          calculation_id: 42,
        }),
      },
      'uuid'
    )
  );
  expect(start).toHaveBeenCalledTimes(1);
  expect(cost).not.toHaveBeenCalled();
  expect(
    screen.getByText('Exact-capacity calculation is in progress.')
  ).toBeTruthy();
  view.unmount();
  jest.restoreAllMocks();
});

it('does not start capacity or calculate cost for a restored empty class selection', async () => {
  const campaign = createCampaignCreationDraft({
    id: 7,
    uuid: 'uuid',
    segment: {
      audienceTargetingMethod: 'smart_targeting',
      phase: 'execution',
      platform: 'sms',
      bundleId: 3,
      selectedTagIds: [1],
      smartTargetingScoreClasses: [],
      smartTargetingExactCapacityRequired: true,
    },
    content: { lineNumber: '111' },
    budget: { totalBudget: 100000 },
  });
  campaign.segment.smartTargetingCapacitySavedInputs = {
    campaignUuid: 'uuid',
    contextKey: getSmartTargetingCapacityContextKey(campaign),
  };
  (useCampaign as MockedFunction<typeof useCampaign>).mockReturnValue({
    campaignData: campaign,
    updateLevel: jest.fn(),
    updateBudget: jest.fn(),
  } as any);
  const start = jest.spyOn(
    apiService,
    'startSmartTargetingCapacityCalculation'
  );
  const cost = jest.spyOn(apiService, 'calculateCampaignCost');
  const view = render(<BudgetStep />);
  await waitFor(() =>
    expect(
      screen.queryByText('Exact-capacity calculation is in progress.')
    ).toBeNull()
  );
  expect(start).not.toHaveBeenCalled();
  expect(cost).not.toHaveBeenCalled();
  view.unmount();
  jest.restoreAllMocks();
});
