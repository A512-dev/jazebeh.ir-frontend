import React, { useEffect, useId, useRef, useState } from 'react';
import { CircleHelp, PackageCheck } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { campaignLevelI18n } from '../../../components/campaign/segment/segmentTranslations';
import { useLanguage } from '../../../hooks/useLanguage';
import { apiService } from '../../../services/api';
import type {
  ListSmartTargetingTagsParams,
  ListSmartTargetingTagsResponse,
  PaginationInfo,
  SmartTargetingSortBy,
  SmartTargetingTagItem,
} from '../../../types/campaign';

const reportCopy = {
  en: {
    title: 'Smart-targeting tag performance',
    description:
      'Browse bundle tags or show only this campaign’s selected tags. Selection cannot be changed here.',
    missingBundle: 'This campaign has no bundle available for tag performance.',
    selectionLoading: 'Loading this campaign’s tag selection…',
    selectionError:
      'The campaign’s tag selection could not be loaded. Selection indicators are unavailable.',
    selectionUnavailable: 'Selection unavailable',
    capacityError: 'Enter a finite whole number for capacity.',
    noResults: 'No tags match these filters.',
    selectedOnly: 'Selected tags only',
    noSelectedResults: 'No selected tags match these filters.',
    rate: 'Rate (%)',
    tagTitle: 'Tag',
    personaFit: 'Persona fit',
    countColumns: ['Clicks', 'Deliveries', 'Actions', 'Eligible deliveries'],
    groups: ['Test CTR', 'Overall CTR', 'Test ATR', 'Overall ATR'],
    counts: [
      ['Test clicks', 'Test deliveries'],
      ['Overall clicks', 'Overall deliveries'],
      ['Test actions', 'Eligible test deliveries'],
      ['Overall actions', 'Eligible overall deliveries'],
    ],
    formula:
      'Displayed rate is supplied by the API. Calculation: {numerator} ÷ {denominator}.',
    formulaLabel: 'How {metric} is calculated',
  },
  fa: {
    title: 'عملکرد برچسب‌های هدف‌گیری هوشمند',
    description:
      'برچسب‌های کمپین را ببینید یا فقط برچسب‌های انتخاب‌شده این ارسال را نمایش دهید. وضعیت انتخاب در این بخش قابل تغییر نیست.',
    missingBundle:
      'اطلاعات کمپین برای نمایش عملکرد برچسب‌های این ارسال موجود نیست.',
    selectionLoading: 'در حال بارگذاری برچسب‌های انتخاب‌شده این ارسال…',
    selectionError:
      'بارگذاری برچسب‌های انتخاب‌شده این ارسال ناموفق بود. وضعیت انتخاب در دسترس نیست.',
    selectionUnavailable: 'وضعیت انتخاب در دسترس نیست',
    capacityError: 'برای ظرفیت، یک عدد صحیح و متناهی وارد کنید.',
    noResults: 'هیچ برچسبی با این فیلترها پیدا نشد.',
    selectedOnly: 'فقط برچسب‌های انتخاب‌شده',
    noSelectedResults: 'هیچ برچسب انتخاب‌شده‌ای با این فیلترها پیدا نشد.',
    rate: 'نرخ (٪)',
    tagTitle: 'برچسب',
    personaFit: 'تناسب پرسونا',
    countColumns: ['کلیک', 'تحویل', 'اقدام', 'تحویل واجد شرایط'],
    groups: [
      'نرخ کلیک فاز تست',
      'نرخ کلیک کلی',
      'نرخ اقدام فاز تست',
      'نرخ اقدام کلی',
    ],
    counts: [
      ['تعداد کلیک‌های تست', 'تعداد تحویل‌های تست'],
      ['تعداد کل کلیک‌ها', 'تعداد کل تحویل‌ها'],
      ['تعداد اقدام‌های تست', 'تعداد تحویل‌های واجد شرایط تست'],
      ['تعداد کل اقدام‌ها', 'تعداد کل تحویل‌های واجد شرایط'],
    ],
    formula:
      'نرخ نمایش‌داده‌شده از سرور دریافت می‌شود. محاسبه: {numerator} تقسیم بر {denominator}.',
    formulaLabel: 'نحوه محاسبه {metric}',
  },
};

const metrics = [
  [
    'test_phase_avg_ctr',
    'total_test_click_count',
    'total_test_delivered_count',
    'CTR',
  ],
  ['overall_avg_ctr', 'total_click_count', 'total_delivered_count', 'CTR'],
  [
    'test_phase_avg_atr',
    'test_action_count',
    'test_eligible_delivered_count',
    'ATR',
  ],
  [
    'overall_avg_atr',
    'overall_action_count',
    'overall_eligible_delivered_count',
    'ATR',
  ],
] as const;

