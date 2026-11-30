import React, { useEffect, useState } from 'react';
import Button from '../../../components/ui/Button';
import MobileExpandableFields from '../../../components/admin/MobileExpandableFields';
import { AdminCustomerManagementCopy } from '../translations';
import { AdminCustomersSharesResponse } from '../../../types/admin';

interface CustomersTableProps {
  items: AdminCustomersSharesResponse['items'];
  expansionResetKey: number;
  loading: boolean;
  error: string | null;
  copy: AdminCustomerManagementCopy;
  onToggleActive: (customerId: number, current?: boolean | null) => void;
  onViewDetails: (customerId: number) => void;
  onShowDiscounts: (customerId: number) => void;
  toggleLoadingId: number | null;
  formatNumber: (n?: number | null) => string;
  toPct: (v?: number | null) => string;
}

const CustomersTable: React.FC<CustomersTableProps> = ({
  items,
  expansionResetKey,
  loading,
  error,
  copy,
  onToggleActive,
  onViewDetails,
  onShowDiscounts,
  toggleLoadingId,
  formatNumber,
  toPct,
}) => {
  const headers = copy.table.headers;
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setExpandedIds(new Set());
  }, [expansionResetKey]);

  useEffect(() => {
    const currentIds = new Set(
      items.map((item, index) =>
        item.customer_id === undefined
          ? `customer-${item.company_name}-${item.full_name}-${index}`
          : `customer-${item.customer_id}`
      )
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

  const customerIdentity = (item: (typeof items)[number], index: number) =>
    item.customer_id === undefined
      ? `customer-${item.company_name}-${item.full_name}-${index}`
      : `customer-${item.customer_id}`;

  return (
    <div className='overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm'>
      <div className='hidden overflow-x-auto md:block'>
        <table className='min-w-full divide-y divide-gray-100 text-sm'>
          <thead className='bg-gray-50'>
            <tr>
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.row}
              </th>
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.customerName}
              </th>
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.representativeName}
              </th>
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.agencyName}
              </th>
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.accountType}
              </th>
              {/* <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                {headers.isActive}
              </th> */}
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.toggle}
              </th>
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.totalSent}
              </th>
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.clickRate}
              </th>
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.agencyIncome}
              </th>
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.systemIncome}
              </th>
              {/* <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">
                {headers.tax}
              </th> */}
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.details}
              </th>
              <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide'>
                {headers.discounts}
              </th>
            </tr>
          </thead>
          <tbody className='divide-y divide-gray-100'>
            {loading ? (
              <tr>
                <td
                  colSpan={14}
                  className='px-6 py-6 text-center text-gray-500'
                >
                  {copy.common.loading}
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={14} className='px-6 py-6 text-center text-red-600'>
                  {error}
                </td>
              </tr>
            ) : !items || items.length === 0 ? (
              <tr>
                <td
                  colSpan={14}
                  className='px-6 py-6 text-center text-gray-500'
                >
                  {copy.table.noData}
                </td>
              </tr>
            ) : (
              items.map((it, idx) => (
                <tr
                  key={customerIdentity(it, idx)}
                  className='hover:bg-gray-50'
                >
                  <td className='px-4 py-3 text-center text-gray-900'>
                    {idx + 1}
                  </td>
                  <td className='px-4 py-3 text-center text-gray-900'>
                    {it.company_name || '-'}
                  </td>
                  <td className='px-4 py-3 text-center text-gray-700'>
                    {it.full_name ||
                      `${it.first_name} ${it.last_name}`.trim() ||
                      '-'}
                  </td>
                  <td className='px-4 py-3 text-center text-gray-700'>
                    {it.referrer_agency_name || '-'}
                  </td>
                  <td className='px-4 py-3 text-center text-gray-700'>
                    {it.account_type_name || '-'}
                  </td>
                  {/* <td className="px-4 py-3 text-center text-gray-700">
                    {typeof it.is_active === 'boolean'
                      ? (it.is_active ? copy.common.yes : copy.common.no)
                      : '-'}
                  </td> */}
                  <td className='px-4 py-3 text-center'>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() =>
                        onToggleActive(
                          it.customer_id || 0,
                          it.is_active ?? null
                        )
                      }
                      disabled={toggleLoadingId === (it.customer_id || 0)}
                    >
                      {toggleLoadingId === (it.customer_id || 0)
                        ? copy.common.loading
                        : it.is_active
                          ? copy.actions.deactivate
                          : copy.actions.activate}
                    </Button>
                  </td>
                  <td className='px-4 py-3 text-center text-gray-700'>
                    {formatNumber(it.total_sent)}
                  </td>
                  <td className='px-4 py-3 text-center text-gray-700'>
                    {toPct(it.click_rate)}
                  </td>
                  <td className='px-4 py-3 text-center text-gray-700'>
                    {formatNumber(it.agency_share_with_tax)}
                  </td>
                  <td className='px-4 py-3 text-center text-gray-700'>
                    {formatNumber(it.system_share)}
                  </td>
                  {/* <td className="px-4 py-3 text-right text-gray-700">{formatNumber(it.tax_share)}</td> */}
                  <td className='px-4 py-3 text-center'>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => onViewDetails(it.customer_id || 0)}
                    >
                      {copy.actions.view}
                    </Button>
                  </td>
                  <td className='px-4 py-3 text-center'>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => onShowDiscounts(it.customer_id || 0)}
                    >
                      {copy.actions.show}
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className='space-y-3 p-3 md:hidden'>
        {loading ? (
          <p className='py-6 text-center text-gray-500'>
            {copy.common.loading}
          </p>
        ) : error ? (
          <p className='break-words py-6 text-center text-red-600'>{error}</p>
        ) : !items || items.length === 0 ? (
          <p className='py-6 text-center text-gray-500'>{copy.table.noData}</p>
        ) : (
          items.map((item, index) => {
            const id = customerIdentity(item, index);
            const customerName = item.company_name || '-';
            const representativeName =
              item.full_name ||
              `${item.first_name} ${item.last_name}`.trim() ||
              '-';
            const active = item.is_active === true;
            const actionId = item.customer_id || 0;

            return (
              <article
                key={id}
                className='min-w-0 rounded-xl border border-gray-200 bg-white p-3'
              >
                <div className='flex min-w-0 items-start justify-between gap-3'>
                  <div className='min-w-0 break-words'>
                    <h2 className='font-semibold text-gray-900'>
                      {customerName}
                    </h2>
                    <p className='mt-1 break-words text-sm text-gray-600'>
                      {headers.representativeName}: {representativeName}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}
                  >
                    {headers.isActive}:{' '}
                    {active ? copy.common.yes : copy.common.no}
                  </span>
                </div>

                <div className='mt-3 flex flex-wrap gap-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    className='min-h-11'
                    onClick={() =>
                      onToggleActive(actionId, item.is_active ?? null)
                    }
                    disabled={toggleLoadingId === actionId}
                  >
                    {toggleLoadingId === actionId
                      ? copy.common.loading
                      : active
                        ? copy.actions.deactivate
                        : copy.actions.activate}
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    className='min-h-11'
                    onClick={() => onViewDetails(actionId)}
                  >
                    {headers.details}
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    className='min-h-11'
                    onClick={() => onShowDiscounts(actionId)}
                  >
                    {headers.discounts}
                  </Button>
                </div>

                <MobileExpandableFields
                  id={`customer-fields-${id}`}
                  expanded={expandedIds.has(id)}
                  onToggle={() => toggleExpanded(id)}
                  showMoreLabel={copy.common.showMore}
                  showLessLabel={copy.common.showLess}
                >
                  <dl className='grid min-w-0 grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-3 gap-y-2 break-words text-sm [&_dd]:min-w-0 [&_dd]:break-words'>
                    <dt>{headers.row}</dt>
                    <dd>{index + 1}</dd>
                    <dt>{headers.agencyName}</dt>
                    <dd>{item.referrer_agency_name || '-'}</dd>
                    <dt>{headers.accountType}</dt>
                    <dd>{item.account_type_name || '-'}</dd>
                    <dt>{headers.totalSent}</dt>
                    <dd>{formatNumber(item.total_sent)}</dd>
                    <dt>{headers.clickRate}</dt>
                    <dd>{toPct(item.click_rate)}</dd>
                    <dt>{headers.agencyIncome}</dt>
                    <dd>{formatNumber(item.agency_share_with_tax)}</dd>
                    <dt>{headers.systemIncome}</dt>
                    <dd>{formatNumber(item.system_share)}</dd>
                  </dl>
                </MobileExpandableFields>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};

export default CustomersTable;
