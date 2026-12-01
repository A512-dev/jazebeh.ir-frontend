import React, { useState } from 'react';
import { useLanguage } from '../../../hooks/useLanguage';
import MobileExpandableFields from '../../../components/admin/MobileExpandableFields';
import { AdminPagePriceItem } from '../../../types/admin';
import { SegmentPriceFactorTranslations } from '../translations';
import { normalizePlatformKey } from '../utils';

interface PagePricesSectionProps {
  items: AdminPagePriceItem[];
  loading: boolean;
  error: string | null;
  copy: SegmentPriceFactorTranslations;
  getDraftPrice: (platform: string, currentPrice: number) => string;
  onChangeDraftPrice: (platform: string, value: string) => void;
  onUpdatePrice: (platform: 'sms' | 'rubika' | 'bale' | 'splus') => void;
  updatingByPlatform: Record<string, boolean>;
  formatDateTime: (value?: string | null) => string;
}

const SUPPORTED_PLATFORMS: Array<'sms' | 'rubika' | 'bale' | 'splus'> = [
  'sms',
  'rubika',
  'bale',
  'splus',
];

const PagePricesSection: React.FC<PagePricesSectionProps> = ({
  items,
  loading,
  error,
  copy,
  getDraftPrice,
  onChangeDraftPrice,
  onUpdatePrice,
  updatingByPlatform,
  formatDateTime,
}) => {
  const { language } = useLanguage();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const byPlatform = new Map<string, AdminPagePriceItem>();
  items.forEach(item => {
    if (!item?.platform) return;
    byPlatform.set(normalizePlatformKey(item.platform), item);
  });

  const platformLabel = (platform: string) =>
    copy.pagePrices.platformLabels[
      platform as keyof typeof copy.pagePrices.platformLabels
    ] || platform.toUpperCase();

  return (
    <div className='rounded-lg border border-gray-200 bg-white p-4'>
      <div className='mb-4'>
        <h2 className='text-lg font-semibold text-gray-900'>
          {copy.pagePrices.title}
        </h2>
        <p className='mt-1 text-sm text-gray-600'>{copy.pagePrices.subtitle}</p>
      </div>

      {loading ? (
        <div className='py-8 text-center text-sm text-gray-500'>
          {copy.common.loading}
        </div>
      ) : (
        <>
          <div className='space-y-3 lg:hidden'>
            {SUPPORTED_PLATFORMS.map(platform => {
              const item = byPlatform.get(normalizePlatformKey(platform));
              const currentPrice = item?.price ?? 0;
              return (
                <article
                  key={platform}
                  className='min-w-0 rounded border p-3 text-sm'
                >
                  <dl className='space-y-2 break-words'>
                    <div>
                      <dt className='font-medium'>
                        {copy.pagePrices.columns.platform}
                      </dt>
                      <dd>{platformLabel(platform)}</dd>
                    </div>
                    <div>
                      <dt className='font-medium'>
                        {copy.pagePrices.columns.currentPrice}
                      </dt>
                      <dd>{currentPrice}</dd>
                    </div>
                  </dl>
                  <MobileExpandableFields
                    id={`pagePrices-${platform}`}
                    expanded={expanded.has(platform)}
                    onToggle={() =>
                      setExpanded(previous => {
                        const next = new Set(previous);
                        if (next.has(platform)) next.delete(platform);
                        else next.add(platform);
                        return next;
                      })
                    }
                    showMoreLabel={language === 'fa' ? 'ویرایش' : 'Edit'}
                    showLessLabel={
                      language === 'fa' ? 'نمایش کمتر' : 'Show less'
                    }
                  >
                    <div>
                      <dt className='font-medium'>
                        {copy.pagePrices.columns.updatedAt}
                      </dt>
                      <dd>{formatDateTime(item?.created_at)}</dd>
                    </div>
                    <label className='block'>
                      {copy.pagePrices.columns.newPrice}
                      <input
                        type='number'
                        min='1'
                        step='1'
                        value={getDraftPrice(platform, currentPrice)}
                        onChange={event =>
                          onChangeDraftPrice(platform, event.target.value)
                        }
                        className='mt-1 min-h-11 w-full min-w-0 rounded border border-gray-300 px-2 py-1 text-base'
                      />
                    </label>
                    <button
                      type='button'
                      onClick={() => onUpdatePrice(platform)}
                      disabled={Boolean(updatingByPlatform[platform])}
                      className='min-h-11 rounded border border-blue-200 bg-blue-50 px-3 py-1 font-medium text-blue-700 disabled:opacity-60'
                    >
                      {updatingByPlatform[platform]
                        ? copy.common.loading
                        : copy.pagePrices.update}
                    </button>
                  </MobileExpandableFields>
                </article>
              );
            })}
          </div>
          <div className='hidden overflow-auto lg:block'>
            <table className='min-w-full text-sm'>
              <thead className='bg-gray-50'>
                <tr>
                  <th className='border px-3 py-2 text-center'>
                    {copy.pagePrices.columns.platform}
                  </th>
                  <th className='border px-3 py-2 text-center'>
                    {copy.pagePrices.columns.currentPrice}
                  </th>
                  <th className='border px-3 py-2 text-center'>
                    {copy.pagePrices.columns.updatedAt}
                  </th>
                  <th className='border px-3 py-2 text-center'>
                    {copy.pagePrices.columns.newPrice}
                  </th>
                  <th className='border px-3 py-2 text-center'>
                    {copy.pagePrices.columns.actions}
                  </th>
                </tr>
              </thead>
              <tbody>
                {SUPPORTED_PLATFORMS.map(platform => {
                  const item = byPlatform.get(normalizePlatformKey(platform));
                  const currentPrice = item?.price ?? 0;
                  const currentDraft = getDraftPrice(platform, currentPrice);

                  return (
                    <tr key={platform} className='odd:bg-white even:bg-gray-50'>
                      <td className='border px-3 py-2 text-center font-medium'>
                        {platformLabel(platform)}
                      </td>
                      <td className='border px-3 py-2 text-center'>
                        {currentPrice}
                      </td>
                      <td className='border px-3 py-2 text-center'>
                        {formatDateTime(item?.created_at)}
                      </td>
                      <td className='border px-3 py-2 text-center'>
                        <input
                          type='number'
                          min='1'
                          step='1'
                          value={currentDraft}
                          onChange={event =>
                            onChangeDraftPrice(platform, event.target.value)
                          }
                          className='w-full max-w-[220px] rounded border border-gray-300 px-2 py-1 text-center'
                          placeholder={copy.pagePrices.columns.newPrice}
                        />
                      </td>
                      <td className='border px-3 py-2 text-center'>
                        <button
                          type='button'
                          onClick={() => onUpdatePrice(platform)}
                          disabled={Boolean(updatingByPlatform[platform])}
                          className='rounded border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-60'
                        >
                          {updatingByPlatform[platform]
                            ? copy.common.loading
                            : copy.pagePrices.update}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {error && <div className='mt-3 text-sm text-red-600'>{error}</div>}
    </div>
  );
};

export default PagePricesSection;
