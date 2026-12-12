import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useToast } from '../../../hooks/useToast';
import { apiService } from '../../../services/api';
import { CampaignData } from '../../../types/campaign';
import { PlatformSettingsItem } from '../../../types/platformSettings';
import { handleCampaignFlowError } from '../common/CampaignFlowErrorHandler';
import { budgetI18n } from './budgetTranslations';
import {
  getTestMessageChecks,
  getTestMessageValidationErrorCode,
  TestMessageValidationErrorCode,
} from './testMessageValidation';

interface UseCampaignTestMessageParams {
  campaignData: CampaignData;
  activePlatformSettings: PlatformSettingsItem[];
  accessToken: string | null;
  language: string;
  targetPhoneNumber: string;
}

const isValidLocalTargetPhoneNumber = (value: string) => /^9\d{9}$/.test(value);
const ATTEMPT_STORAGE_KEY = 'campaign-test-send-attempt';

interface TestSendAttempt {
  campaignUuid: string;
  recipient: string;
  campaignVersion: string;
  key: string;
  unresolved: boolean;
  reviewId?: number | string;
}

const readAttempt = (): TestSendAttempt | null => {
  try {
    const raw = window.localStorage.getItem(ATTEMPT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TestSendAttempt) : null;
  } catch {
    return null;
  }
};

const saveAttempt = (attempt: TestSendAttempt | null) => {
  try {
    if (attempt) window.localStorage.setItem(ATTEMPT_STORAGE_KEY, JSON.stringify(attempt));
    else window.localStorage.removeItem(ATTEMPT_STORAGE_KEY);
  } catch {
    // The request still uses its in-memory key when browser storage is unavailable.
  }
};

const getOutcomeMessage = (response: any, fallback: string, reviewInProgress: string) => {
  const code = response?.error?.code || '';
  if (code === 'CAMPAIGN_TEST_SEND_REVIEW_IN_PROGRESS') return reviewInProgress;
  if (code === 'CAMPAIGN_TEST_SEND_REVIEW_BLOCKED') return response.message;
  if (code === 'CAMPAIGN_TEST_SEND_DELIVERY_UNCERTAIN') return response.message;
  if (response?.success) {
    const delivery = response.data?.delivery;
    const review = response.data?.review_result;
    const statusOf = (value: any) =>
      typeof value === 'string'
        ? value.toLowerCase()
        : typeof value?.status === 'string'
          ? value.status.toLowerCase()
          : typeof value?.result === 'string'
            ? value.result.toLowerCase()
            : '';
    const failedStatuses = ['failed', 'blocked', 'rejected', 'declined', 'uncertain', 'in_progress'];
    const hasFailureStatus = (value: any) => {
      const status = statusOf(value);
      return failedStatuses.some(failure => status.includes(failure));
    };

    // The backend's top-level success can still contain a blocked or uncertain
    // delivery/review result, but acceptance wording in its data message means
    // the automatic review completed and the test was accepted.
    if (hasFailureStatus(delivery) || hasFailureStatus(review)) {
      return response.data?.message || response.message || fallback;
    }
    const dataMessage = String(response.data?.message || '').toLowerCase();
    if (dataMessage.includes('accepted')) return null;
    if (delivery?.accepted === false || review?.accepted === false) {
      return response.data?.message || response.message || fallback;
    }
  }
  return null;
};

const getValidationMessage = (
  errorCode: TestMessageValidationErrorCode,
  language: 'en' | 'fa'
) => {
  const copy = budgetI18n[language];
  switch (errorCode) {
    case 'MISSING_CAMPAIGN_UUID':
      return copy.testMessageMissingCampaign;
    case 'MISSING_CONTENT':
      return copy.testMessageContentRequired;
    case 'MISSING_ADLINK':
      return copy.testMessageAdlinkRequired;
    case 'MISSING_PLATFORM_SETTINGS':
      return copy.testMessagePlatformSettingsRequired;
    case 'MISSING_LINE_NUMBER':
      return copy.testMessageLineNumberRequired;
    default:
      return copy.testMessageUnknownError;
  }
};

