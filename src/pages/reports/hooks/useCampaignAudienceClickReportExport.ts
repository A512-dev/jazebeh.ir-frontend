import { useCallback, useEffect, useRef, useState } from 'react';
import {
  apiService,
  CampaignAudienceClickReportJob,
} from '../../../services/api';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { downloadBlob } from '../../wallet/utils/download';
import { ReportsCopy } from '../translations';

const FALLBACK_FILENAME = 'campaign_audience_click_report.xlsx';
const JOB_STORAGE_KEY = 'campaignAudienceClickReportJobId';
const POLL_INTERVAL_MS = 3000;

const getExportErrorMessage = (code: string | undefined, copy: ReportsCopy) => {
  switch ((code || '').trim().toUpperCase()) {
    case 'MISSING_ACCESS_TOKEN':
    case 'MISSING_CUSTOMER_ID':
    case 'UNAUTHORIZED':
      return copy.bulkClickReport.errors.unauthorized;
    case 'FORBIDDEN':
      return copy.bulkClickReport.errors.forbidden;
    case 'CAMPAIGN_IDS_REQUIRED':
    case 'CAMPAIGN_IDS_LIMIT_EXCEEDED':
    case 'CAMPAIGN_ID_INVALID':
    case 'CAMPAIGN_IDS_DUPLICATE':
    case 'INVALID_REQUEST':
    case 'VALIDATION_ERROR':
      return copy.bulkClickReport.errors.invalidSelection;
    case 'AUDIENCE_REPORT_NOT_AVAILABLE':
    case 'CAMPAIGN_NOT_FOUND':
    case 'CAMPAIGN_REPORT_JOB_NOT_FOUND':
    case 'CAMPAIGN_REPORT_JOB_OUTPUT_NOT_FOUND':
    case 'NOT_FOUND':
      return copy.bulkClickReport.errors.notFound;
    case 'CONFLICT_ERROR':
    case 'CAMPAIGN_REPORT_JOB_NOT_READY':
      return copy.bulkClickReport.errors.stillGenerating;
    case 'GONE':
    case 'CAMPAIGN_REPORT_JOB_EXPIRED':
      return copy.bulkClickReport.errors.expired;
    case 'CAMPAIGN_REPORT_JOB_LIMIT_EXCEEDED':
      return copy.bulkClickReport.errors.tooManyJobs;
    case 'CAMPAIGN_REPORT_TOO_LARGE':
      return copy.bulkClickReport.errors.tooLarge;
    case 'TIMEOUT_ERROR':
      return copy.bulkClickReport.errors.timeout;
    case 'NETWORK_ERROR':
      return copy.bulkClickReport.errors.network;
    case 'INVALID_RESPONSE':
      return copy.bulkClickReport.errors.invalidResponse;
    default:
      return copy.bulkClickReport.errors.fallback;
  }
};

export const useCampaignAudienceClickReportExport = (copy: ReportsCopy) => {
  const { accessToken } = useAuth();
  const { showError, showSuccess } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [job, setJob] = useState<CampaignAudienceClickReportJob | null>(null);
  const isExportingRef = useRef(false);
  const jobId = job?.id;
  const jobStatus = job?.status;

  const clearStoredJob = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(JOB_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const jobId = window.sessionStorage.getItem(JOB_STORAGE_KEY);
    if (jobId) {
      setJob({
        id: jobId,
        status: 'pending',
        campaign_ids: [],
        row_count: 0,
        sheet_count: 0,
        byte_size: 0,
        created_at: '',
      });
    }
  }, []);

  useEffect(() => {
    if (
      !jobId ||
      jobStatus === 'completed' ||
      jobStatus === 'failed' ||
      jobStatus === 'expired'
    ) {
      return;
    }

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      if (!accessToken) return;
      apiService.setAccessToken(accessToken);
      const response =
        await apiService.getCampaignAudienceClickReportJob(jobId);
      if (cancelled) return;

      if (!response.success || !response.data) {
        if (response.error?.code === 'CAMPAIGN_REPORT_JOB_EXPIRED') {
          clearStoredJob();
          setJob(current =>
            current ? { ...current, status: 'expired' } : current
          );
          return;
        }
        showError(getExportErrorMessage(response.error?.code, copy));
        clearStoredJob();
        setJob(null);
        return;
      }

      setJob(response.data);
      if (
        response.data.status === 'failed' ||
        response.data.status === 'expired'
      ) {
        clearStoredJob();
      }
      if (
        response.data.status === 'pending' ||
        response.data.status === 'processing'
      ) {
        timeoutId = setTimeout(poll, POLL_INTERVAL_MS);
      }
    };

    poll();
    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [accessToken, clearStoredJob, copy, jobId, jobStatus, showError]);

  const exportClickReport = useCallback(
    async (campaignIds: number[]) => {
      if (
        isExportingRef.current ||
        (job && job.status !== 'failed' && job.status !== 'expired')
      ) {
        return false;
      }

      const normalizedCampaignIds = Array.from(
        new Set(
          (Array.isArray(campaignIds) ? campaignIds : []).filter(
            id => Number.isInteger(id) && Number.isFinite(id) && id > 0
          )
        )
      );

      if (normalizedCampaignIds.length === 0) {
        showError(copy.bulkClickReport.errors.emptySelection);
        return false;
      }

      if (!accessToken) {
        showError(copy.bulkClickReport.errors.unauthorized);
        return false;
      }

      isExportingRef.current = true;
      setIsExporting(true);
      try {
        if (job) {
          clearStoredJob();
          setJob(null);
        }
        apiService.setAccessToken(accessToken);
        const response = await apiService.createCampaignAudienceClickReportJob(
          normalizedCampaignIds
        );

        if (!response.success || !response.data?.id) {
          showError(getExportErrorMessage(response.error?.code, copy));
          return false;
        }

        setJob(response.data);
        if (typeof window !== 'undefined') {
          window.sessionStorage.setItem(JOB_STORAGE_KEY, response.data.id);
        }
        return true;
      } catch {
        showError(copy.bulkClickReport.errors.fallback);
        return false;
      } finally {
        isExportingRef.current = false;
        setIsExporting(false);
      }
    },
    [accessToken, clearStoredJob, copy, job, showError]
  );

  const downloadClickReport = useCallback(async () => {
    if (!job || job.status !== 'completed' || isDownloading) return false;
    if (!accessToken) {
      showError(copy.bulkClickReport.errors.unauthorized);
      return false;
    }

    setIsDownloading(true);
    try {
      apiService.setAccessToken(accessToken);
      const response = await apiService.downloadCampaignAudienceClickReportJob(
        job.id
      );
      if (!response.success || !response.blob) {
        if (response.message === 'CAMPAIGN_REPORT_JOB_EXPIRED') {
          clearStoredJob();
          setJob(current =>
            current ? { ...current, status: 'expired' } : current
          );
        }
        showError(getExportErrorMessage(response.message, copy));
        return false;
      }

      downloadBlob(response.blob, response.filename || FALLBACK_FILENAME);
      showSuccess(copy.bulkClickReport.success);
      return true;
    } finally {
      setIsDownloading(false);
    }
  }, [
    accessToken,
    clearStoredJob,
    copy,
    isDownloading,
    job,
    showError,
    showSuccess,
  ]);

  return {
    exportClickReport,
    downloadClickReport,
    job,
    isExporting,
    isDownloading,
  };
};
