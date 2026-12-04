import React, { useEffect, useState } from 'react';
import { AdminLineNumberReportItem } from '../../../types/admin';
import MobileExpandableFields from '../../../components/admin/MobileExpandableFields';
import { AdminLineNumbersCopy } from '../translations';

interface LineNumbersReportTableProps {
  copy: AdminLineNumbersCopy;
  items: AdminLineNumberReportItem[];
  loading: boolean;
  error: string | null;
}

const LineNumbersReportTable: React.FC<LineNumbersReportTableProps> = ({
  copy,
  items,
  loading,
  error,
}) => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const currentIds = new Set(items.map(item => item.line_number));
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
    <section className='mt-8'>
      <h2 className='mb-3 text-lg font-medium text-gray-900'>
        {copy.report.title}
      </h2>

      {loading ? (
        <div className='rounded border border-dashed border-gray-300 px-4 py-8 text-sm text-gray-500'>
          {copy.common.loading}
        </div>
      ) : (
        <div className='hidden overflow-x-auto rounded border border-gray-200 lg:block'>
          <table className='min-w-full text-sm'>
            <thead className='bg-gray-50 text-gray-700'>
              <tr>
                <th className='border-b px-3 py-2 text-center'>
                  {copy.report.lineNumber}
                </th>
                <th className='border-b px-3 py-2 text-center'>
                  {copy.report.totalSent}
                </th>
                <th className='border-b px-3 py-2 text-center'>
                  {copy.report.totalPartsSent}
                </th>
                <th className='border-b px-3 py-2 text-center'>
                  {copy.report.totalArrivedPartsSent}
                </th>
                <th className='border-b px-3 py-2 text-center'>
                  {copy.report.totalNonArrivedPartsSent}
                </th>
                <th className='border-b px-3 py-2 text-center'>
                  {copy.report.totalIncome}
                </th>
                <th className='border-b px-3 py-2 text-center'>
                  {copy.report.totalCost}
                </th>
              </tr>
            </thead>
            <tbody>
              {error ? (
                <tr>
                  <td
                    colSpan={7}
                    className='px-3 py-6 text-center text-red-600'
                  >
                    {error}
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className='px-3 py-6 text-center text-gray-500'
                  >
                    {copy.report.noItems}
                  </td>
                </tr>
              ) : (
                items.map((item, index) => (
                  <tr
                    key={`${item.line_number}-${index}`}
                    className='border-b last:border-b-0 odd:bg-white even:bg-gray-50'
                  >
                    <td className='px-3 py-2'>{item.line_number}</td>
                    <td className='px-3 py-2'>{item.total_sent}</td>
                    <td className='px-3 py-2'>{item.total_parts_sent}</td>
                    <td className='px-3 py-2'>
                      {item.total_arrived_parts_sent}
                    </td>
                    <td className='px-3 py-2'>
                      {item.total_non_arrived_parts_sent}
                    </td>
                    <td className='px-3 py-2'>{item.total_income}</td>
                    <td className='px-3 py-2'>{item.total_cost}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
      {!loading && (
        <div className='space-y-3 lg:hidden'>
          {error ? (
            <div className='rounded border border-red-200 bg-red-50 p-4 text-sm text-red-700'>
              {error}
            </div>
          ) : items.length === 0 ? (
            <div className='rounded border border-gray-200 bg-white p-4 text-sm text-gray-500'>
              {copy.report.noItems}
            </div>
          ) : (
            items.map(item => {
              const identity = item.line_number;
              return (
                <article
                  key={identity}
                  className='min-w-0 rounded border border-gray-200 bg-white p-4 shadow-sm'
                >
                  <h3 className='break-words font-semibold text-gray-900'>
                    {copy.report.lineNumber}: {item.line_number}
                  </h3>
                  <dl className='mt-3 grid min-w-0 grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-3 gap-y-2 break-words text-sm [&_dd]:min-w-0 [&_dd]:break-words'>
                    <dt className='text-gray-500'>{copy.report.totalSent}</dt>
                    <dd>{item.total_sent}</dd>
                  </dl>
                  <MobileExpandableFields
                    id={`line-number-report-fields-${identity}`}
                    expanded={expandedIds.has(identity)}
                    onToggle={() => toggleExpanded(identity)}
                    showMoreLabel={copy.common.showMore}
                    showLessLabel={copy.common.showLess}
                  >
                    <dl className='grid min-w-0 grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-3 gap-y-2 break-words text-sm [&_dd]:min-w-0 [&_dd]:break-words'>
                      <dt className='text-gray-500'>
                        {copy.report.totalPartsSent}
                      </dt>
                      <dd>{item.total_parts_sent}</dd>
                      <dt className='text-gray-500'>
                        {copy.report.totalArrivedPartsSent}
                      </dt>
                      <dd>{item.total_arrived_parts_sent}</dd>
                      <dt className='text-gray-500'>
                        {copy.report.totalNonArrivedPartsSent}
                      </dt>
                      <dd>{item.total_non_arrived_parts_sent}</dd>
                      <dt className='text-gray-500'>
                        {copy.report.totalIncome}
                      </dt>
                      <dd>{item.total_income}</dd>
                      <dt className='text-gray-500'>{copy.report.totalCost}</dt>
                      <dd>{item.total_cost}</dd>
                    </dl>
                  </MobileExpandableFields>
                </article>
              );
            })
          )}
        </div>
      )}
    </section>
  );
};

export default LineNumbersReportTable;
