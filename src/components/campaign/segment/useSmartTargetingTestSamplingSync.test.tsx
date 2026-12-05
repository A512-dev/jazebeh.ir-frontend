import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, jest } from '@jest/globals';
import { apiService } from '../../../services/api';
import { createCampaignCreationDraft } from '../../../utils/campaignCreationDraft';
import { useSmartTargetingTestSamplingSync } from './useSmartTargetingTestSamplingSync';

it('keeps a cleared class selection dirty and resumes sampling only after a valid class is selected', async () => {
  const campaign = createCampaignCreationDraft({
    uuid: 'uuid',
    segment: {
      audienceTargetingMethod: 'smart_targeting',
      phase: 'test',
      selectedTagIds: [3],
      sampleSizePerTag: 600,
      smartTargetingScoreClasses: [],
      smartTargetingScoreClassesDirty: true,
      smartTargetingTestSamplingInputsDirty: true,
    },
  });
  const save = jest
    .spyOn(apiService, 'updateCampaign')
    .mockResolvedValue({ success: true } as any);
  const selection = jest
    .spyOn(apiService, 'replaceCampaignSmartTargetingSelection')
    .mockResolvedValue({
      success: true,
      data: {
        selected_tag_ids: [3],
        summary: { selected_tag_count: 1, selected_raw_capacity: 1000 },
      },
    } as any);
  const start = jest
    .spyOn(apiService, 'startSmartTargetingTestSamplingCalculation')
    .mockResolvedValue({ success: true } as any);
  const updateLevel = jest.fn();
  const showError = jest.fn();
  const { rerender, unmount } = renderHook(
    ({ campaignData }) =>
      useSmartTargetingTestSamplingSync({
        campaignData,
        accessToken: 'token',
        enabled: true,
        updateLevel,
        showError,
      }),
    { initialProps: { campaignData: campaign } }
  );
  expect(save).not.toHaveBeenCalled();
  expect(selection).not.toHaveBeenCalled();
  expect(start).not.toHaveBeenCalled();
  expect(updateLevel).not.toHaveBeenCalled();
  rerender({
    campaignData: {
      ...campaign,
      segment: { ...campaign.segment, smartTargetingScoreClasses: ['B'] },
    },
  });
  await waitFor(() => expect(start).toHaveBeenCalledTimes(1));
  expect(save.mock.calls[0][1].audience_grades).toEqual(['B']);
  expect(updateLevel).toHaveBeenCalledWith(
    expect.objectContaining({ smartTargetingScoreClassesDirty: false })
  );
  expect(showError).not.toHaveBeenCalled();
  unmount();
  jest.restoreAllMocks();
});
