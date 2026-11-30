import React from 'react';
import Button from '../../../components/ui/Button';
import { AdminCustomerManagementCopy } from '../translations';

interface SharesPaginationProps {
  page: number;
  pageSize: number;
  hasMore: boolean;
  loading: boolean;
  copy: AdminCustomerManagementCopy;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

const SharesPagination: React.FC<SharesPaginationProps> = ({
  page,
  pageSize,
  hasMore,
  loading,
  copy,
  onPageChange,
  onPageSizeChange,
}) => (
  <div className='flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between'>
    <div className='flex items-center gap-2 text-sm text-gray-600'>
      <span>{copy.pagination.page}</span>
      <span className='font-medium text-gray-900'>{page}</span>
    </div>
    <div className='flex flex-wrap items-center gap-3'>
      <label className='flex items-center gap-2 text-sm text-gray-600'>
        <span>{copy.pagination.pageSize}</span>
        <select
          value={pageSize}
          disabled={loading}
          onChange={event => onPageSizeChange(Number(event.target.value))}
          className='min-h-11 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-base text-gray-700 lg:min-h-0 lg:text-sm'
        >
          {PAGE_SIZE_OPTIONS.map(option => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <Button
        variant='outline'
        size='sm'
        className='min-h-11 lg:min-h-0'
        disabled={loading || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {copy.pagination.previous}
      </Button>
      <Button
        variant='outline'
        size='sm'
        className='min-h-11 lg:min-h-0'
        disabled={loading || !hasMore}
        onClick={() => onPageChange(page + 1)}
      >
        {copy.pagination.next}
      </Button>
    </div>
  </div>
);

export default SharesPagination;
