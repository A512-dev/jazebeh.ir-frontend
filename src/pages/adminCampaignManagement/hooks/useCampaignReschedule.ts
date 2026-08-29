import { useCallback, useState } from 'react';
import { AdminGetCampaignResponse } from '../../../types/admin';
import {
  RESCHEDULE_MIN_LEAD_MINUTES,
  RESCHEDULE_HOUR_END,
  RESCHEDULE_HOUR_START,
} from '../constants';
import { adminCampaignManagementApi } from '../api';
import { AdminCampaignManagementCopy } from '../translations';
import { canRescheduleCampaign, toDateTimeLocalInputValue } from '../utils';

interface UseCampaignRescheduleOptions {
  copy: AdminCampaignManagementCopy;
  showError: (message: string) => void;
  showSuccess: (message: string) => void;
  onRescheduled: (campaignUuid: string, scheduleAtUtc: string) => void;
}

const TEHRAN_TIMEZONE = 'Asia/Tehran';

const tehranDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TEHRAN_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const getTehranParts = (date: Date) => {
  const parts = tehranDateFormatter.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find(item => item.type === type)?.value);

  return {
    year: part('year'),
    month: part('month'),
    day: part('day'),
    hour: part('hour'),
    minute: part('minute'),
    second: part('second'),
  };
};

const getTehranHour = (date: Date): number => getTehranParts(date).hour;

// react-multi-date-picker renders native Date values in the browser timezone.
// Give it a local Date with Tehran wall-clock fields so the Persian picker is
// consistently Tehran-based, regardless of the admin's device timezone.
const toTehranPickerDate = (date: Date): Date => {
  const { year, month, day, hour, minute, second } = getTehranParts(date);
  return new Date(year, month - 1, day, hour, minute, second);
};

const tehranWallTimeToUtc = (localDate: Date): Date => {
  const utcWallTime = Date.UTC(
    localDate.getFullYear(),
    localDate.getMonth(),
    localDate.getDate(),
    localDate.getHours(),
    localDate.getMinutes(),
    localDate.getSeconds()
  );
  let result = new Date(utcWallTime);

  // Resolve the Tehran offset for that wall time. Repeating handles offset
  // transitions without relying on the browser's timezone.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const parts = getTehranParts(result);
    const renderedWallTime = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second
    );
    result = new Date(result.getTime() - (renderedWallTime - utcWallTime));
  }

  return result;
};

const getDefaultRescheduleDate = (): Date => {
  const date = new Date(Date.now() + RESCHEDULE_MIN_LEAD_MINUTES * 60 * 1000);

  // The picker is minute-based, so round up to keep the default valid.
  if (date.getSeconds() || date.getMilliseconds()) {
    date.setMinutes(date.getMinutes() + 1, 0, 0);
  }

  return date;
};

