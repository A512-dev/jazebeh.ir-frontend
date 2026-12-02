import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, jest } from '@jest/globals';
import { apiService } from '../../../services/api';
import type { CampaignSegment } from '../../../types/campaign';
import { useRestoredCapacityMonitor } from './useRestoredCapacityMonitor';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});
const calculation = {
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

it('retains the recovery error while a manual retry is pending', async () => {
  let finish!: (value: any) => void;
  jest
    .spyOn(apiService, 'getSmartTargetingCapacityCalculationById')
    .mockResolvedValueOnce({
      success: false,
      error: { code: 'FORBIDDEN' },
    } as any)
    .mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
  const update = jest.fn();
  const segment = {
    audienceTargetingMethod: 'standard',
    smartTargetingCapacityCalculation: calculation,
  } as CampaignSegment;
  const { result } = renderHook(() =>
    useRestoredCapacityMonitor('token', 'uuid', segment, update)
  );
  await waitFor(() => expect(result.current.errorCode).toBe('FORBIDDEN'));
  act(() => result.current.retry());
  await waitFor(() => expect(result.current.isChecking).toBe(true));
  expect(result.current.errorCode).toBe('FORBIDDEN');
  await act(async () => {
    finish({ success: true, data: { ...calculation, status: 'completed' } });
  });
  expect(result.current.errorCode).toBeNull();
});

it.each(['FORBIDDEN', 'UNAUTHORIZED', 'INVALID_CALCULATION_ID'])(
  'stops automatic retries after %s and permits an explicit recovery lookup',
  async code => {
    jest.useFakeTimers();
    const poll = jest
      .spyOn(apiService, 'getSmartTargetingCapacityCalculationById')
      .mockResolvedValueOnce({ success: false, error: { code } } as any)
      .mockResolvedValue({
        success: true,
        data: { ...calculation, status: 'completed' },
      } as any);
    const update = jest.fn();
    const segment = {
      audienceTargetingMethod: 'excel',
      smartTargetingCapacityCalculation: calculation,
    } as CampaignSegment;
    const { result } = renderHook(() =>
      useRestoredCapacityMonitor('token', 'uuid', segment, update)
    );
    await waitFor(() => expect(result.current.errorCode).toBe(code));
    await act(async () => {
      jest.advanceTimersByTime(180_000);
    });
    expect(poll).toHaveBeenCalledTimes(1);
    expect(update).not.toHaveBeenCalled();
    await act(async () => result.current.retry());
    expect(poll).toHaveBeenCalledTimes(2);
    expect(update).toHaveBeenCalledWith({
      smartTargetingCapacityCalculation: expect.objectContaining({
        status: 'completed',
      }),
    });
    expect(result.current.errorCode).toBeNull();
  }
);

it.each(['standard', 'excel'] as const)(
  'monitors an active %s draft through transient errors until completion',
  async mode => {
    jest.useFakeTimers();
    const completed = { ...calculation, status: 'completed' };
    const poll = jest
      .spyOn(apiService, 'getSmartTargetingCapacityCalculationById')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ success: true, data: completed } as any);
    const update = jest.fn();
    const segment = {
      audienceTargetingMethod: mode,
      smartTargetingCapacityCalculation: calculation,
    } as CampaignSegment;
    const { result, rerender, unmount } = renderHook(
      ({ segment }) =>
        useRestoredCapacityMonitor('token', 'uuid', segment, update),
      { initialProps: { segment } }
    );
    await waitFor(() => expect(result.current.isChecking).toBe(false));
    expect(poll).toHaveBeenCalledTimes(1);
    expect(update).not.toHaveBeenCalled();
    await act(async () => {
      jest.advanceTimersByTime(60_000);
    });
    expect(update).toHaveBeenCalledWith({
      smartTargetingCapacityCalculation: expect.objectContaining({
        status: 'completed',
      }),
    });
    rerender({
      segment: {
        ...segment,
        smartTargetingCapacityCalculation: completed,
      } as CampaignSegment,
    });
    await act(async () => {
      jest.advanceTimersByTime(120_000);
    });
    expect(poll).toHaveBeenCalledTimes(2);
    unmount();
  }
);

it('ignores a response after the draft changes', async () => {
  let resolve!: (value: any) => void;
  jest
    .spyOn(apiService, 'getSmartTargetingCapacityCalculationById')
    .mockImplementation(
      () =>
        new Promise(done => {
          resolve = done;
        })
    );
  const update = jest.fn();
  const segment = {
    audienceTargetingMethod: 'excel',
    smartTargetingCapacityCalculation: calculation,
  } as CampaignSegment;
  const { unmount } = renderHook(() =>
    useRestoredCapacityMonitor('token', 'uuid', segment, update)
  );
  unmount();
  await act(async () => {
    resolve({ success: true, data: { ...calculation, status: 'completed' } });
  });
  expect(update).not.toHaveBeenCalled();
});
