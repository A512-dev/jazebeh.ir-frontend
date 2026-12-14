import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { CircleHelp } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { campaignLevelI18n } from '../../../components/campaign/segment/segmentTranslations';
import { useLanguage } from '../../../hooks/useLanguage';
import { apiService } from '../../../services/api';
import type { ApiResponse } from '../../../services/api';
import { parseCapacityInput } from '../utils/parseCapacityInput';
import type {
  ListBundleSmartTargetingTagsParams,
  PaginationInfo,
  SmartTargetingSelectionSummary,
  SmartTargetingSortBy,
  SmartTargetingTagItem,
} from '../../../types/campaign';

const PAGE_SIZE = 20;

const reportCopy = {
  en: {
    title: 'Smart-targeting tag performance',
    description:
      'Browse the tags this campaign selected from its bundle. Selection cannot be changed here.',
    missingBundle: 'This campaign has no bundle available for tag performance.',
    missingCampaign: 'This campaign’s tag selection cannot be identified.',
    capacityError: 'Enter a whole number between 0 and {maximum} for capacity.',
    invalidFilter:
      'Enter a persona score and CTR percentages from 0 to 100.',
    noResults: 'No tags match these filters.',
    noSelectedTags: 'No selected tags available',
    loadingMore: 'Loading more selected tags…',
    pageError: 'Failed to load more selected tags.',
    availableCount: 'Showing {loaded} of {total} available tags',
    refresh: 'Refresh',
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
      'برچسب‌هایی را ببینید که این ارسال از کمپین خود انتخاب کرده است. وضعیت انتخاب در این بخش قابل تغییر نیست.',
    missingBundle:
      'اطلاعات کمپین برای نمایش عملکرد برچسب‌های این ارسال موجود نیست.',
    missingCampaign: 'انتخاب برچسب این ارسال قابل شناسایی نیست.',
    capacityError: 'برای ظرفیت، عدد صحیحی بین ۰ و {maximum} وارد کنید.',
    invalidFilter: 'امتیاز پرسونا و درصد CTR باید بین ۰ تا ۱۰۰ باشند.',
    noResults: 'هیچ برچسبی با این فیلترها پیدا نشد.',
    noSelectedTags: 'هیچ برچسب انتخاب‌شده‌ای موجود نیست.',
    loadingMore: 'در حال بارگذاری برچسب‌های انتخاب‌شده بیشتر…',
    pageError: 'بارگذاری برچسب‌های انتخاب‌شده بیشتر ناموفق بود.',
    availableCount: 'نمایش {loaded} از {total} برچسب موجود',
    refresh: 'به‌روزرسانی',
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

export interface ReportSelectedTagsSummary {
  campaignUuid: string;
  bundleId: number;
  summary: SmartTargetingSelectionSummary;
}

interface Props {
  campaignUuid: string;
  bundleId?: number | null;
  accessToken: string | null;
  /** Stable callback carrying the campaign identity and the latest successful summary. */
  onSelectionSummary?: (update: ReportSelectedTagsSummary | null) => void;
  loadTags?: (
    bundleId: number,
    params: ListBundleSmartTargetingTagsParams,
    signal: AbortSignal
  ) => Promise<
    ApiResponse<
      import('../../../types/campaign').ListSmartTargetingTagsResponse
    >
  >;
}

interface ReportTagsQuery {
  search: string;
  capacity?: number;
  min_bundle_persona_fit_score?: number;
  min_test_phase_avg_ctr?: number;
  min_overall_avg_ctr?: number;
  sort_by?: SmartTargetingSortBy;
  sort_direction?: 'asc' | 'desc';
}

const normalizeTagIds = (value: unknown): number[] => {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(
      value.filter(
        (tagId): tagId is number => Number.isInteger(tagId) && tagId > 0
      )
    )
  );
};

const appendUniqueRows = (
  current: SmartTargetingTagItem[],
  incoming: SmartTargetingTagItem[]
): SmartTargetingTagItem[] => {
  if (incoming.length === 0) return current;
  const seen = new Set(current.map(row => row.tag_id));
  const merged = [...current];
  incoming.forEach(row => {
    if (seen.has(row.tag_id)) return;
    seen.add(row.tag_id);
    merged.push(row);
  });
  return merged;
};

const ReportSmartTargetingTagsTable: React.FC<Props> = ({
  campaignUuid,
  bundleId,
  accessToken,
  onSelectionSummary,
  loadTags,
}) => {
  const { language } = useLanguage();
  const isFa = language === 'fa';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const copy = reportCopy[isFa ? 'fa' : 'en'];
  const labels = campaignLevelI18n[isFa ? 'fa' : 'en'].smartTargeting;
  const titleId = useId();
  const [search, setSearch] = useState('');
  const [capacity, setCapacity] = useState('');
  const [minPersonaFitScore, setMinPersonaFitScore] = useState('');
  const [minTestPhaseAvgCtr, setMinTestPhaseAvgCtr] = useState('');
  const [minOverallAvgCtr, setMinOverallAvgCtr] = useState('');
  const [query, setQuery] = useState<ReportTagsQuery>({ search: '' });
  const [rows, setRows] = useState<SmartTargetingTagItem[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [selectedTagIds, setSelectedTagIds] = useState<number[] | null>(null);
  const [evaluationAvailable, setEvaluationAvailable] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [initialError, setInitialError] = useState(false);
  const [pageError, setPageError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [appendToken, setAppendToken] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const inFlightRef = useRef(false);
  const nextPageRef = useRef(1);
  const totalPagesRef = useRef(0);
  const pageErrorRef = useRef(false);
  const requestSeqRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const summaryCallbackRef = useRef(onSelectionSummary);
  const parsedCapacity = parseCapacityInput(capacity);
  const validCapacity = capacity.trim() === '' || parsedCapacity !== null;
  const parseRangeFilter = (value: string, maximum: number) => {
    if (!value.trim()) return undefined;
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 && number <= maximum
      ? number
      : null;
  };
  const parsedPersonaFitScore = parseRangeFilter(minPersonaFitScore, 100);
  const parsedTestPhaseAvgCtr = parseRangeFilter(minTestPhaseAvgCtr, 100);
  const parsedOverallAvgCtr = parseRangeFilter(minOverallAvgCtr, 100);
  const validRangeFilters =
    parsedPersonaFitScore !== null &&
    parsedTestPhaseAvgCtr !== null &&
    parsedOverallAvgCtr !== null;
  const validBundle = Number.isInteger(bundleId) && Number(bundleId) > 0;
  const campaignUuidValue = campaignUuid.trim();
  const validCampaign = campaignUuidValue !== '';
  const ready = validBundle && validCampaign && Boolean(accessToken);

  useEffect(() => {
    summaryCallbackRef.current = onSelectionSummary;
  }, [onSelectionSummary]);

  useEffect(() => {
    if (!validCapacity || !validRangeFilters) return;
    const timer = window.setTimeout(() => {
      const nextSearch = search.trim();
      const nextCapacity =
        capacity.trim() === '' ? undefined : (parsedCapacity ?? undefined);
      const nextPersonaFitScore = parsedPersonaFitScore ?? undefined;
      const nextTestPhaseAvgCtr =
        parsedTestPhaseAvgCtr === undefined
          ? undefined
          : parsedTestPhaseAvgCtr / 100;
      const nextOverallAvgCtr =
        parsedOverallAvgCtr === undefined
          ? undefined
          : parsedOverallAvgCtr / 100;
      setQuery(current =>
        current.search === nextSearch &&
        current.capacity === nextCapacity &&
        current.min_bundle_persona_fit_score === nextPersonaFitScore &&
        current.min_test_phase_avg_ctr === nextTestPhaseAvgCtr &&
        current.min_overall_avg_ctr === nextOverallAvgCtr
          ? current
          : {
              ...current,
              search: nextSearch,
              capacity: nextCapacity,
              min_bundle_persona_fit_score: nextPersonaFitScore,
              min_test_phase_avg_ctr: nextTestPhaseAvgCtr,
              min_overall_avg_ctr: nextOverallAvgCtr,
            }
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [
    search,
    capacity,
    parsedCapacity,
    validCapacity,
    parsedPersonaFitScore,
    parsedTestPhaseAvgCtr,
    parsedOverallAvgCtr,
    validRangeFilters,
  ]);

  const loadPage = useCallback(
    async (targetPage: number) => {
      if (!ready || inFlightRef.current || pageErrorRef.current) return;
      if (targetPage > 1 && targetPage > totalPagesRef.current) return;

      const seq = requestSeqRef.current + 1;
      requestSeqRef.current = seq;
      inFlightRef.current = true;
      const controller = new AbortController();
      abortRef.current = controller;
      if (targetPage === 1) setInitialLoading(true);
      else setLoadingMore(true);

      try {
        const params: ListBundleSmartTargetingTagsParams = {
          page: targetPage,
          page_size: PAGE_SIZE,
          selected_campaign_uuid: campaignUuidValue,
          used_in_campaign: true,
        };
        if (query.search) params.search = query.search;
        if (query.capacity !== undefined) params.capacity = query.capacity;
        if (query.min_bundle_persona_fit_score !== undefined)
          params.min_bundle_persona_fit_score =
            query.min_bundle_persona_fit_score;
        if (query.min_test_phase_avg_ctr !== undefined)
          params.min_test_phase_avg_ctr = query.min_test_phase_avg_ctr;
        if (query.min_overall_avg_ctr !== undefined)
          params.min_overall_avg_ctr = query.min_overall_avg_ctr;
        if (query.sort_by) {
          params.sort_by = query.sort_by;
          params.sort_direction = query.sort_direction || 'desc';
        }

        let response;
        if (loadTags) {
          response = await loadTags(
            Number(bundleId),
            params,
            controller.signal
          );
        } else {
          apiService.setAccessToken(accessToken);
          response = await apiService.listBundleSmartTargetingTags(
            Number(bundleId),
            params,
            controller.signal
          );
        }
        if (requestSeqRef.current !== seq || controller.signal.aborted) return;
        if (!response.success || !response.data)
          throw new Error('Tag request failed');

        const data = response.data;
        const pageRows = (data.items || []).filter(
          row => Number.isInteger(row.tag_id) && row.tag_id > 0
        );
        setRows(current =>
          targetPage === 1 ? pageRows : appendUniqueRows(current, pageRows)
        );
        setPagination(data.pagination || null);
        setSelectedTagIds(
          Array.isArray(data.selected_tag_ids)
            ? normalizeTagIds(data.selected_tag_ids)
            : null
        );
        setEvaluationAvailable(data.evaluation_available === true);
        nextPageRef.current = targetPage + 1;
        const reportedTotalPages = Number(data.pagination?.total_pages);
        totalPagesRef.current = Number.isFinite(reportedTotalPages)
          ? Math.max(0, reportedTotalPages)
          : targetPage;
        pageErrorRef.current = false;
        setPageError(false);
        setInitialError(false);
        if (data.summary) {
          summaryCallbackRef.current?.({
            campaignUuid: campaignUuidValue,
            bundleId: Number(bundleId),
            summary: data.summary,
          });
        }
        setAppendToken(value => value + 1);
      } catch {
        if (requestSeqRef.current !== seq || controller.signal.aborted) return;
        if (targetPage === 1) {
          setInitialError(true);
        } else {
          pageErrorRef.current = true;
          setPageError(true);
        }
      } finally {
        if (requestSeqRef.current === seq) {
          inFlightRef.current = false;
          abortRef.current = null;
          setInitialLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [accessToken, bundleId, campaignUuidValue, loadTags, query, ready]
  );

  useEffect(() => {
    requestSeqRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    pageErrorRef.current = false;
    nextPageRef.current = 1;
    totalPagesRef.current = 0;
    setRows([]);
    setPagination(null);
    setSelectedTagIds(null);
    setEvaluationAvailable(false);
    setInitialError(false);
    setPageError(false);
    setLoadingMore(false);
    setInitialLoading(ready);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    summaryCallbackRef.current?.(null);

    if (ready) void loadPage(1);

    return () => {
      requestSeqRef.current += 1;
      abortRef.current?.abort();
      abortRef.current = null;
      inFlightRef.current = false;
    };
  }, [loadPage, ready, refresh]);

  const requestNextPage = useCallback(() => {
    if (pageErrorRef.current) return;
    const next = nextPageRef.current;
    if (next < 2 || next > totalPagesRef.current) return;
    void loadPage(next);
  }, [loadPage]);

  const retryFailedPage = useCallback(() => {
    pageErrorRef.current = false;
    setPageError(false);
    void loadPage(Math.max(1, nextPageRef.current));
  }, [loadPage]);

  useEffect(() => {
    if (appendToken === 0) return;
    const container = scrollRef.current;
    if (!container) return;
    if (container.scrollHeight > container.clientHeight) return;
    requestNextPage();
  }, [appendToken, requestNextPage]);

  const hasRows = rows.length > 0;
  useEffect(() => {
    if (!hasRows) return;
    const container = scrollRef.current;
    const sentinel = sentinelRef.current;
    if (!container || !sentinel || typeof IntersectionObserver === 'undefined')
      return;
    // Re-observe after every appended page so a still-visible sentinel is re-evaluated.
    sentinel.dataset.appendedPages = String(appendToken);
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) requestNextPage();
      },
      {
        root: container,
        rootMargin: '0px 0px 200px 0px',
        threshold: 0,
      }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [appendToken, hasRows, requestNextPage]);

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
  const controlClass =
    'mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm disabled:bg-gray-100';
  const cellClass = 'px-3 py-2.5 text-center align-middle text-sm';
  const hasFilters =
    query.search !== '' ||
    query.capacity !== undefined ||
    query.min_bundle_persona_fit_score !== undefined ||
    query.min_test_phase_avg_ctr !== undefined ||
    query.min_overall_avg_ctr !== undefined;
  const availableTotal = pagination?.total ?? pagination?.total_items ?? 0;
  const busy = initialLoading || loadingMore;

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
            disabled={busy || !ready}
            onClick={() => setRefresh(value => value + 1)}
          >
            {busy ? labels.refreshing : copy.refresh}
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
              min={0}
              max={Number.MAX_SAFE_INTEGER}
              step={1}
              value={capacity}
              onChange={event => setCapacity(event.target.value)}
              placeholder={labels.capacityPlaceholder}
              className={controlClass}
              aria-invalid={!validCapacity}
            />
          </label>
          <label className='text-sm font-medium'>
            {labels.minPersonaFitScoreLabel}
            <input
              type='number'
              min={0}
              max={100}
              step='any'
              value={minPersonaFitScore}
              disabled={!evaluationAvailable}
              onChange={event => setMinPersonaFitScore(event.target.value)}
              className={controlClass}
              aria-invalid={parsedPersonaFitScore === null}
            />
          </label>
          <label className='text-sm font-medium'>
            {labels.minTestPhaseAvgCtrLabel}
            <input
              type='number'
              min={0}
              max={100}
              step='any'
              value={minTestPhaseAvgCtr}
              onChange={event => setMinTestPhaseAvgCtr(event.target.value)}
              className={controlClass}
              aria-invalid={parsedTestPhaseAvgCtr === null}
            />
          </label>
          <label className='text-sm font-medium'>
            {labels.minOverallAvgCtrLabel}
            <input
              type='number'
              min={0}
              max={100}
              step='any'
              value={minOverallAvgCtr}
              onChange={event => setMinOverallAvgCtr(event.target.value)}
              className={controlClass}
              aria-invalid={parsedOverallAvgCtr === null}
            />
          </label>
          <label className='text-sm font-medium'>
            {labels.sortByLabel}
            <select
              value={query.sort_by || ''}
              onChange={event =>
                setQuery(current => ({
                  ...current,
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
        {!validCapacity ? (
          <p role='alert' className='text-sm text-red-600'>
            {copy.capacityError.replace(
              '{maximum}',
              Number.MAX_SAFE_INTEGER.toLocaleString(locale)
            )}
          </p>
        ) : null}
        {!validRangeFilters ? (
          <p role='alert' className='text-sm text-red-600'>
            {copy.invalidFilter}
          </p>
        ) : null}
      </div>
      {!validBundle ? (
        <p className='p-4 text-sm text-gray-600'>{copy.missingBundle}</p>
      ) : !validCampaign ? (
        <p className='p-4 text-sm text-gray-600'>{copy.missingCampaign}</p>
      ) : !accessToken ? (
        <div role='alert' className='p-4 text-sm text-red-600'>
          {labels.fetchError}
        </div>
      ) : initialError && rows.length === 0 ? (
        <div
          role='alert'
          className='flex flex-wrap items-center gap-3 p-4 text-sm text-red-600'
        >
          <span>{labels.fetchError}</span>
          <Button variant='outline' size='sm' onClick={retryFailedPage}>
            {labels.retry}
          </Button>
        </div>
      ) : initialLoading && rows.length === 0 ? (
        <p role='status' className='p-4 text-sm text-gray-600'>
          {labels.loading}
        </p>
      ) : rows.length === 0 ? (
        <p className='p-4 text-sm text-gray-600'>
          {hasFilters ? copy.noResults : copy.noSelectedTags}
        </p>
      ) : (
        <div
          ref={scrollRef}
          role='region'
          aria-labelledby={titleId}
          tabIndex={0}
          aria-busy={busy}
          className='max-h-[32rem] overflow-auto border-y border-gray-200'
        >
          <table className='w-max min-w-full border-collapse text-gray-700'>
            <caption className='sr-only'>{copy.description}</caption>
            <thead className='sticky top-0 z-10 bg-gray-50 text-gray-600'>
              <tr>
                {[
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
                      <span id={`${titleId}-${field}-hint`} className='sr-only'>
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
                    {[copy.rate, ...copy.counts[index]].map((label, column) => (
                      <th
                        key={`${field}-${column}`}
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
                    ))}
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
                        ? row.bundle_persona_fit_score.toLocaleString(locale)
                        : '—'}
                    </bdi>
                  </td>
                  {metrics.map(([field, numerator, denominator]) => (
                    <React.Fragment key={field}>
                      <td className={`${cellClass} border-s border-gray-200`}>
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
          <div
            ref={sentinelRef}
            data-testid='selected-tags-sentinel'
            aria-hidden='true'
            className='h-px w-full'
          />
          {loadingMore ? (
            <p role='status' className='px-4 py-2 text-sm text-gray-600'>
              {copy.loadingMore}
            </p>
          ) : null}
          {pageError ? (
            <div
              role='alert'
              className='flex flex-wrap items-center gap-3 px-4 py-3 text-sm text-red-600'
            >
              <span>{copy.pageError}</span>
              <Button variant='outline' size='sm' onClick={retryFailedPage}>
                {labels.retry}
              </Button>
            </div>
          ) : null}
        </div>
      )}
      {pagination ? (
        <div className='flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-gray-600'>
          <span>
            {copy.availableCount
              .replace('{loaded}', count(rows.length))
              .replace('{total}', count(availableTotal))}
          </span>
        </div>
      ) : null}
    </section>
  );
};

export default ReportSmartTargetingTagsTable;
