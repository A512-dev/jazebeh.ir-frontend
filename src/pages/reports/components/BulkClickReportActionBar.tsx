import React from 'react';
import { ReportsCopy } from '../translations';
import { CampaignAudienceClickReportJob } from '../../../services/api';

interface BulkClickReportActionBarProps {
  copy: ReportsCopy;
  selectedCount: number;
  isSubmitting: boolean;
  isDownloading: boolean;
  job: CampaignAudienceClickReportJob | null;
  onSubmit: () => void;
  onDownload: () => void;
}

const BulkClickReportActionBar: React.FC<BulkClickReportActionBarProps> = ({
  copy,
  selectedCount,
  isSubmitting,
  isDownloading,
  job,
  onSubmit,
  onDownload,
}) => (
  <div className='mt-6 flex flex-col gap-3 rounded-lg border border-gray-200 bg-white px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between'>
    <div className='text-sm text-gray-700'>
      {job ? (
        <>
          <p>{copy.bulkClickReport.jobStatus(job.status)}</p>
          {job.status === 'processing' &&
          (job.row_count != null || job.sheet_count != null) ? (
            <p className='mt-1 text-gray-500'>
              {copy.bulkClickReport.progress(job.row_count, job.sheet_count)}
            </p>
          ) : null}
          {job.status === 'completed' ? (
            <p className='mt-1 text-gray-500'>
              {copy.bulkClickReport.expiryHint}
            </p>
          ) : null}
          {job.status === 'failed' && job.error_message ? (
            <p className='mt-1 text-red-600'>{job.error_message}</p>
          ) : null}
        </>
      ) : (
        copy.bulkClickReport.selectionCount(selectedCount)
      )}
    </div>

    <button
      type='button'
      onClick={job?.status === 'completed' ? onDownload : onSubmit}
      disabled={
        isSubmitting ||
        isDownloading ||
        (job?.status !== 'completed' && selectedCount === 0) ||
        (Boolean(job) &&
          job?.status !== 'completed' &&
          job?.status !== 'failed' &&
          job?.status !== 'expired')
      }
      className='inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300'
    >
      {isSubmitting || isDownloading
        ? copy.bulkClickReport.submitting
        : job?.status === 'completed'
          ? copy.bulkClickReport.download
          : copy.bulkClickReport.button}
    </button>
  </div>
);

export default BulkClickReportActionBar;
