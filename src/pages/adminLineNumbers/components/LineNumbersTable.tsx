import React, { useState } from 'react';
import { AdminLineNumberDTO } from '../../../types/admin';
import { AdminLineNumbersCopy } from '../translations';
import { formatBooleanLabel, getDisplayValue } from '../utils';

interface LineNumbersTableProps {
  copy: AdminLineNumbersCopy;
  items: AdminLineNumberDTO[];
  loading: boolean;
  error: string | null;
  hasOrderChanges: boolean;
  savingOrder: boolean;
  updatingPriceFactorFor: string | null;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onSaveOrder: () => void;
  onUpdatePriceFactor: (
    lineNumber: string,
    priceFactor: string
  ) => Promise<boolean>;
}

const LineNumbersTable: React.FC<LineNumbersTableProps> = ({
  copy,
  items,
  loading,
  error,
  hasOrderChanges,
  savingOrder,
  updatingPriceFactorFor,
  onReorder,
  onSaveOrder,
  onUpdatePriceFactor,
}) => {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [editingLineNumber, setEditingLineNumber] = useState<string | null>(
    null
  );
  const [priceFactor, setPriceFactor] = useState('');

  const handleDrop = (targetIndex: number) => {
    if (dragIndex == null) {
      return;
    }

    onReorder(dragIndex, targetIndex);
    setDragIndex(null);
  };

  const startEditing = (item: AdminLineNumberDTO) => {
    setEditingLineNumber(item.line_number);
    setPriceFactor(String(item.price_factor));
  };

  const cancelEditing = () => {
    setEditingLineNumber(null);
    setPriceFactor('');
  };

  const savePriceFactor = async (lineNumber: string) => {
    if (await onUpdatePriceFactor(lineNumber, priceFactor)) {
      cancelEditing();
    }
  };

  return (
    <section className='mt-6'>
      <div className='mb-3 flex items-center justify-between gap-4'>
        <div>
          <h2 className='text-lg font-medium text-gray-900'>
            {copy.table.title}
          </h2>
          <p className='mt-1 text-sm text-gray-500'>{copy.reorderHint}</p>
        </div>
        <button
          type='button'
          className='rounded bg-green-600 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60'
          onClick={onSaveOrder}
          disabled={savingOrder || !hasOrderChanges || Boolean(error)}
        >
          {savingOrder ? copy.common.loading : copy.common.save}
        </button>
      </div>

      {loading ? (
        <div className='rounded border border-dashed border-gray-300 px-4 py-8 text-sm text-gray-500'>
          {copy.common.loading}
        </div>
      ) : (
        <div className='overflow-x-auto rounded border border-gray-200'>
          <table className='min-w-full text-sm'>
            <thead className='bg-gray-50 text-gray-700'>
              <tr>
                <th className='border-b px-3 py-2 text-left'>
                  {copy.table.row}
                </th>
                <th className='border-b px-3 py-2 text-left'>
                  {copy.table.lineNumber}
                </th>
                <th className='border-b px-3 py-2 text-left'>
                  {copy.table.priority}
                </th>
                <th className='border-b px-3 py-2 text-left'>
                  {copy.table.priceFactor}
                </th>
                <th className='border-b px-3 py-2 text-left'>
                  {copy.table.active}
                </th>
                <th className='border-b px-3 py-2 text-left'>
                  {copy.table.actions}
                </th>
              </tr>
            </thead>
            <tbody>
              {error ? (
                <tr>
                  <td
                    colSpan={6}
                    className='px-3 py-6 text-center text-red-600'
                  >
                    {error}
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className='px-3 py-6 text-center text-gray-500'
                  >
                    {copy.table.noItems}
                  </td>
                </tr>
              ) : (
                items.map((item, index) => (
                  <tr
                    key={item.uuid || item.id}
                    className='cursor-move border-b last:border-b-0 odd:bg-white even:bg-gray-50'
                    draggable={editingLineNumber !== item.line_number}
                    onDragStart={() => setDragIndex(index)}
                    onDragOver={event => event.preventDefault()}
                    onDrop={() => handleDrop(index)}
                    onDragEnd={() => setDragIndex(null)}
                  >
                    <td className='px-3 py-2'>{index + 1}</td>
                    <td className='px-3 py-2'>
                      {getDisplayValue(item.line_number, copy.common.empty)}
                    </td>
                    <td className='px-3 py-2'>
                      {getDisplayValue(item.priority, copy.common.empty)}
                    </td>
                    <td className='px-3 py-2'>
                      {editingLineNumber === item.line_number ? (
                        <input
                          aria-label={copy.table.priceFactor}
                          type='number'
                          min='0'
                          step='0.01'
                          className='w-24 rounded border border-gray-300 px-2 py-1'
                          value={priceFactor}
                          onChange={event => setPriceFactor(event.target.value)}
                          onClick={event => event.stopPropagation()}
                        />
                      ) : (
                        getDisplayValue(item.price_factor, copy.common.empty)
                      )}
                    </td>
                    <td className='px-3 py-2'>
                      {formatBooleanLabel(item.is_active, copy)}
                    </td>
                    <td className='px-3 py-2'>
                      {editingLineNumber === item.line_number ? (
                        <div className='flex gap-2'>
                          <button
                            type='button'
                            className='rounded bg-blue-600 px-3 py-1 text-white disabled:cursor-not-allowed disabled:opacity-60'
                            disabled={
                              updatingPriceFactorFor === item.line_number
                            }
                            onClick={() =>
                              void savePriceFactor(item.line_number)
                            }
                          >
                            {updatingPriceFactorFor === item.line_number
                              ? copy.common.loading
                              : copy.common.save}
                          </button>
                          <button
                            type='button'
                            className='rounded border border-gray-300 px-3 py-1 text-gray-700'
                            disabled={
                              updatingPriceFactorFor === item.line_number
                            }
                            onClick={cancelEditing}
                          >
                            {copy.common.cancel}
                          </button>
                        </div>
                      ) : (
                        <button
                          type='button'
                          className='rounded border border-gray-300 px-3 py-1 text-gray-700'
                          disabled={updatingPriceFactorFor !== null}
                          onClick={() => startEditing(item)}
                        >
                          {copy.common.update}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default LineNumbersTable;
