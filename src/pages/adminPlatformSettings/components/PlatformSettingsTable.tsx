import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../../hooks/useLanguage';
import MobileExpandableFields from '../../../components/admin/MobileExpandableFields';
import {
  AdminPlatformKey,
  AdminPlatformSettingsItem,
} from '../../../types/admin';
import { AdminPlatformSettingsCopy } from '../translations';
import { PlatformMetadataKey } from '../useAdminPlatformSettingsMetadata';

interface PlatformSettingsTableProps {
  items: AdminPlatformSettingsItem[];
  loading: boolean;
  error: string | null;
  copy: AdminPlatformSettingsCopy;
  onOpenStatusModal: (item: AdminPlatformSettingsItem) => void;
  previewsByUuid: Record<string, string | null | undefined>;
  previewLoadingByUuid: Record<string, boolean>;
  downloadLoadingByUuid: Record<string, boolean>;
  onDownloadMultimedia: (uuid?: string | null) => void;
  onOpenMetadataModal: (item: AdminPlatformSettingsItem) => void;
  metadataLoadingById: Record<number, boolean>;
  getMetadataKeyOptions: (platform: AdminPlatformKey) => PlatformMetadataKey[];
  getMetadataForm: (id: number) => { key: PlatformMetadataKey; value: string };
  onMetadataKeyChange: (id: number, key: PlatformMetadataKey) => void;
  onMetadataValueChange: (id: number, value: string) => void;
  onAttachMetadata: (id: number) => void;
  statusLabel: (status: string) => string;
  formatDateTime: (value?: string | null) => string;
}