interface Props {
  bundleId?: number | null;
  accessToken: string | null;
  selectedTagIds: number[] | null;
  selectionError: boolean;
  onRetrySelection: () => void;
}

const ReportSmartTargetingTagsTable: React.FC<Props> = ({
  bundleId,
  accessToken,
  selectedTagIds,
  selectionError,
  onRetrySelection,
}) => {
  const { language } = useLanguage();
  const isFa = language === 'fa';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const copy = reportCopy[isFa ? 'fa' : 'en'];
  const labels = campaignLevelI18n[isFa ? 'fa' : 'en'].smartTargeting;
  const titleId = useId();
  const [search, setSearch] = useState('');
  const [selectedOnly, setSelectedOnly] = useState(false);
  const selectionKey =
    selectedTagIds === null
      ? null
      : [...new Set(selectedTagIds)].sort((a, b) => a - b).join(',');
  const selectedCacheRef = useRef<{
    key: string;
    data: ListSmartTargetingTagsResponse;
  } | null>(null);
  const [capacity, setCapacity] = useState('');
  const [query, setQuery] = useState<ListSmartTargetingTagsParams>({
    page: 1,
    page_size: 20,
  });
  const [rows, setRows] = useState<SmartTargetingTagItem[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [evaluationAvailable, setEvaluationAvailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const pendingRef = useRef(false);
  const pagesRef = useRef(new Map<number, SmartTargetingTagItem[]>());
  const validCapacity =
    capacity.trim() === '' ||
    (Number.isFinite(Number(capacity)) && Number.isInteger(Number(capacity)));
  const validBundle = Number.isInteger(bundleId) && Number(bundleId) > 0;

  useEffect(() => {
    if (!validCapacity) return;
    const timer = window.setTimeout(() => {
      const nextSearch = search.trim();
      const nextCapacity =
        capacity.trim() === '' ? undefined : Number(capacity);
      setQuery(current =>
        current.search === nextSearch && current.capacity === nextCapacity
          ? current
          : { ...current, page: 1, search: nextSearch, capacity: nextCapacity }
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search, capacity, validCapacity]);

  useEffect(() => {
    if (!validBundle || !accessToken) return;
    if (selectedOnly && (selectionKey === null || selectionError)) {
      setRows([]);
      setPagination(null);
      setLoading(false);
      pendingRef.current = false;
      return;
    }
    const controller = new AbortController();
    pendingRef.current = true;
    setLoading(true);
    setError(false);
    apiService.setAccessToken(accessToken);
    void (async () => {
      try {
        let data: ListSmartTargetingTagsResponse;
        if (selectedOnly) {
          const ids = new Set(
            (selectionKey || '').split(',').filter(Boolean).map(Number)
          );
          // The bundle API has no selected-only filter. Walk its filtered,
          // sorted pages so selections beyond the visible page are included.
          const cacheKey = JSON.stringify([
            bundleId,
            accessToken,
            query.search,
            query.capacity,
            query.sort_by,
            query.sort_direction,
            selectionKey,
            refresh,
          ]);
          if (selectedCacheRef.current?.key === cacheKey) {
            data = selectedCacheRef.current.data;
          } else {
            const matches = new Map<number, SmartTargetingTagItem>();
            let firstData: ListSmartTargetingTagsResponse | undefined;
            if (ids.size > 0) {
              for (let page = 1; ; page += 1) {
                const response = await apiService.listBundleSmartTargetingTags(
                  bundleId as number,
                  { ...query, page, page_size: 100 },
                  controller.signal
                );
                if (controller.signal.aborted) return;
                if (!response.success || !response.data)
                  throw new Error('Tag request failed');
                firstData = firstData || response.data;
                response.data.items.forEach(row => {
                  if (ids.has(row.tag_id)) matches.set(row.tag_id, row);
                });
                if (
                  page >= response.data.pagination.total_pages ||
                  matches.size === ids.size
                )
                  break;
              }
            }
            data = {
              items: [...matches.values()],
              pagination: {
                page: 1,
                limit: 100,
                total_items: matches.size,
                total_pages: 1,
              },
              selected_tag_ids: [],
              summary: {
                selected_tag_count: ids.size,
                selected_raw_capacity: 0,
              },
              evaluation_available: firstData?.evaluation_available === true,
            };
            selectedCacheRef.current = { key: cacheKey, data };
          }
          data = {
            ...data,
            items: data.items.slice(
              (query.page - 1) * query.page_size,
              query.page * query.page_size
            ),
            pagination: {
              page: query.page,
              limit: query.page_size,
              total_items: data.items.length,
              total_pages: Math.max(
                1,
                Math.ceil(data.items.length / query.page_size)
              ),
            },
          };
        } else {
          const response = await apiService.listBundleSmartTargetingTags(
            bundleId as number,
            query,
            controller.signal
          );
          if (controller.signal.aborted) return;
          if (!response.success || !response.data)
            throw new Error('Tag request failed');
          data = response.data;
        }
        const nextRows = (data.items || []).filter(
          row => Number.isInteger(row.tag_id) && row.tag_id > 0
        );
        if (query.page === 1) pagesRef.current.clear();
        pagesRef.current.set(query.page, nextRows);
        const unique = new Map<number, SmartTargetingTagItem>();
        [...pagesRef.current.entries()]
          .filter(([page]) => page <= query.page)
          .sort(([left], [right]) => left - right)
          .forEach(([, pageRows]) =>
            pageRows.forEach(row => unique.set(row.tag_id, row))
          );
        setRows([...unique.values()]);
        setPagination(data.pagination);
        setEvaluationAvailable(data.evaluation_available === true);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) {
          pendingRef.current = false;
          setLoading(false);
        }
      }
    })();
    return () => controller.abort();
  }, [
    accessToken,
    bundleId,
    validBundle,
    query,
    refresh,
    selectedOnly,
    selectionKey,
    selectionError,
  ]);

  const count = (value: number | null | undefined) =>
    typeof value === 'number' && Number.isFinite(value)
      ? value.toLocaleString(locale, { maximumFractionDigits: 0 })
      : '—';
  const rate = (value: number | null | undefined) =>
    typeof value === 'number' && Number.isFinite(value)
      ? value.toLocaleString(locale, {
          style: 'percent',
          maximumFractionDigits: 2,
        })
      : '—';
  const selected = new Set(selectedTagIds || []);
  const sortOptions = [
    ['', labels.defaultOrder],
    ['tag_capacity', labels.sortOptions.tagCapacity],
    ...(evaluationAvailable
      ? [['bundle_persona_fit_score', labels.sortOptions.bundlePersonaFitScore]]
      : []),
    ...metrics.map(([field], index) => [field, copy.groups[index]]),
  ];
  const nextPage = () => {
    if (
      pendingRef.current ||
      error ||
      !pagination ||
      query.page >= pagination.total_pages
    )
      return;
    pendingRef.current = true;
    setQuery(current => ({ ...current, page: current.page + 1 }));
  };
  const controlClass =
    'mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm disabled:bg-gray-100';
  const cellClass = 'px-3 py-2.5 text-center align-middle text-sm';

  return (
    <section
      className='mt-6 min-w-0 rounded-xl border border-gray-200'
      dir={isFa ? 'rtl' : 'ltr'}
      aria-labelledby={titleId}
    >
      <div className='space-y-4 p-4'>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <h4 id={titleId} className='font-semibold text-gray-900'>
              {copy.title}
            </h4>
            <p className='mt-1 text-sm leading-6 text-gray-600'>
              {copy.description}
            </p>
          </div>
          <Button
            variant='outline'
            size='sm'
            disabled={loading || !validBundle || !accessToken}
            onClick={() => setRefresh(value => value + 1)}
          >
            {loading ? labels.refreshing : labels.retry}
          </Button>
        </div>
        <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'>
          <label className='text-sm font-medium'>
            {labels.searchLabel}
            <input
              type='search'
              maxLength={200}
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={labels.searchPlaceholder}
              className={controlClass}
            />
          </label>
          <label className='text-sm font-medium'>
            {labels.capacityLabel}
            <input
              type='number'
              step={1}
              value={capacity}
              onChange={event => setCapacity(event.target.value)}
              placeholder={labels.capacityPlaceholder}
              className={controlClass}
              aria-invalid={!validCapacity}
            />
          </label>
          <label className='text-sm font-medium'>
            {labels.sortByLabel}
            <select
              value={query.sort_by || ''}
              onChange={event =>
                setQuery(current => ({
                  ...current,
                  page: 1,
                  sort_by: (event.target.value || undefined) as
                    SmartTargetingSortBy | undefined,
                  sort_direction: event.target.value
                    ? current.sort_direction || 'desc'
                    : undefined,
                }))
              }
              className={controlClass}
            >
              {sortOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className='text-sm font-medium'>
            {labels.sortDirectionLabel}
            <select
              value={query.sort_direction || 'desc'}
              disabled={!query.sort_by}
              onChange={event =>
                setQuery(current => ({
                  ...current,
                  page: 1,
                  sort_direction: event.target.value as 'asc' | 'desc',
                }))
              }
              className={controlClass}
            >
              <option value='desc'>{labels.descending}</option>
              <option value='asc'>{labels.ascending}</option>
            </select>
          </label>
        </div>
        <label className='flex items-center gap-2 text-sm font-medium text-gray-700'>
          <input
            type='checkbox'
            checked={selectedOnly}
            disabled={
              !selectedOnly && (selectedTagIds === null || selectionError)
            }
            onChange={event => {
              setSelectedOnly(event.target.checked);
              setQuery(current => ({ ...current, page: 1 }));
              setRows([]);
              setPagination(null);
              pagesRef.current.clear();
            }}
            className='h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 disabled:opacity-50'
          />
          {copy.selectedOnly}
        </label>
        {!validCapacity ? (
          <p role='alert' className='text-sm text-red-600'>
            {copy.capacityError}
          </p>
        ) : null}
        {selectionError ? (
          <div
            role='alert'
            className='flex flex-wrap items-center gap-3 text-sm text-red-600'
          >
            <span>{copy.selectionError}</span>
            <Button variant='outline' size='sm' onClick={onRetrySelection}>
              {labels.retry}
            </Button>
          </div>
        ) : selectedTagIds === null ? (
          <p role='status' className='text-sm text-gray-600'>
            {copy.selectionLoading}
          </p>
        ) : null}
      </div>
      {!validBundle ? (
        <p className='p-4 text-sm text-gray-600'>{copy.missingBundle}</p>
      ) : error || !accessToken ? (
        <div role='alert' className='p-4 text-sm text-red-600'>
          {labels.fetchError}
        </div>
      ) : (
        <>
          {loading ? (
            <p role='status' className='px-4 pb-3 text-sm text-gray-600'>
              {labels.loading}
            </p>
          ) : null}
          {rows.length > 0 ? (
            <div
              role='region'
              aria-labelledby={titleId}
              tabIndex={0}
              aria-busy={loading}
              className='max-h-[32rem] overflow-auto border-y border-gray-200'
              onScroll={event => {
                const element = event.currentTarget;
                if (
                  element.scrollHeight -
                    element.scrollTop -
                    element.clientHeight <
                  80
                )
                  nextPage();
              }}
            >
              <table className='w-max min-w-full border-collapse text-gray-700'>
                <caption className='sr-only'>{copy.description}</caption>
                <thead className='sticky top-0 z-10 bg-gray-50 text-gray-600'>
                  <tr>
                    {[
                      labels.columns.selection,
                      labels.columns.usedInBundle,
                      labels.columns.tagId,
                      copy.tagTitle,
                      labels.columns.tagCapacity,
                      copy.personaFit,
                    ].map(label => (
                      <th
                        key={label}
                        scope='col'
                        rowSpan={2}
                        className={`${cellClass} max-w-32 border-b font-semibold`}
                      >
                        {label}
                      </th>
                    ))}
                    {metrics.map(([field, , , abbreviation], index) => (
                      <th
                        key={field}
                        scope='colgroup'
                        colSpan={3}
                        className='border-s border-b border-gray-200 px-3 py-2 text-center text-sm font-semibold'
                      >
                        <div className='flex items-center justify-center gap-1.5 whitespace-nowrap'>
                          <span>
                            {copy.groups[index]}
                            {isFa ? (
                              <>
                                {' '}
                                (<bdi dir='ltr'>{abbreviation}</bdi>)
                              </>
                            ) : null}
                          </span>
                          <button
                            type='button'
                            title={copy.formula
                              .replace('{numerator}', copy.counts[index][0])
                              .replace('{denominator}', copy.counts[index][1])}
                            aria-label={copy.formulaLabel.replace(
                              '{metric}',
                              copy.groups[index]
                            )}
                            aria-describedby={`${titleId}-${field}-hint`}
                            className='inline-flex shrink-0 rounded-full text-gray-400 hover:text-primary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
                          >
                            <CircleHelp
                              className='h-3.5 w-3.5'
                              aria-hidden='true'
                            />
                          </button>
                          <span
                            id={`${titleId}-${field}-hint`}
                            className='sr-only'
                          >
                            {copy.formula
                              .replace('{numerator}', copy.counts[index][0])
                              .replace('{denominator}', copy.counts[index][1])}
                          </span>
                        </div>
                      </th>
                    ))}
                  </tr>
                  <tr>
                    {metrics.map(([field], index) => (
                      <React.Fragment key={field}>
                        {[copy.rate, ...copy.counts[index]].map(
                          (label, column) => (
                            <th
                              key={label}
                              scope='col'
                              aria-label={label}
                              className={`${cellClass} max-w-28 border-b ${column === 0 ? 'border-s' : ''} font-medium`}
                            >
                              {column === 0
                                ? copy.rate
                                : copy.countColumns[
                                    column === 1
                                      ? index < 2
                                        ? 0
                                        : 2
                                      : index < 2
                                        ? 1
                                        : 3
                                  ]}
                            </th>
                          )
                        )}
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {rows.map(row => (
                    <tr
                      key={row.tag_id}
                      className={
                        selectedTagIds !== null && selected.has(row.tag_id)
                          ? 'bg-primary-50/40'
                          : 'bg-white'
                      }
                    >
                      <td className={cellClass}>
                        {selectedTagIds === null || selectionError ? (
                          <span aria-label={copy.selectionUnavailable}>—</span>
                        ) : (
                          <input
                            type='checkbox'
                            disabled
                            checked={selected.has(row.tag_id)}
                            aria-label={`${labels.columns.selection}: ${row.tag_display_title || row.tag_id}`}
                            className='h-4 w-4 accent-primary-600'
                          />
                        )}
                      </td>
                      <td className={cellClass}>
                        {row.used_in_bundle ? (
                          <span
                            title={labels.usedInBundleTooltip}
                            aria-label={labels.usedInBundleTooltip}
                          >
                            <PackageCheck
                              className='h-4 w-4 text-green-600'
                              aria-hidden='true'
                            />
                          </span>
                        ) : null}
                      </td>
                      <td className={cellClass}>
                        <bdi>{count(row.tag_id)}</bdi>
                      </td>
                      <th
                        scope='row'
                        className={`${cellClass} min-w-40 max-w-56 whitespace-normal break-words !text-start font-medium text-gray-900`}
                      >
                        {row.tag_display_title?.trim() || '—'}
                      </th>
                      <td className={cellClass}>
                        <bdi>{count(row.tag_capacity)}</bdi>
                      </td>
                      <td className={cellClass}>
                        <bdi>
                          {typeof row.bundle_persona_fit_score === 'number' &&
                          Number.isFinite(row.bundle_persona_fit_score)
                            ? row.bundle_persona_fit_score.toLocaleString(
                                locale
                              )
                            : '—'}
                        </bdi>
                      </td>
                      {metrics.map(([field, numerator, denominator]) => (
                        <React.Fragment key={field}>
                          <td
                            className={`${cellClass} border-s border-gray-200`}
                          >
                            <bdi>{rate(row[field])}</bdi>
                          </td>
                          <td className={cellClass}>
                            <bdi>{count(row[numerator])}</bdi>
                          </td>
                          <td className={cellClass}>
                            <bdi>{count(row[denominator])}</bdi>
                          </td>
                        </React.Fragment>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : !loading &&
            !(selectedOnly && (selectionKey === null || selectionError)) ? (
            <p className='p-4 text-sm text-gray-600'>
              {selectedOnly
                ? copy.noSelectedResults
                : query.search || query.capacity !== undefined
                  ? copy.noResults
                  : labels.noTags}
            </p>
          ) : null}
        </>
      )}
      <div className='flex flex-wrap items-center justify-between gap-4 p-4 text-sm text-gray-600'>
        <label className='flex items-center gap-2'>
          {labels.pagination.rowsPerPage}
          <select
            value={query.page_size}
            className='rounded-md border border-gray-300 bg-white px-2 py-1'
            onChange={event =>
              setQuery(current => ({
                ...current,
                page: 1,
                page_size: Number(event.target.value),
              }))
            }
          >
            {[10, 20, 50, 100].map(size => (
              <option key={size} value={size}>
                {count(size)}
              </option>
            ))}
          </select>
        </label>
        {pagination && !error ? (
          <div className='flex flex-wrap items-center gap-3'>
            <span>
              {labels.pagination.showing
                .replace('{from}', count(rows.length ? 1 : 0))
                .replace('{to}', count(rows.length))
                .replace('{total}', count(pagination.total_items))}
            </span>
            <Button
              variant='outline'
              size='sm'
              disabled={loading || query.page <= 1}
              onClick={() =>
                setQuery(current => ({ ...current, page: current.page - 1 }))
              }
            >
              {labels.pagination.previous}
            </Button>
            <bdi>
              {count(query.page)} / {count(pagination.total_pages || 1)}
            </bdi>
            <Button
              variant='outline'
              size='sm'
              disabled={loading || query.page >= pagination.total_pages}
              onClick={nextPage}
            >
              {labels.pagination.next}
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default ReportSmartTargetingTagsTable;
