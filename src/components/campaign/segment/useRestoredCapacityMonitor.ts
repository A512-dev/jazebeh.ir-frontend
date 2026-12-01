import { useCallback, useEffect, useState } from 'react';
import { apiService } from '../../../services/api';
import type { CampaignSegment } from '../../../types/campaign';
import {
  isSmartTargetingCapacityActive,
  normalizeSmartTargetingCapacityCalculation,
  SMART_TARGETING_CAPACITY_POLL_INTERVAL_MS,
} from '../../../utils/smartTargetingCapacity';

// Standard/Excel drafts can retain an active calculation from an earlier
// targeting mode. Keep their lock, but monitor without syncing Smart Targeting
// inputs or marking the calculation stale against unrelated selections.
export function useRestoredCapacityMonitor(
  token: string | null,
  uuid: string,
  segment: CampaignSegment,
  updateLevel: (changes: Partial<CampaignSegment>) => void
) {
  const [failure, setFailure] = useState<{
    uuid: string;
    id: number;
    code: string;
  } | null>(null);
  const [retryVersion, setRetryVersion] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const retry = useCallback(() => setRetryVersion(version => version + 1), []);
  const calculation = segment.smartTargetingCapacityCalculation;
  const enabled =
    segment.audienceTargetingMethod !== 'smart_targeting' &&
    isSmartTargetingCapacityActive(calculation);
  const calculationId = calculation?.calculation_id;

  useEffect(() => {
    setFailure(previous =>
      enabled && previous?.uuid === uuid && previous.id === calculationId
        ? previous
        : null
    );
    setIsChecking(false);
    if (!enabled) return;
    if (!uuid.trim()) {
      updateLevel({ smartTargetingCapacityCalculation: null });
      return;
    }
    if (!token || !calculationId) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      setIsChecking(true);
      let delay = SMART_TARGETING_CAPACITY_POLL_INTERVAL_MS;
      try {
        apiService.setAccessToken(token);
        const response =
          await apiService.getSmartTargetingCapacityCalculationById(
            uuid,
            calculationId,
            controller.signal
          );
        if (controller.signal.aborted) return;
        if (response.success && response.data) {
          const next = normalizeSmartTargetingCapacityCalculation(
            response.data
          );
          if (next) {
            setFailure(null);
            updateLevel({ smartTargetingCapacityCalculation: next });
            if (!isSmartTargetingCapacityActive(next)) return;
          }
        } else if (
          [
            'NOT_FOUND',
            'CAMPAIGN_NOT_FOUND',
            'SMART_TARGETING_CAPACITY_CALCULATION_NOT_FOUND',
          ].includes(response.error?.code || '')
        ) {
          updateLevel({ smartTargetingCapacityCalculation: null });
          return;
        } else if (
          [
            'UNAUTHORIZED',
            'FORBIDDEN',
            'CAMPAIGN_ACCESS_DENIED',
            'CAMPAIGN_UPDATE_NOT_ALLOWED',
            'INVALID_CALCULATION_ID',
            'INVALID_CAMPAIGN_UUID',
            'INVALID_REQUEST',
            'MISSING_CUSTOMER_ID',
          ].includes(response.error?.code || '')
        ) {
          // Access failure does not establish that the server job stopped.
          // Retain its lock, stop automatic retries and expose explicit recovery.
          setFailure({ uuid, id: calculationId, code: response.error!.code! });
          return;
        } else {
          delay = 60_000;
        }
      } catch {
        delay = 60_000;
      } finally {
        if (!controller.signal.aborted) setIsChecking(false);
      }
      if (!controller.signal.aborted)
        timer = setTimeout(() => void poll(), delay);
    };
    void poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [token, uuid, enabled, calculationId, updateLevel, retryVersion]);
  return {
    errorCode:
      enabled && failure?.uuid === uuid && failure.id === calculationId
        ? failure.code
        : null,
    isChecking,
    retry,
  };
}