export const useCampaignTestMessage = ({
  campaignData,
  activePlatformSettings,
  accessToken,
  language,
  targetPhoneNumber,
}: UseCampaignTestMessageParams) => {
  const { showError, showSuccess } = useToast();
  const [isSending, setIsSending] = useState(false);
  const [isReviewPending, setIsReviewPending] = useState(false);
  const inFlightRef = useRef(false);
  const accessTokenRef = useRef(accessToken);
  const normalizedLanguage: 'en' | 'fa' = language === 'fa' ? 'fa' : 'en';
  const copy = budgetI18n[normalizedLanguage];
  const reviewInProgress = normalizedLanguage === 'fa' ? 'بررسی در حال انجام است.' : 'Review in progress';

  const checks = useMemo(
    () => getTestMessageChecks(campaignData, activePlatformSettings),
    [campaignData, activePlatformSettings]
  );
  const validationErrorCode = useMemo(
    () => getTestMessageValidationErrorCode(checks),
    [checks]
  );
  const isReady = validationErrorCode === null;

  useEffect(() => {
    const attempt = readAttempt();
    const recipient = `+98${targetPhoneNumber.trim()}`;
    setIsReviewPending(Boolean(attempt?.unresolved && attempt.campaignUuid === campaignData.uuid && attempt.recipient === recipient && attempt.campaignVersion === JSON.stringify(campaignData)));
  }, [campaignData, targetPhoneNumber]);

  useEffect(() => {
    accessTokenRef.current = accessToken;
    inFlightRef.current = false;
    setIsSending(false);
  }, [accessToken]);

  const sendTestMessage = useCallback(async () => {
    if (inFlightRef.current) return;

    if (!accessToken) {
      showError(copy.testMessageAuthenticationRequired);
      return;
    }

    if (validationErrorCode) {
      showError(getValidationMessage(validationErrorCode, normalizedLanguage));
      return;
    }

    const normalizedTargetPhoneNumber = targetPhoneNumber.trim();
    if (!isValidLocalTargetPhoneNumber(normalizedTargetPhoneNumber)) {
      showError(copy.testMessageTargetPhoneInvalid);
      return;
    }

    inFlightRef.current = true;
    setIsSending(true);
    setIsReviewPending(false);

    try {
      const requestToken = accessToken;
      apiService.setAccessToken(accessToken);
      const campaignVersion = JSON.stringify(campaignData);
      const recipient = `+98${normalizedTargetPhoneNumber}`;
      const previous = readAttempt();
      const sameRequest = previous?.campaignUuid === campaignData.uuid && previous.recipient === recipient && previous.campaignVersion === campaignVersion;
      const attempt: TestSendAttempt = sameRequest && previous.unresolved
        ? previous
        : { campaignUuid: campaignData.uuid, recipient, campaignVersion, key: crypto.randomUUID(), unresolved: false };
      saveAttempt(attempt);
      const response = await apiService.sendCampaignTestMessage(
        campaignData.uuid,
        {
          target_phone_number: recipient,
          idempotency_key: attempt.key,
        }
      );
      if (accessTokenRef.current !== requestToken) return;

      if (response.success) {
        const outcome = getOutcomeMessage(response, copy.testMessageSuccess, reviewInProgress);
        const processing = response.data?.review_result === 'in_progress' || response.error?.code === 'CAMPAIGN_TEST_SEND_REVIEW_IN_PROGRESS';
        attempt.unresolved = Boolean(processing);
        attempt.reviewId = response.data?.review_id;
        saveAttempt(attempt.unresolved ? attempt : null);
        setIsReviewPending(Boolean(processing));
        if (outcome) showError(outcome);
        else showSuccess(copy.testMessageSuccess);
        return;
      }
      const code = response.error?.code;
      const outcome = getOutcomeMessage(response, copy.testMessageUnknownError, reviewInProgress);
      if (code === 'CAMPAIGN_TEST_SEND_IDEMPOTENCY_KEY_REQUIRED' || code === 'CAMPAIGN_TEST_SEND_IDEMPOTENCY_KEY_INVALID') {
        showError(copy.testMessageUnknownError);
        return;
      }
      if (code === 'CAMPAIGN_TEST_SEND_IDEMPOTENCY_CONFLICT') {
        showError(copy.testMessageIdempotencyConflict);
        return;
      }
      if (code === 'CAMPAIGN_TEST_SEND_INPUTS_CHANGED') {
        showError(copy.testMessageInputsChanged);
        return;
      }
      if (code === 'CAMPAIGN_TEST_SEND_REVIEW_IN_PROGRESS' || code === 'CAMPAIGN_TEST_SEND_DELIVERY_UNCERTAIN') {
        attempt.unresolved = true;
        attempt.reviewId = response.error?.details?.review_id;
        saveAttempt(attempt);
        setIsReviewPending(code === 'CAMPAIGN_TEST_SEND_REVIEW_IN_PROGRESS');
      }
      showError(outcome || handleCampaignFlowError(response, normalizedLanguage));
    } catch {
      // The server may have accepted the send before the connection was lost.
      const attempt = readAttempt();
      if (attempt?.campaignUuid === campaignData.uuid) {
        attempt.unresolved = true;
        saveAttempt(attempt);
        setIsReviewPending(true);
      }
      showError(copy.testMessageNetworkError);
    } finally {
      inFlightRef.current = false;
      setIsSending(false);
    }
  }, [
    accessToken,
    campaignData.uuid,
    copy.testMessageAuthenticationRequired,
    copy.testMessageNetworkError,
    copy.testMessageSuccess,
    copy.testMessageTargetPhoneInvalid,
    normalizedLanguage,
    showError,
    showSuccess,
    targetPhoneNumber,
    validationErrorCode,
    copy.testMessageIdempotencyConflict,
    copy.testMessageInputsChanged,
  ]);

  return {
    isSending,
    isReady,
    checks,
    validationErrorCode,
    sendTestMessage,
    isReviewPending,
  };
};
