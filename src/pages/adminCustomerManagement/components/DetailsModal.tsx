import React, { useEffect, useState } from 'react';
import ModalShell from './ModalShell';
import Button from '../../../components/ui/Button';
import MobileExpandableFields from '../../../components/admin/MobileExpandableFields';
import { AdminCustomerManagementCopy } from '../translations';
import { AdminCustomerWithCampaignsResponse } from '../../../types/admin';

interface DetailsModalProps {
  isOpen: boolean;
  loading: boolean;
  error: string | null;
  details: AdminCustomerWithCampaignsResponse | null;
  copy: AdminCustomerManagementCopy;
  onClose: () => void;
  onViewCampaign: (campaignId: number) => void;
  formatDateTime: (iso?: string | null) => string;
  formatNumber: (n?: number | null) => string;
  toPct: (v?: number | null) => string;
}

const DetailsModal: React.FC<DetailsModalProps> = ({
  isOpen,
  loading,
  error,
  details,
  copy,
  onClose,
  onViewCampaign,
  formatDateTime,
  formatNumber,
  toPct,
}) => {
  const fields = copy.detailsFields;
  const [expandedCampaignIds, setExpandedCampaignIds] = useState<Set<string>>(
    () => new Set()
  );

  useEffect(() => {
    if (!isOpen) setExpandedCampaignIds(new Set());
  }, [isOpen]);

  useEffect(() => {
    const campaignIds = new Set((details?.campaigns || []).map(c => c.uuid));
    setExpandedCampaignIds(current => {
      const next = new Set([...current].filter(id => campaignIds.has(id)));
      return next.size === current.size ? current : next;
    });
  }, [details?.campaigns]);

  const toggleCampaign = (uuid: string) => {
    setExpandedCampaignIds(current => {
      const next = new Set(current);
      if (next.has(uuid)) next.delete(uuid);
      else next.add(uuid);
      return next;
    });
  };

  return (
    <ModalShell
      isOpen={isOpen}
      title={copy.modals.detailsTitle}
      closeLabel={copy.modals.closeLabel}
      onClose={onClose}
      maxWidthClassName='max-w-6xl'
    >
      {loading && (
        <div className='text-sm text-gray-500'>{copy.common.loading}</div>
      )}
      {error && !loading && (
        <div className='break-words text-sm text-red-600'>{error}</div>
      )}
      {!loading && !error && !details && (
        <div className='text-sm text-gray-500'>{copy.modals.detailsNoData}</div>
      )}
      {!loading && !error && details && (
        <div className='space-y-6'>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            <InfoItem label={fields.id} value={details.customer.id} />
            <InfoItem label={fields.uuid} value={details.customer.uuid} />
            <InfoItem
              label={fields.agencyRefererCode}
              value={details.customer.agency_referer_code}
            />
            <InfoItem
              label={fields.accountType}
              value={details.customer.account_type_name}
            />
            <InfoItem
              label={fields.company}
              value={details.customer.company_name || '-'}
            />
            <InfoItem
              label={fields.nationalId}
              value={details.customer.national_id || '-'}
            />
            <InfoItem
              label={fields.companyPhone}
              value={details.customer.company_phone || '-'}
            />
            <InfoItem
              label={fields.companyAddress}
              value={details.customer.company_address || '-'}
            />
            <InfoItem
              label={fields.postalCode}
              value={details.customer.postal_code || '-'}
            />
            <InfoItem
              label={fields.representativeFirstName}
              value={details.customer.representative_first_name}
            />
            <InfoItem
              label={fields.representativeLastName}
              value={details.customer.representative_last_name}
            />
            <InfoItem
              label={fields.mobile}
              value={details.customer.representative_mobile}
            />
            <InfoItem label={fields.email} value={details.customer.email} />
            <InfoItem
              label={fields.shebaNumber}
              value={details.customer.sheba_number || '-'}
            />
            <InfoItem
              label={fields.referrerAgencyId}
              value={
                typeof details.customer.referrer_agency_id === 'number'
                  ? details.customer.referrer_agency_id
                  : '-'
              }
            />
            <InfoItem
              label={fields.isEmailVerified}
              value={
                details.customer.is_email_verified
                  ? copy.common.yes
                  : copy.common.no
              }
            />
            <InfoItem
              label={fields.isMobileVerified}
              value={
                details.customer.is_mobile_verified
                  ? copy.common.yes
                  : copy.common.no
              }
            />
            <InfoItem
              label={fields.isActive}
              value={
                details.customer.is_active ? copy.common.yes : copy.common.no
              }
            />
            <InfoItem
              label={fields.createdAt}
              value={formatDateTime(details.customer.created_at)}
            />
            <InfoItem
              label={fields.updatedAt}
              value={formatDateTime(details.customer.updated_at)}
            />
            <InfoItem
              label={fields.emailVerifiedAt}
              value={formatDateTime(details.customer.email_verified_at)}
            />
            <InfoItem
              label={fields.mobileVerifiedAt}
              value={formatDateTime(details.customer.mobile_verified_at)}
            />
            <InfoItem
              label={fields.lastLoginAt}
              value={formatDateTime(details.customer.last_login_at)}
            />
          </div>

          <div className='border-t border-gray-200 pt-5 text-center'>
            <div className='text-xs uppercase tracking-[0.2em] text-gray-400'>
              {copy.modals.campaignsSectionTitle}
            </div>
            <div className='mx-auto mt-3 hidden overflow-x-auto rounded-xl border border-gray-100 lg:block'>
              <table className='min-w-full divide-y divide-gray-100 text-sm'>
                <thead className='bg-gray-50'>
                  <tr>
                    <th className='px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                      #
                    </th>
                    <th className='px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                      {copy.campaignsTable.title}
                    </th>
                    <th className='px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                      {copy.campaignsTable.lineNumber}
                    </th>
                    <th className='px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                      {copy.campaignsTable.level3s}
                    </th>
                    <th className='px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                      {copy.campaignsTable.audience}
                    </th>
                    <th className='px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                      {copy.campaignsTable.sent}
                    </th>
                    <th className='px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                      {copy.campaignsTable.clickRate}
                    </th>
                    <th className='px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                      {copy.campaignsTable.status}
                    </th>
                    <th className='px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                      {copy.campaignsTable.created}
                    </th>
                    <th className='px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                      {copy.campaignsTable.schedule}
                    </th>
                    {/* <th className="px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide">{copy.campaignsTable.delivered}</th> */}
                    <th className='px-3 py-2 text-centered text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                      {copy.campaignsTable.details}
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {details.campaigns.length === 0 ? (
                    <tr>
                      <td
                        colSpan={12}
                        className='px-4 py-4 text-center text-gray-500'
                      >
                        {copy.campaignsTable.noData}
                      </td>
                    </tr>
                  ) : (
                    details.campaigns.map((c, idx) => (
                      <tr
                        key={`${c.title || 'untitled'}-${idx}`}
                        className='hover:bg-gray-50'
                      >
                        <td className='px-3 py-2'>{idx + 1}</td>
                        <td className='px-3 py-2'>{c.title || '-'}</td>
                        <td className='px-3 py-2'>{c.line_number || '-'}</td>
                        <td className='px-3 py-2'>
                          {c.level3s?.length ? c.level3s.join('، ') : '-'}
                        </td>
                        <td className='px-3 py-2 text-right'>
                          {formatNumber(c.num_audience)}
                        </td>
                        <td className='px-3 py-2 text-right'>
                          {formatNumber(c.total_sent)}
                        </td>
                        <td className='px-3 py-2 text-right'>
                          {toPct(c.click_rate)}
                        </td>
                        <td className='px-3 py-2'>{c.status}</td>
                        <td className='px-3 py-2'>
                          {formatDateTime(c.created_at)}
                        </td>
                        <td className='px-3 py-2'>
                          {formatDateTime(c.scheduleat)}
                        </td>
                        {/* <td className="px-3 py-2 text-right">{formatNumber(c.total_delivered)}</td> */}
                        <td className='px-3 py-2 text-center'>
                          <Button
                            variant='outline'
                            size='sm'
                            className='min-h-11 lg:min-h-0'
                            onClick={() =>
                              onViewCampaign(c.campaign_id || c.id || 0)
                            }
                          >
                            {copy.actions.view}
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className='mt-3 space-y-3 lg:hidden'>
              {details.campaigns.length === 0 ? (
                <p className='py-4 text-center text-sm text-gray-500'>
                  {copy.campaignsTable.noData}
                </p>
              ) : (
                details.campaigns.map((campaign, index) => {
                  const campaignId = campaign.uuid;
                  const summaryId = `customer-campaign-fields-${campaignId}`;
                  return (
                    <article
                      key={campaignId}
                      className='min-w-0 rounded-xl border border-gray-200 p-3 text-start'
                    >
                      <h3 className='break-words font-semibold text-gray-900'>
                        {campaign.title || '-'}
                      </h3>
                      <dl className='mt-2 grid min-w-0 grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-3 gap-y-1 break-words text-sm [&_dd]:min-w-0 [&_dd]:break-words'>
                        <dt>{copy.campaignsTable.status}</dt>
                        <dd>{campaign.status || '-'}</dd>
                        <dt>{copy.campaignsTable.schedule}</dt>
                        <dd>{formatDateTime(campaign.scheduleat)}</dd>
                      </dl>
                      <Button
                        variant='outline'
                        size='sm'
                        className='mt-3 min-h-11'
                        onClick={() =>
                          onViewCampaign(
                            campaign.campaign_id || campaign.id || 0
                          )
                        }
                      >
                        {copy.campaignsTable.details}
                      </Button>
                      <MobileExpandableFields
                        id={summaryId}
                        expanded={expandedCampaignIds.has(campaignId)}
                        onToggle={() => toggleCampaign(campaignId)}
                        showMoreLabel={copy.common.showMore}
                        showLessLabel={copy.common.showLess}
                      >
                        <dl className='grid min-w-0 grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-3 gap-y-2 break-words text-sm [&_dd]:min-w-0 [&_dd]:break-words'>
                          <dt>#</dt>
                          <dd>{index + 1}</dd>
                          <dt>{copy.campaignsTable.lineNumber}</dt>
                          <dd>{campaign.line_number || '-'}</dd>
                          <dt>{copy.campaignsTable.level3s}</dt>
                          <dd>
                            {campaign.level3s?.length
                              ? campaign.level3s.join('، ')
                              : '-'}
                          </dd>
                          <dt>{copy.campaignsTable.audience}</dt>
                          <dd>{formatNumber(campaign.num_audience)}</dd>
                          <dt>{copy.campaignsTable.sent}</dt>
                          <dd>{formatNumber(campaign.total_sent)}</dd>
                          <dt>{copy.campaignsTable.clickRate}</dt>
                          <dd>{toPct(campaign.click_rate)}</dd>
                          <dt>{copy.campaignsTable.created}</dt>
                          <dd>{formatDateTime(campaign.created_at)}</dd>
                        </dl>
                      </MobileExpandableFields>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </ModalShell>
  );
};

const InfoItem: React.FC<{ label: string; value: React.ReactNode }> = ({
  label,
  value,
}) => (
  <div className='rounded-xl border border-gray-100 bg-gray-50/70 p-3'>
    <div className='text-xs uppercase tracking-wide text-gray-500'>{label}</div>
    <div className='mt-1 text-sm text-gray-900 break-words'>{value}</div>
  </div>
);

export default DetailsModal;
