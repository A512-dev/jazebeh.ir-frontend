import React from 'react';
import { CalendarClock, Eye } from 'lucide-react';
import { AdminGetCampaignResponse } from '../../../types/admin';
import MobileExpandableFields from '../../../components/admin/MobileExpandableFields';
import { CampaignActionType } from '../constants';
import { AdminCampaignManagementCopy } from '../translations';
import {
  canRescheduleCampaign,
  formatCostPerMessage,
  formatCount,
  getLineNumberOrPlatformSettings,
  joinTextList,
} from '../utils';
import CampaignActionButtons from './CampaignActionButtons';
import CampaignStatusBadge from './CampaignStatusBadge';
import TruncatedTableCell from './TruncatedTableCell';

interface CampaignRowProps {
  rowNumber: number;
  campaign: AdminGetCampaignResponse;
  expanded: boolean;
  onToggleExpanded: () => void;
  copy: AdminCampaignManagementCopy;
  isActionSubmitting: boolean;
  formatDateTime: (value?: string | null) => string;
  resolveStatusLabel: (status?: string | null) => string;
  columnAlignClass: 'text-left' | 'text-right';
  onSelectAction: (
    campaign: AdminGetCampaignResponse,
    action: CampaignActionType
  ) => void;
  onOpenDetails: (campaign: AdminGetCampaignResponse) => void;
  onOpenReschedule: (campaign: AdminGetCampaignResponse) => void;
}

