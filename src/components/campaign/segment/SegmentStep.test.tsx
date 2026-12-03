import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, jest as jestGlobals } from '@jest/globals';
import type { MockedFunction } from 'jest-mock';
import SegmentStep from './SegmentStep';
import { useCampaign } from '../../../hooks/useCampaign';
import * as monitor from './useRestoredCapacityMonitor';
import * as audienceSpecHook from './useAudienceSpec';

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
  useAudienceSpec: require('@jest/globals').jest.fn(() => ({
    spec: null,
    loading: false,
    error: null,
  })),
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
jestGlobals.mock('./SmartTargetingTagsTable', () => (props: any) => (
  <>
    <input aria-label='Tag search' />
    <button
      onClick={() => {
        props.onSelectionChange([1, 2], 1000, 'local');
        props.onSelectionOrderSyncChange(false);
      }}
    >
      Finish tag ordering
    </button>
  </>
));
jestGlobals.mock('./SmartTargetingExactCapacity', () => () => (
  <button>Calculate capacity</button>
));
jestGlobals.mock('./SmartTargetingTestSamplingConfiguration', () => () => (
  <input aria-label='Sample size' type='number' />
));

const mockUseCampaign = useCampaign as MockedFunction<typeof useCampaign>;

const setCampaignStatus = (status: string | null) => {
  jestGlobals
    .mocked(audienceSpecHook.useAudienceSpec)
    .mockReturnValue({ spec: null, loading: false, error: null } as any);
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
  it('persists a level switch and clears the previous level three selection', () => {
    setCampaignStatus(null);
    const campaign = mockUseCampaign();
    Object.assign(campaign.campaignData.segment, {
      audienceTargetingMethod: 'standard',
      level1: 'People',
      level2s: ['First'],
      level3s: ['Old'],
    });
    const spec = {
      People: {
        First: { items: { Old: {}, Other: {} } },
        Second: { items: { New: {}, Another: {} } },
      },
    };
    const spy = audienceSpecHook.useAudienceSpec as MockedFunction<
      typeof audienceSpecHook.useAudienceSpec
    >;
    spy.mockReturnValue({ spec, loading: false, error: null } as any);
    try {
      render(<SegmentStep />);
      jestGlobals.mocked(campaign.updateLevel).mockClear();
      fireEvent.click(screen.getByRole('radio', { name: 'Second' }));
      expect(campaign.updateLevel).toHaveBeenLastCalledWith(
        expect.objectContaining({ level2s: ['Second'], level3s: [] })
      );
    } finally {
      spy.mockReturnValue({ spec: null, loading: false, error: null } as any);
    }
  });
  it('clears order pending when synchronization finishes alongside a selection update', () => {
    setCampaignStatus(null);
    const campaign = mockUseCampaign();
    campaign.campaignData.segment.smartTargetingSelectionOrderPending = false;
    render(<SegmentStep />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Finish tag ordering' })
    );

    expect(campaign.updateLevel).toHaveBeenCalledWith(
      expect.objectContaining({ smartTargetingSelectionOrderPending: true })
    );
    expect(campaign.updateLevel).toHaveBeenLastCalledWith({
      smartTargetingSelectionOrderPending: false,
    });
  });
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
      const onError = jestGlobals.fn();
      const { unmount } = render(
        <SegmentStep onCapacityRecoveryErrorChange={onError} />
      );
      expect(onError).toHaveBeenCalledWith('FORBIDDEN');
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
      unmount();
      expect(onError).toHaveBeenLastCalledWith(null);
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
