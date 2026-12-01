import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, jest as jestGlobals } from '@jest/globals';
import type { MockedFunction } from 'jest-mock';
import SegmentStep from './SegmentStep';
import { useCampaign } from '../../../hooks/useCampaign';
import * as monitor from './useRestoredCapacityMonitor';

jestGlobals.mock('../../../hooks/useCampaign');
jestGlobals.mock('../../../hooks/useAuth', () => ({
  useAuth: () => ({ accessToken: null, user: null }),
}));
jestGlobals.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));
jestGlobals.mock('../../../hooks/useToast', () => ({
  useToast: () => ({ showError: () => undefined }),
}));
jestGlobals.mock('../../../hooks/useMediaUpload', () => ({
  useMediaUpload: () => ({ uploadMedia: () => undefined, isUploading: false }),
}));
jestGlobals.mock('../../../hooks/useCampaignValidation', () => ({
  useCampaignValidation: () => ({ isStepCompleted: () => true }),
}));
jestGlobals.mock('./useAudienceSpec', () => ({
  useAudienceSpec: () => ({ spec: null, loading: false, error: null }),
}));
jestGlobals.mock('../content/useLineNumbers', () => ({
  useLineNumbers: () => ({
    lineNumberOptions: [],
    isLoading: false,
    error: null,
  }),
}));
jestGlobals.mock('./useSmartTargetingTestSamplingSync', () => ({
  useSmartTargetingTestSamplingSync: () => undefined,
}));
jestGlobals.mock('../content/BundleInfoCard', () => () => (
  <select aria-label='Bundle'>
    <option>Bundle</option>
  </select>
));
jestGlobals.mock('../content/LineNumberCard', () => () => (
  <select aria-label='Line number'>
    <option>Line</option>
  </select>
));
jestGlobals.mock('./SmartTargetingTagsTable', () => () => (
  <input aria-label='Tag search' />
));
jestGlobals.mock('./SmartTargetingExactCapacity', () => () => (
  <button>Calculate capacity</button>
));
jestGlobals.mock('./SmartTargetingTestSamplingConfiguration', () => () => (
  <input aria-label='Sample size' type='number' />
));

const mockUseCampaign = useCampaign as MockedFunction<typeof useCampaign>;

const setCampaignStatus = (status: string | null) => {
  mockUseCampaign.mockReturnValue({
    campaignData: {
      uuid: '',
      segment: {
        campaignTitle: 'Campaign',
        platform: 'sms',
        phase: 'test',
        audienceTargetingMethod: 'smart_targeting',
        job: '-',
        jobCategory: '-',
        selectedTagIds: [1],
        smartTargetingCapacityCalculation: status ? { status } : null,
      },
      content: { lineNumber: '' },
      budget: {},
    },
    updateLevel: jestGlobals.fn(),
    updateContent: jestGlobals.fn(),
    replaceCampaignData: jestGlobals.fn(),
    resetCampaign: jestGlobals.fn(),
    ensureCampaignCreated: jestGlobals.fn(),
    isCampaignCreationPending: false,
  } as any);
};

describe('SegmentStep capacity lock', () => {
  it('offers recovery controls outside the locked form after a permanent monitor failure', () => {
    const retry = jestGlobals.fn();
    const recovery = jestGlobals
      .spyOn(monitor, 'useRestoredCapacityMonitor')
      .mockReturnValue({ errorCode: 'FORBIDDEN', isChecking: false, retry });
    try {
      setCampaignStatus('calculating');
      const campaign = mockUseCampaign();
      campaign.campaignData.uuid = 'uuid';
      campaign.campaignData.segment.audienceTargetingMethod = 'standard';
      render(<SegmentStep />);
      expect(screen.getByLabelText('Bundle').matches(':disabled')).toBe(true);
      expect(screen.getByRole('alert')).toBeTruthy();
      const retryButton = screen.getByRole('button', { name: 'Retry' });
      expect(retryButton.matches(':disabled')).toBe(false);
      fireEvent.click(retryButton);
      expect(retry).toHaveBeenCalledTimes(1);
      const resetButton = screen
        .getAllByRole('button', { name: 'Reset' })
        .find(button => !button.matches(':disabled'))!;
      fireEvent.click(resetButton);
      expect(campaign.resetCampaign).toHaveBeenCalledTimes(1);
    } finally {
      recovery.mockRestore();
    }
  });

  it('keeps an uncertain automatic selection locked while allowing the draft to be reset', () => {
    setCampaignStatus(null);
    const campaign = mockUseCampaign();
    campaign.campaignData.uuid = 'uuid';
    campaign.campaignData.segment.smartTargetingAutoSelectionState =
      'uncertain';
    render(<SegmentStep />);
    expect(screen.getByLabelText('Bundle').matches(':disabled')).toBe(true);
    expect(screen.getByRole('alert')).toBeTruthy();
    const reset = screen
      .getAllByRole('button', { name: 'Reset' })
      .find(button => !button.matches(':disabled'))!;
    fireEvent.click(reset);
    expect(campaign.resetCampaign).toHaveBeenCalledTimes(1);
  });
  it.each(['standard', 'excel'] as const)(
    'keeps %s inputs locked until its restored calculation terminates',
    mode => {
      setCampaignStatus('calculating');
      const campaign = mockUseCampaign();
      campaign.campaignData.uuid = 'uuid';
      campaign.campaignData.segment.audienceTargetingMethod = mode;
      const { rerender } = render(<SegmentStep />);
      expect(screen.getByLabelText('Bundle').matches(':disabled')).toBe(true);
      expect(
        screen.getByPlaceholderText(/campaign/i).matches(':disabled')
      ).toBe(true);
      campaign.campaignData.segment.smartTargetingCapacityCalculation = {
        status: 'expired',
      } as any;
      rerender(<SegmentStep />);
      expect(screen.getByLabelText('Bundle').matches(':disabled')).toBe(false);
      expect(
        screen.getByPlaceholderText(/campaign/i).matches(':disabled')
      ).toBe(false);
    }
  );
  it('locks all segment fields during a start or active calculation and unlocks on expiry', () => {
    setCampaignStatus(null);
    const { rerender } = render(<SegmentStep capacityStartPending />);
    const fields = () => [
      screen.getByLabelText('Bundle'),
      screen.getByLabelText('Line number'),
      screen.getByPlaceholderText(/campaign/i),
      screen.getByRole('radio', { name: /sms/i }),
      screen.getByLabelText('Tag search'),
      screen.getByLabelText('Sample size'),
      screen.getByRole('button', { name: 'Calculate capacity' }),
    ];
    fields().forEach(field => expect(field.matches(':disabled')).toBe(true));

    setCampaignStatus('calculating');
    rerender(<SegmentStep />);
    fields().forEach(field => expect(field.matches(':disabled')).toBe(true));

    setCampaignStatus('expired');
    rerender(<SegmentStep />);
    fields().forEach(field => expect(field.matches(':disabled')).toBe(false));
  });
});
