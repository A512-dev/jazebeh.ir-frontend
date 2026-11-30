import React, { useEffect, useState } from 'react';
import ModalShell from './ModalShell';
import MobileExpandableFields from '../../../components/admin/MobileExpandableFields';
import { AdminCustomerManagementCopy } from '../translations';
import { AdminCustomerDiscountHistoryItem } from '../../../types/admin';

interface DiscountsHistoryModalProps {
  isOpen: boolean;
  loading: boolean;
  error: string | null;
  items: AdminCustomerDiscountHistoryItem[] | null;
  copy: AdminCustomerManagementCopy;
  onClose: () => void;
  formatDateTime: (iso?: string | null) => string;
  formatNumber: (n?: number | null) => string;
}

const DiscountsHistoryModal: React.FC<DiscountsHistoryModalProps> = ({
  isOpen,
  loading,
  error,
  items,
  copy,
  onClose,
  formatDateTime,
  formatNumber,
}) => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (!isOpen) setExpandedIds(new Set());
  }, [isOpen]);

  useEffect(() => {
    const currentIds = new Set(
      (items || []).map(item => `${item.created_at}-${item.discount_rate}`)
    );
    setExpandedIds(current => {
      const next = new Set([...current].filter(id => currentIds.has(id)));
      return next.size === current.size ? current : next;
    });
  }, [items]);

  const toggleExpanded = (id: string) => {
    setExpandedIds(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <ModalShell
      isOpen={isOpen}
      title={copy.modals.discountsTitle}
      closeLabel={copy.modals.closeLabel}
      onClose={onClose}
      maxWidthClassName='sm:max-w-4xl'
    >
      {loading ? (
        <div className='text-sm text-gray-500'>{copy.common.loading}</div>
      ) : (
        <>
          <div className='hidden overflow-x-auto rounded-xl border border-gray-100 md:block'>
            <table className='min-w-full divide-y divide-gray-100 text-sm'>
              <thead className='bg-gray-50'>
                <tr>
                  <th className='px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                    #
                  </th>
                  <th className='px-4 py-2 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                    {copy.discountsTable.rate}
                  </th>
                  <th className='px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                    {copy.discountsTable.created}
                  </th>
                  <th className='px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                    {copy.discountsTable.expires}
                  </th>
                  <th className='px-4 py-2 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                    {copy.discountsTable.totalSent}
                  </th>
                  <th className='px-4 py-2 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                    {copy.discountsTable.agencyIncome}
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {error ? (
                  <tr>
                    <td
                      colSpan={6}
                      className='px-4 py-4 text-center text-red-600'
                    >
                      {error}
                    </td>
                  </tr>
                ) : items && items.length ? (
                  items.map((d, idx) => (
                    <tr
                      key={`${d.created_at}-${idx}`}
                      className='hover:bg-gray-50'
                    >
                      <td className='px-4 py-2'>{idx + 1}</td>
                      <td className='px-4 py-2 text-right'>
                        {typeof d.discount_rate === 'number'
                          ? `${(d.discount_rate * 100).toFixed(2)}%`
                          : '-'}
                      </td>
                      <td className='px-4 py-2'>
                        {formatDateTime(d.created_at)}
                      </td>
                      <td className='px-4 py-2'>
                        {formatDateTime(d.expires_at)}
                      </td>
                      <td className='px-4 py-2 text-right'>
                        {formatNumber(d.total_sent)}
                      </td>
                      <td className='px-4 py-2 text-right'>
                        {formatNumber(d.agency_share_with_tax)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className='px-4 py-4 text-center text-gray-500'
                    >
                      {copy.discountsTable.noData}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className='space-y-3 md:hidden'>
            {error ? (
              <p className='break-words py-4 text-center text-red-600'>
                {error}
              </p>
            ) : items && items.length ? (
              items.map((discount, index) => {
                const id = `${discount.created_at}-${discount.discount_rate}`;
                return (
                  <article
                    key={id}
                    className='min-w-0 rounded-xl border border-gray-200 p-3'
                  >
                    <dl className='grid min-w-0 grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-3 gap-y-1 break-words text-sm [&_dd]:min-w-0 [&_dd]:break-words'>
                      <dt>#</dt>
                      <dd>{index + 1}</dd>
                      <dt>{copy.discountsTable.rate}</dt>
                      <dd>
                        {typeof discount.discount_rate === 'number'
                          ? `${(discount.discount_rate * 100).toFixed(2)}%`
                          : '-'}
                      </dd>
                      <dt>{copy.discountsTable.created}</dt>
                      <dd>{formatDateTime(discount.created_at)}</dd>
                    </dl>
                    <MobileExpandableFields
                      id={`discount-fields-${id}`}
                      expanded={expandedIds.has(id)}
                      onToggle={() => toggleExpanded(id)}
                      showMoreLabel={copy.common.showMore}
                      showLessLabel={copy.common.showLess}
                    >
                      <dl className='grid min-w-0 grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-3 gap-y-2 break-words text-sm [&_dd]:min-w-0 [&_dd]:break-words'>
                        <dt>{copy.discountsTable.expires}</dt>
                        <dd>{formatDateTime(discount.expires_at)}</dd>
                        <dt>{copy.discountsTable.totalSent}</dt>
                        <dd>{formatNumber(discount.total_sent)}</dd>
                        <dt>{copy.discountsTable.agencyIncome}</dt>
                        <dd>{formatNumber(discount.agency_share_with_tax)}</dd>
                      </dl>
                    </MobileExpandableFields>
                  </article>
                );
              })
            ) : (
              <p className='py-4 text-center text-sm text-gray-500'>
                {copy.discountsTable.noData}
              </p>
            )}
          </div>
        </>
      )}
    </ModalShell>
  );
};

export default DiscountsHistoryModal;
