import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, jest } from '@jest/globals';
import { apiService } from '../../../services/api';
import { createCampaignCreationDraft } from '../../../utils/campaignCreationDraft';
import { useMessageCount } from './useMessageCount';

jest.mock('../../../hooks/useAuth', () => ({
  useAuth: () => ({ accessToken: 'token' }),
}));
jest.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));
jest.mock('../../../hooks/useToast', () => {
  const showToast = () => undefined;
  return { useToast: () => ({ showToast }) };
});

it('adopts a pending capacity response and calculates cost after it completes', async () => {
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
  const cost = jest
    .spyOn(apiService, 'calculateCampaignCost')
    .mockResolvedValueOnce({
      success: false,
      message: 'pending',
      error: { code: 'SMART_TARGETING_CAPACITY_PENDING', details: pending },
    } as any)
    .mockResolvedValue({
      success: true,
      data: { msg_target: 500, max_msg_target: 1000, total_cost: 0 },
    } as any);
  const onPending = jest.fn();
  const draft = createCampaignCreationDraft({
    id: 7,
    uuid: 'uuid',
    segment: {
      audienceTargetingMethod: 'smart_targeting',
      phase: 'execution',
      bundleId: 3,
      selectedTagIds: [1],
      smartTargetingScoreClasses: ['A'],
      platform: 'sms',
    },
    content: { lineNumber: '111' },
    budget: { totalBudget: 100000 },
  });
  const { result, rerender, unmount } = renderHook(
    ({ campaign }) => useMessageCount(campaign, onPending),
    { initialProps: { campaign: draft } }
  );
  await waitFor(() =>
    expect(onPending).toHaveBeenCalledWith(
      expect.objectContaining({ calculation_id: 42 }),
      'uuid'
    )
  );
  expect(result.current.error).toBeNull();
  rerender({
    campaign: {
      ...draft,
      segment: {
        ...draft.segment,
        smartTargetingCapacityCalculation: pending as any,
      },
    },
  });
  expect(cost).toHaveBeenCalledTimes(1);
  rerender({
    campaign: {
      ...draft,
      segment: {
        ...draft.segment,
        smartTargetingCapacityCalculation: {
          ...pending,
          status: 'calculated',
          is_current: true,
          usable_unique_audience_count: 1000,
        } as any,
      },
    },
  });
  await waitFor(() => expect(result.current.messageCount).toBe(500));
  expect(cost).toHaveBeenCalledTimes(2);
  unmount();
  cost.mockRestore();
});