const PlatformSettingsTable: React.FC<PlatformSettingsTableProps> = ({
  items,
  loading,
  error,
  copy,
  onOpenStatusModal,
  previewsByUuid,
  previewLoadingByUuid,
  downloadLoadingByUuid,
  onDownloadMultimedia,
  onOpenMetadataModal,
  metadataLoadingById,
  getMetadataKeyOptions,
  getMetadataForm,
  onMetadataKeyChange,
  onMetadataValueChange,
  onAttachMetadata,
  statusLabel,
  formatDateTime,
}) => {
  const { language } = useLanguage();
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const focusEditor = useRef<number | null>(null);
  useEffect(() => {
    if (focusEditor.current !== null) {
      document
        .getElementById(`metadata-editor-${focusEditor.current}`)
        ?.focus();
      focusEditor.current = null;
    }
  }, [expanded]);
  return (
    <div className='overflow-auto rounded-lg border bg-white'>
      <div className='space-y-3 p-3 lg:hidden'>
        {loading ? (
          <p>{copy.common.loading}</p>
        ) : error ? (
          <p className='text-red-600'>{error}</p>
        ) : items.length === 0 ? (
          <p>{copy.table.noData}</p>
        ) : (
          items.map((item, index) => (
            <article
              key={item.id}
              className='min-w-0 rounded border p-3 text-sm'
            >
              <dl className='space-y-2 break-words'>
                {[
                  [copy.table.row, index + 1],
                  [copy.table.name, item.name],
                  [copy.table.customerId, item.customer_id],
                  [copy.table.platform, item.platform],
                  [copy.table.status, statusLabel(item.status)],
                  [copy.table.updatedAt, formatDateTime(item.updated_at)],
                ].map(([label, value]) => (
                  <div key={String(label)}>
                    <dt className='font-medium'>{label}</dt>
                    <dd>{value || copy.common.emptyValue}</dd>
                  </div>
                ))}
              </dl>
              <MobileExpandableFields
                id={`platform-settings-${item.id}`}
                expanded={expanded.has(item.id)}
                onToggle={() =>
                  setExpanded(previous => {
                    const next = new Set(previous);
                    if (next.has(item.id)) next.delete(item.id);
                    else next.add(item.id);
                    return next;
                  })
                }
                showMoreLabel={language === 'fa' ? 'نمایش بیشتر' : 'Show more'}
                showLessLabel={language === 'fa' ? 'نمایش کمتر' : 'Show less'}
              >
                <dl className='space-y-2 break-words'>
                  <div>
                    <dt className='font-medium'>{copy.table.description}</dt>
                    <dd>{item.description || copy.common.emptyValue}</dd>
                  </div>
                  <div>
                    <dt className='font-medium'>{copy.table.website}</dt>
                    <dd>
                      {item.website ? (
                        <a
                          href={item.website}
                          target='_blank'
                          rel='noopener noreferrer'
                          className='break-all text-blue-600 underline'
                        >
                          {item.website}
                        </a>
                      ) : (
                        copy.common.emptyValue
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className='font-medium'>{copy.table.preview}</dt>
                    <dd>
                      {item.multimedia_uuid &&
                      previewLoadingByUuid[item.multimedia_uuid] ? (
                        copy.common.loading
                      ) : item.multimedia_uuid &&
                        previewsByUuid[item.multimedia_uuid] ? (
                        <img
                          src={previewsByUuid[item.multimedia_uuid] || ''}
                          alt={copy.table.preview}
                          className='max-h-32 max-w-full object-contain'
                        />
                      ) : (
                        copy.common.emptyValue
                      )}
                    </dd>
                  </div>
                </dl>
                <div className='space-y-2'>
                  <label className='block'>
                    {copy.table.metadata}
                    <select
                      id={`metadata-editor-${item.id}`}
                      value={getMetadataForm(item.id).key}
                      onChange={e =>
                        onMetadataKeyChange(
                          item.id,
                          e.target.value as PlatformMetadataKey
                        )
                      }
                      className='mt-1 min-h-11 w-full min-w-0 rounded border px-2 py-1 text-base'
                    >
                      {getMetadataKeyOptions(item.platform).map(key => (
                        <option key={key} value={key}>
                          {key}
                        </option>
                      ))}
                    </select>
                  </label>
                  <input
                    value={getMetadataForm(item.id).value}
                    onChange={e =>
                      onMetadataValueChange(item.id, e.target.value)
                    }
                    placeholder={copy.table.metadataValue}
                    aria-label={copy.table.metadataValue}
                    className='min-h-11 w-full min-w-0 rounded border px-2 py-1 text-base'
                  />
                  <button
                    type='button'
                    onClick={() => onAttachMetadata(item.id)}
                    disabled={!!metadataLoadingById[item.id]}
                    className='min-h-11 rounded border px-3 py-1 disabled:opacity-60'
                  >
                    {metadataLoadingById[item.id]
                      ? copy.common.loading
                      : copy.actions.attachMetadata}
                  </button>
                </div>
              </MobileExpandableFields>
              <div className='mt-3 flex flex-wrap gap-2'>
                <button
                  type='button'
                  onClick={() => onDownloadMultimedia(item.multimedia_uuid)}
                  disabled={
                    !item.multimedia_uuid ||
                    !!downloadLoadingByUuid[item.multimedia_uuid]
                  }
                  className='min-h-11 rounded border px-3 disabled:opacity-60'
                >
                  {item.multimedia_uuid &&
                  downloadLoadingByUuid[item.multimedia_uuid]
                    ? copy.common.loading
                    : copy.actions.download}
                </button>
                <button
                  type='button'
                  onClick={() =>
                    onDownloadMultimedia(item.business_license_uuid)
                  }
                  disabled={
                    !item.business_license_uuid ||
                    !!downloadLoadingByUuid[item.business_license_uuid]
                  }
                  className='min-h-11 rounded border px-3 disabled:opacity-60'
                >
                  {item.business_license_uuid &&
                  downloadLoadingByUuid[item.business_license_uuid]
                    ? copy.common.loading
                    : copy.table.businessLicenseDownload}
                </button>
                <button
                  type='button'
                  onClick={() => onOpenMetadataModal(item)}
                  className='min-h-11 rounded border px-3'
                >
                  {copy.actions.viewMetadata}
                </button>
                <button
                  type='button'
                  onClick={() => {
                    focusEditor.current = item.id;
                    setExpanded(previous => new Set(previous).add(item.id));
                  }}
                  className='min-h-11 rounded border px-3'
                >
                  {copy.actions.attachMetadata}
                </button>
                <button
                  type='button'
                  onClick={() => onOpenStatusModal(item)}
                  className='min-h-11 rounded border px-3'
                >
                  {copy.actions.openStatusModal}
                </button>
              </div>
            </article>
          ))
        )}
      </div>
      <table className='hidden min-w-full text-sm lg:table'>
        <thead className='bg-gray-50'>
          <tr>
            <th className='border px-2 py-2'>{copy.table.row}</th>
            <th className='border px-2 py-2'>{copy.table.customerId}</th>
            <th className='border px-2 py-2'>{copy.table.platform}</th>
            <th className='border px-2 py-2'>{copy.table.name}</th>
            <th className='border px-2 py-2'>{copy.table.description}</th>
            <th className='border px-2 py-2'>{copy.table.website}</th>
            <th className='border px-2 py-2'>{copy.table.preview}</th>
            <th className='border px-2 py-2'>{copy.table.download}</th>
            <th className='border px-2 py-2'>
              {copy.table.businessLicenseUuid}
            </th>
            <th className='border px-2 py-2'>{copy.table.metadataInfo}</th>
            <th className='border px-2 py-2'>{copy.table.metadata}</th>
            <th className='border px-2 py-2'>{copy.table.status}</th>
            <th className='border px-2 py-2'>{copy.table.updatedAt}</th>
            <th className='border px-2 py-2'>{copy.table.changeStatus}</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={14} className='border px-2 py-6 text-center'>
                {copy.common.loading}
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td
                colSpan={14}
                className='border px-2 py-6 text-center text-red-600'
              >
                {error}
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={14} className='border px-2 py-6 text-center'>
                {copy.table.noData}
              </td>
            </tr>
          ) : (
            items.map((item, index) => {
              const metadataKeyOptions = getMetadataKeyOptions(item.platform);
              return (
                <tr key={item.id} className='odd:bg-white even:bg-gray-50'>
                  <td className='border px-2 py-2 text-center'>{index + 1}</td>
                  <td className='border px-2 py-2 text-center'>
                    {item.customer_id}
                  </td>
                  <td className='border px-2 py-2'>
                    {item.platform || copy.common.emptyValue}
                  </td>
                  <td className='border px-2 py-2'>
                    {item.name || copy.common.emptyValue}
                  </td>
                  <td className='border px-2 py-2'>
                    {item.description || copy.common.emptyValue}
                  </td>
                  <td className='border px-2 py-2'>
                    {item.website ? (
                      <a
                        href={item.website}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='text-blue-600 underline break-all text-xs'
                      >
                        {item.website}
                      </a>
                    ) : (
                      <span className='text-xs text-gray-500'>
                        {copy.common.emptyValue}
                      </span>
                    )}
                  </td>
                  <td className='border px-2 py-2 text-center'>
                    {!item.multimedia_uuid ? (
                      <span className='text-xs text-gray-500'>
                        {copy.common.emptyValue}
                      </span>
                    ) : previewLoadingByUuid[item.multimedia_uuid] ? (
                      <span className='text-xs text-gray-500'>
                        {copy.common.loading}
                      </span>
                    ) : previewsByUuid[item.multimedia_uuid] ? (
                      <img
                        src={previewsByUuid[item.multimedia_uuid] || ''}
                        alt={copy.table.preview}
                        className='mx-auto h-10 w-16 rounded border border-gray-200 object-cover'
                      />
                    ) : (
                      <span className='text-xs text-gray-500'>
                        {copy.common.emptyValue}
                      </span>
                    )}
                  </td>
                  <td className='border px-2 py-2 text-center'>
                    <button
                      type='button'
                      onClick={() => onDownloadMultimedia(item.multimedia_uuid)}
                      disabled={
                        !item.multimedia_uuid ||
                        !!downloadLoadingByUuid[item.multimedia_uuid]
                      }
                      className='rounded border px-2 py-1 text-xs text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60'
                    >
                      {item.multimedia_uuid &&
                      downloadLoadingByUuid[item.multimedia_uuid]
                        ? copy.common.loading
                        : copy.actions.download}
                    </button>
                  </td>
                  <td className='border px-2 py-2 text-center'>
                    <button
                      type='button'
                      onClick={() =>
                        onDownloadMultimedia(item.business_license_uuid)
                      }
                      disabled={
                        !item.business_license_uuid ||
                        !!downloadLoadingByUuid[
                          item.business_license_uuid ?? ''
                        ]
                      }
                      className='rounded border px-2 py-1 text-xs text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60'
                    >
                      {item.business_license_uuid &&
                      downloadLoadingByUuid[item.business_license_uuid]
                        ? copy.common.loading
                        : copy.table.businessLicenseDownload}
                    </button>
                  </td>
                  <td className='border px-2 py-2 text-center'>
                    <button
                      type='button'
                      onClick={() => onOpenMetadataModal(item)}
                      className='rounded border px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-50'
                      title={copy.actions.viewMetadata}
                    >
                      ?
                    </button>
                  </td>
                  <td className='border px-2 py-2'>
                    <div className='flex min-w-[260px] items-center gap-1'>
                      <select
                        value={getMetadataForm(item.id).key}
                        onChange={e =>
                          onMetadataKeyChange(
                            item.id,
                            e.target.value as PlatformMetadataKey
                          )
                        }
                        className='rounded border px-2 py-1 text-xs'
                      >
                        {metadataKeyOptions.map(key => (
                          <option key={key} value={key}>
                            {key}
                          </option>
                        ))}
                      </select>
                      <input
                        value={getMetadataForm(item.id).value}
                        onChange={e =>
                          onMetadataValueChange(item.id, e.target.value)
                        }
                        placeholder={copy.table.metadataValue}
                        className='w-full rounded border px-2 py-1 text-xs'
                      />
                      <button
                        type='button'
                        onClick={() => onAttachMetadata(item.id)}
                        disabled={!!metadataLoadingById[item.id]}
                        className='rounded border px-2 py-1 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-60'
                        title={copy.actions.attachMetadata}
                      >
                        {metadataLoadingById[item.id]
                          ? copy.common.loading
                          : copy.actions.attachMetadata}
                      </button>
                    </div>
                  </td>
                  <td className='border px-2 py-2'>
                    {statusLabel(item.status)}
                  </td>
                  <td className='border px-2 py-2'>
                    {formatDateTime(item.updated_at)}
                  </td>
                  <td className='border px-2 py-2 text-center'>
                    <button
                      type='button'
                      onClick={() => onOpenStatusModal(item)}
                      className='rounded border px-2 py-1 text-xs text-gray-700 hover:bg-gray-50'
                    >
                      {copy.actions.openStatusModal}
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PlatformSettingsTable;
