import type { MockedFunction } from 'jest-mock';
import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, jest } from '@jest/globals';
import { apiService } from '../../../services/api';
import SmartTargetingExactCapacity from './SmartTargetingExactCapacity';
import { campaignLevelI18n } from './segmentTranslations';

jest.mock('../../../services/api');
jest.mock('../../../hooks/useAuth', () => ({
  useAuth: () => ({ accessToken: 'token' }),
}));
jest.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));

beforeEach(() => {
  jest.resetAllMocks();
});

it.each(['CAMPAIGN_NOT_FOUND', 'UNAUTHORIZED', 'FORBIDDEN'])(
  'releases an ambiguous capacity start after %s',
  async errorCode => {
    jest.useFakeTimers();
    const current =
      apiService.getCurrentSmartTargetingCapacityCalculation as MockedFunction<
        typeof apiService.getCurrentSmartTargetingCapacityCalculation
      >;
    const start =
      apiService.startSmartTargetingCapacityCalculation as MockedFunction<
        typeof apiService.startSmartTargetingCapacityCalculation
      >;
    current.mockResolvedValueOnce({
      success: false,
      message: 'NOT_FOUND',
      error: { code: 'NOT_FOUND' },
    });
    current.mockResolvedValue({
      success: false,
      message: errorCode,
      error: { code: errorCode },
    });
    start.mockResolvedValue({
      success: false,
      message: 'NETWORK_ERROR',
      error: { code: 'NETWORK_ERROR' },
    });
    const pending = jest.fn();
    const copy = campaignLevelI18n.en.smartTargeting.exactCapacity;
    try {
      render(
        <SmartTargetingExactCapacity
          campaignUuid='uuid'
          selectedTagIds={[1]}
          selectedRawCapacity={1000}
          selectionIsDirty={false}
          selectedScoreClasses={['A', 'B', 'C']}
          scoreClassesAreDirty={false}
          initialCalculation={null}
          onSelectionPersisted={jest.fn()}
          onScoreClassesChange={jest.fn()}
          onCalculationChange={jest.fn()}
          onStartPendingChange={pending}
          copy={copy}
        />
      );
      await waitFor(() =>
        expect(
          (
            screen.getByRole('button', {
              name: copy.calculate,
            }) as HTMLButtonElement
          ).disabled
        ).toBe(false)
      );
      await act(async () => {
        screen.getByRole('button', { name: copy.calculate }).click();
      });
      await waitFor(() =>
        expect(pending.mock.calls[pending.mock.calls.length - 1]).toEqual([
          true,
        ])
      );
      await act(async () => {
        jest.advanceTimersByTime(10000);
      });
      expect(current).toHaveBeenCalledTimes(2);
      expect(pending.mock.calls[pending.mock.calls.length - 1]).toEqual([
        false,
      ]);
      await act(async () => {
        jest.advanceTimersByTime(120000);
      });
      expect(current).toHaveBeenCalledTimes(2);
      expect(pending.mock.calls[pending.mock.calls.length - 1]).toEqual([
        false,
      ]);
      expect(
        (
          screen.getByRole('button', {
            name: copy.calculate,
          }) as HTMLButtonElement
        ).disabled
      ).toBe(false);
    } finally {
      jest.useRealTimers();
    }
  }
);

it.each(['score classes', 'tag selection'])(
  'keeps a confirmed active job locked after a timed-out start with saved %s',
  async dirty => {
    jest.useFakeTimers();
    const active = {
      calculation_id: 42,
      campaign_id: 7,
      bundle_id: 3,
      status: 'calculating',
      is_current: true,
      recalculation_required: false,
      selected_score_classes: ['A'],
      selected_tag_count: 1,
      created_at: '2026-11-30T00:00:00Z',
    };
    (apiService.getCurrentSmartTargetingCapacityCalculation as any)
      .mockResolvedValueOnce({ success: false, error: { code: 'NOT_FOUND' } })
      .mockResolvedValue({ success: true, data: active });
    (
      apiService.startSmartTargetingCapacityCalculation as any
    ).mockResolvedValue({ success: false, error: { code: 'TIMEOUT_ERROR' } });
    (
      apiService.getSmartTargetingCapacityCalculationById as any
    ).mockResolvedValue({
      success: true,
      data: {
        ...active,
        status: 'calculated',
        usable_unique_audience_count: 800,
      },
    });
    const copy = campaignLevelI18n.en.smartTargeting.exactCapacity;
    const pending = jest.fn(),
      changed = jest.fn();
    try {
      render(
        <SmartTargetingExactCapacity
          campaignUuid='uuid'
          inputKey='saved-A'
          inputsArePersisted={false}
          selectedTagIds={[1]}
          selectedRawCapacity={1000}
          selectedScoreClasses={['A']}
          selectionIsDirty={dirty === 'tag selection'}
          scoreClassesAreDirty={dirty === 'score classes'}
          initialCalculation={null}
          ensureCampaignCreated={async () => ({
            success: true,
            uuid: 'uuid',
            selectionPersisted: true,
          })}
          onSelectionPersisted={jest.fn()}
          onScoreClassesChange={jest.fn()}
          onCalculationChange={changed}
          onStartPendingChange={pending}
          copy={copy}
        />
      );
      await waitFor(() =>
        expect(
          (
            screen.getByRole('button', {
              name: copy.calculate,
            }) as HTMLButtonElement
          ).disabled
        ).toBe(false)
      );
      await act(async () => {
        screen.getByRole('button', { name: copy.calculate }).click();
      });
      await act(async () => {
        jest.advanceTimersByTime(10000);
      });
      expect(changed).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 'calculating' }),
        'lookup',
        'saved-A'
      );
      expect(
        (
          screen.getByRole('button', {
            name: copy.calculating,
          }) as HTMLButtonElement
        ).disabled
      ).toBe(true);
      await act(async () => {
        jest.advanceTimersByTime(10000);
      });
      expect(
        apiService.getSmartTargetingCapacityCalculationById
      ).toHaveBeenCalledTimes(1);
      expect(changed).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 'calculated' }),
        'poll',
        'saved-A'
      );
    } finally {
      jest.useRealTimers();
    }
  }
);
