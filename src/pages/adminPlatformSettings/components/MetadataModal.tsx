import React from 'react';
import SatrapDialog from '../../../components/admin/SatrapDialog';
import { AdminPlatformSettingsItem } from '../../../types/admin';
import { AdminPlatformSettingsCopy } from '../translations';

interface MetadataModalProps {
  isOpen: boolean;
  item: AdminPlatformSettingsItem | null;
  copy: AdminPlatformSettingsCopy;
  onClose: () => void;
}

const MetadataModal: React.FC<MetadataModalProps> = ({
  isOpen,
  item,
  copy,
  onClose,
}) => {
  if (!isOpen || !item) return null;

  const entries = Object.entries(item.metadata || {});

  return (
    <SatrapDialog
      open
      title={copy.modal.metadataTitle}
      closeLabel={copy.actions.cancel}
      desktopMaxWidthClassName='sm:max-w-lg'
      onClose={onClose}
    >
      <div className='rounded border sm:max-h-[60vh] sm:overflow-auto'>
        {entries.length === 0 ? (
          <div className='px-3 py-4 text-sm text-gray-600'>
            {copy.modal.metadataEmpty}
          </div>
        ) : (
          <>
            <div className='space-y-3 p-3 sm:hidden'>
              {entries.map(([key, value]) => (
                <dl key={key} className='min-w-0 break-all'>
                  <dt className='font-mono text-xs font-semibold'>{key}</dt>
                  <dd>
                    <pre className='whitespace-pre-wrap break-all text-xs'>
                      {typeof value === 'string'
                        ? value
                        : JSON.stringify(value, null, 2)}
                    </pre>
                  </dd>
                </dl>
              ))}
            </div>
            <table className='hidden min-w-full text-sm sm:table'>
              <thead className='bg-gray-50'>
                <tr>
                  <th className='border px-3 py-2 text-left'>
                    {copy.table.metadataKey}
                  </th>
                  <th className='border px-3 py-2 text-left'>
                    {copy.table.metadataValue}
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.map(([key, value]) => (
                  <tr key={key}>
                    <td className='border px-3 py-2 font-mono text-xs'>
                      {key}
                    </td>
                    <td className='border px-3 py-2'>
                      <pre className='whitespace-pre-wrap break-words text-xs'>
                        {typeof value === 'string'
                          ? value
                          : JSON.stringify(value, null, 2)}
                      </pre>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>

      <div className='mt-4 flex justify-end'>
        <button
          type='button'
          onClick={onClose}
          className='min-h-11 rounded border px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 sm:min-h-0'
        >
          {copy.actions.cancel}
        </button>
      </div>
    </SatrapDialog>
  );
};

export default MetadataModal;