export const useCampaignReschedule = ({
  copy,
  showError,
  showSuccess,
  onRescheduled,
}: UseCampaignRescheduleOptions) => {
  const [campaign, setCampaign] = useState<AdminGetCampaignResponse | null>(
    null
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [enInputValue, setEnInputValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingScheduleAtUtc, setPendingScheduleAtUtc] = useState<
    string | null
  >(null);
  const [submitting, setSubmitting] = useState(false);

  const minFutureDate = getDefaultRescheduleDate();
  const minLocalDateTimeValue = toDateTimeLocalInputValue(minFutureDate);

  const mapErrorByCode = useCallback(
    (code?: string) => {
      switch ((code || '').trim().toUpperCase()) {
        case 'CAMPAIGN_NOT_FOUND':
          return copy.errors.rescheduleCampaignNotFound;
        case 'INVALID_STATE':
          return copy.errors.rescheduleInvalidState;
        case 'SCHEDULE_TIME_REQUIRED':
          return copy.errors.rescheduleDateRequired;
        case 'SCHEDULE_TIME_TOO_CLOSE_TO_CURRENT':
        case 'SCHEDULE_TIME_TOO_SOON':
          return copy.errors.rescheduleDateTooSoon;
        case 'SCHEDULE_TIME_OUTSIDE_WINDOW':
          return copy.errors.rescheduleOutsideAllowedHours;
        case 'SCHEDULE_TIME_MUST_BE_UTC':
          return copy.errors.rescheduleUtcRequired;
        case 'VALIDATION_ERROR':
        case 'INVALID_REQUEST':
        case 'ADMIN_RESCHEDULE_CAMPAIGN_FAILED':
          return copy.errors.rescheduleValidationFailed;
        case 'UNAUTHORIZED':
          return copy.errors.unauthorized;
        case 'NETWORK_ERROR':
          return copy.errors.network;
        default:
          return copy.errors.rescheduleFailed;
      }
    },
    [copy.errors]
  );

  const openRescheduleModal = useCallback(
    (nextCampaign: AdminGetCampaignResponse) => {
      const defaultDate = getDefaultRescheduleDate();

      setCampaign(nextCampaign);
      setSelectedDate(defaultDate);
      setEnInputValue(toDateTimeLocalInputValue(defaultDate));
      setValidationError(null);
      setConfirmOpen(false);
      setPendingScheduleAtUtc(null);
      setSubmitting(false);
    },
    []
  );

  const closeRescheduleModal = useCallback(() => {
    setCampaign(null);
    setSelectedDate(null);
    setEnInputValue('');
    setValidationError(null);
    setConfirmOpen(false);
    setPendingScheduleAtUtc(null);
    setSubmitting(false);
  }, []);

  const onEnDateTimeChange = useCallback((value: string) => {
    setEnInputValue(value);
    setValidationError(null);

    if (!value) {
      setSelectedDate(null);
      return;
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      setSelectedDate(null);
      return;
    }

    setSelectedDate(parsed);
  }, []);

  const onFaDateTimeChange = useCallback((value: unknown) => {
    setValidationError(null);

    if (!value) {
      setSelectedDate(null);
      setEnInputValue('');
      return;
    }

    try {
      const jsDate =
        typeof value === 'object' && value && 'toDate' in (value as object)
          ? (value as { toDate: () => Date }).toDate()
          : new Date(value as string | number | Date);

      if (Number.isNaN(jsDate.getTime())) {
        setSelectedDate(null);
        setEnInputValue('');
        return;
      }

      const tehranDate = tehranWallTimeToUtc(jsDate);
      setSelectedDate(tehranDate);
      setEnInputValue(toDateTimeLocalInputValue(tehranDate));
    } catch {
      setSelectedDate(null);
      setEnInputValue('');
    }
  }, []);

  const validateSelection = useCallback((): string | null => {
    if (!selectedDate || Number.isNaN(selectedDate.getTime())) {
      return copy.errors.rescheduleDateRequired;
    }

    const hour = getTehranHour(selectedDate);
    if (hour < RESCHEDULE_HOUR_START || hour > RESCHEDULE_HOUR_END) {
      return copy.errors.rescheduleOutsideAllowedHours;
    }

    const minMs = Date.now() + RESCHEDULE_MIN_LEAD_MINUTES * 60 * 1000;
    if (selectedDate.getTime() < minMs) {
      return copy.errors.rescheduleDateTooSoon;
    }

    return null;
  }, [selectedDate, copy.errors]);

  const requestRescheduleConfirmation = useCallback(() => {
    if (
      campaign &&
      !canRescheduleCampaign(campaign.status, campaign.scheduleat)
    ) {
      setValidationError(copy.errors.rescheduleNotAllowed);
      showError(copy.errors.rescheduleNotAllowed);
      return;
    }

    const validationMessage = validateSelection();
    if (validationMessage) {
      setValidationError(validationMessage);
      showError(validationMessage);
      return;
    }

    if (!selectedDate) return;

    setPendingScheduleAtUtc(selectedDate.toISOString());
    setConfirmOpen(true);
  }, [
    campaign,
    copy.errors.rescheduleNotAllowed,
    selectedDate,
    showError,
    validateSelection,
  ]);

  const cancelConfirmation = useCallback(() => {
    if (submitting) return;
    setConfirmOpen(false);
  }, [submitting]);

  const submitReschedule = useCallback(async () => {
    if (!campaign || !pendingScheduleAtUtc || submitting) return;

    const campaignId =
      typeof campaign.id === 'number' && campaign.id > 0 ? campaign.id : null;
    if (!campaignId) {
      showError(copy.errors.missingNumericId);
      return;
    }

    setSubmitting(true);

    try {
      const response = await adminCampaignManagementApi.rescheduleCampaign({
        campaign_id: campaignId,
        schedule_at: pendingScheduleAtUtc,
      });

      if (!response.success) {
        const message =
          mapErrorByCode(response.error?.code) ||
          response.message ||
          copy.errors.rescheduleFailed;
        setValidationError(message);
        showError(message);
        return;
      }

      onRescheduled(campaign.uuid, pendingScheduleAtUtc);
      showSuccess(response.message || copy.modal.rescheduleSuccess);
      closeRescheduleModal();
    } catch {
      const message = copy.errors.network;
      setValidationError(message);
      showError(message);
    } finally {
      setSubmitting(false);
    }
  }, [
    campaign,
    closeRescheduleModal,
    copy.errors.missingNumericId,
    copy.errors.network,
    copy.errors.rescheduleFailed,
    copy.modal.rescheduleSuccess,
    mapErrorByCode,
    onRescheduled,
    pendingScheduleAtUtc,
    showError,
    showSuccess,
    submitting,
  ]);

  return {
    campaign,
    selectedDate,
    enInputValue,
    minFutureDate,
    faPickerDate: selectedDate ? toTehranPickerDate(selectedDate) : null,
    faMinPickerDate: toTehranPickerDate(minFutureDate),
    minLocalDateTimeValue,
    validationError,
    confirmOpen,
    submitting,
    openRescheduleModal,
    closeRescheduleModal,
    onEnDateTimeChange,
    onFaDateTimeChange,
    requestRescheduleConfirmation,
    cancelConfirmation,
    submitReschedule,
  };
};