const CampaignRow: React.FC<CampaignRowProps> = ({
  rowNumber,
  campaign,
  expanded,
  onToggleExpanded,
  copy,
  isActionSubmitting,
  formatDateTime,
  resolveStatusLabel,
  columnAlignClass,
  onSelectAction,
  onOpenDetails,
  onOpenReschedule,
}) => {
  const detailsLabel = copy.table.actions.details;
  const rescheduleLabel = copy.table.actions.reschedule;
  const reschedulable = canRescheduleCampaign(
    campaign.status,
    campaign.scheduleat
  );
  const level3sText = joinTextList(campaign.level3s);
  const tagsText = joinTextList(campaign.tags);
  const lineNumberText = getLineNumberOrPlatformSettings(
    campaign.line_number,
    campaign.platform_settings_name,
    campaign.platform_settings_id
  );

  return (
    <tr className='block min-w-0 rounded border p-3 odd:bg-white even:bg-gray-50 lg:table-row lg:rounded-none lg:border-0 lg:p-0 [&>td]:hidden lg:[&>td]:table-cell'>
      <td className='!block min-w-0 space-y-2 break-words lg:!hidden'>
        <h2 className='font-semibold'>
          {campaign.title} <bdi>#{campaign.id}</bdi>
        </h2>
        <CampaignStatusBadge label={resolveStatusLabel(campaign.status)} />
        <dl className='grid grid-cols-[auto_1fr] gap-x-3 gap-y-1'>
          <dt>{copy.table.headers.customerFullName}</dt>
          <dd>{campaign.customer_full_name || copy.common.notAvailable}</dd>
          <dt>{copy.table.headers.bundleTitle}</dt>
          <dd>{campaign.bundle_title || copy.common.notAvailable}</dd>
          <dt>{copy.table.headers.platform}</dt>
          <dd>{campaign.platform || copy.common.notAvailable}</dd>
          <dt>{copy.table.headers.scheduleAt}</dt>
          <dd>
            {formatDateTime(campaign.scheduleat) || copy.common.notAvailable}
          </dd>
        </dl>
        <MobileExpandableFields
          id={`campaign-fields-${campaign.uuid}`}
          expanded={expanded}
          onToggle={onToggleExpanded}
          showMoreLabel={copy.common.showMore}
          showLessLabel={copy.common.showLess}
        >
          <dl className='grid min-w-0 grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-3 gap-y-2 break-words [&_dd]:min-w-0 [&_dd]:break-words'>
            <dt>{copy.table.headers.row}</dt>
            <dd>{rowNumber}</dd>
            <dt>{copy.table.headers.content}</dt>
            <dd>{campaign.content || copy.common.notAvailable}</dd>
            <dt>{copy.table.headers.adLink}</dt>
            <dd>{campaign.adlink || copy.common.notAvailable}</dd>
            <dt>{copy.table.headers.numAudience}</dt>
            <dd>
              {formatCount(campaign.num_audience) || copy.common.notAvailable}
            </dd>
            <dt>{copy.table.headers.costPerMessage}</dt>
            <dd>
              {formatCostPerMessage(campaign.budget, campaign.num_audience) ||
                copy.common.notAvailable}
            </dd>
            <dt>{copy.table.headers.level3s}</dt>
            <dd>{level3sText || copy.common.notAvailable}</dd>
            <dt>{copy.table.headers.tags}</dt>
            <dd>{tagsText || copy.common.notAvailable}</dd>
            <dt>{copy.table.headers.updatedAt}</dt>
            <dd>
              {formatDateTime(campaign.updated_at) || copy.common.notAvailable}
            </dd>
            <dt>{copy.table.headers.lineNumber}</dt>
            <dd>{lineNumberText || copy.common.notAvailable}</dd>
            <dt>{copy.table.headers.comment}</dt>
            <dd>{campaign.comment || copy.common.notAvailable}</dd>
            <dt>{copy.table.headers.agencyName}</dt>
            <dd>{campaign.agency_full_name || copy.common.notAvailable}</dd>
          </dl>
        </MobileExpandableFields>
        <CampaignActionButtons
          campaign={campaign}
          submitting={isActionSubmitting}
          copy={copy}
          onSelectAction={onSelectAction}
        />
        <div className='flex flex-wrap gap-2'>
          <button
            type='button'
            className='min-h-11 rounded border px-3 py-2'
            onClick={() => onOpenDetails(campaign)}
          >
            {detailsLabel}
          </button>
          <button
            type='button'
            className='min-h-11 rounded border px-3 py-2 disabled:opacity-50'
            disabled={!reschedulable}
            onClick={() => onOpenReschedule(campaign)}
          >
            {rescheduleLabel}
          </button>
        </div>
      </td>
      <td className={`border px-2 py-2 align-top ${columnAlignClass}`}>
        {rowNumber}
      </td>
      <td className={`border px-2 py-2 align-top ${columnAlignClass}`}>
        {campaign.id}
      </td>
      <TruncatedTableCell
        value={campaign.customer_full_name}
        emptyLabel={copy.common.notAvailable}
        alignClass={columnAlignClass}
      />
      <TruncatedTableCell
        value={campaign.bundle_title}
        emptyLabel={copy.common.notAvailable}
        alignClass={columnAlignClass}
      />
      <td className={`border px-2 py-2 align-top ${columnAlignClass}`}>
        {formatDateTime(campaign.scheduleat) || copy.common.notAvailable}
      </td>
      <td className={`border px-2 py-2 align-top ${columnAlignClass}`}>
        <CampaignStatusBadge label={resolveStatusLabel(campaign.status)} />
      </td>
      <td
        className={`border px-2 py-2 align-top whitespace-nowrap ${columnAlignClass}`}
      >
        <CampaignActionButtons
          campaign={campaign}
          submitting={isActionSubmitting}
          copy={copy}
          onSelectAction={onSelectAction}
        />
      </td>
      <td className={`border px-2 py-2 align-top ${columnAlignClass}`}>
        <button
          type='button'
          className='inline-flex items-center rounded border border-gray-300 p-2 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50'
          title={rescheduleLabel}
          aria-label={rescheduleLabel}
          onClick={() => onOpenReschedule(campaign)}
          disabled={!reschedulable}
        >
          <CalendarClock className='h-4 w-4' />
        </button>
      </td>
      <td className={`border px-2 py-2 align-top ${columnAlignClass}`}>
        <button
          type='button'
          className='inline-flex items-center rounded border border-gray-300 p-2 text-gray-700 transition hover:bg-gray-100'
          title={detailsLabel}
          aria-label={detailsLabel}
          onClick={() => onOpenDetails(campaign)}
        >
          <Eye className='h-4 w-4' />
        </button>
      </td>
      <TruncatedTableCell
        value={campaign.content}
        emptyLabel={copy.common.notAvailable}
        alignClass={columnAlignClass}
        maxLength={56}
      />
      <TruncatedTableCell
        value={campaign.adlink}
        emptyLabel={copy.common.notAvailable}
        alignClass={columnAlignClass}
        maxLength={56}
      />
      <td className={`border px-2 py-2 align-top ${columnAlignClass}`}>
        {campaign.platform || copy.common.notAvailable}
      </td>
      <td className={`border px-2 py-2 align-top ${columnAlignClass}`}>
        {formatCount(campaign.num_audience) || copy.common.notAvailable}
      </td>
      <td className={`border px-2 py-2 align-top ${columnAlignClass}`}>
        {formatCostPerMessage(campaign.budget, campaign.num_audience) ||
          copy.common.notAvailable}
      </td>
      <TruncatedTableCell
        value={campaign.title}
        emptyLabel={copy.common.notAvailable}
        alignClass={columnAlignClass}
      />
      <TruncatedTableCell
        value={level3sText}
        emptyLabel={copy.common.notAvailable}
        alignClass={columnAlignClass}
      />
      <TruncatedTableCell
        value={tagsText}
        emptyLabel={copy.common.notAvailable}
        alignClass={columnAlignClass}
      />
      <td className={`border px-2 py-2 align-top ${columnAlignClass}`}>
        {formatDateTime(campaign.updated_at) || copy.common.notAvailable}
      </td>
      <TruncatedTableCell
        value={lineNumberText}
        emptyLabel={copy.common.notAvailable}
        alignClass={columnAlignClass}
      />
      <TruncatedTableCell
        value={campaign.comment}
        emptyLabel={copy.common.notAvailable}
        alignClass={columnAlignClass}
      />
      <TruncatedTableCell
        value={campaign.agency_full_name}
        emptyLabel={copy.common.notAvailable}
        alignClass={columnAlignClass}
      />
    </tr>
  );
};

export default CampaignRow;
