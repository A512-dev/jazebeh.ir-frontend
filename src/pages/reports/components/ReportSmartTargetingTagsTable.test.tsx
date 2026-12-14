import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { apiService } from '../../../services/api';
import type {
  GetCampaignResponse,
  ListSmartTargetingTagsResponse,
  SmartTargetingTagItem,
} from '../../../types/campaign';
import { getReportsCopy } from '../translations';
import ReportSmartTargetingTagsTable from './ReportSmartTargetingTagsTable';
import ReportDetailsModal from './ReportDetailsModal';

let mockLanguage = 'en';
jest.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: mockLanguage }),
}));
jest.mock('../../../hooks/useAuth', () => ({
  useAuth: () => ({ accessToken: 'token' }),
}));
jest.mock('../../../hooks/useToast', () => ({
  useToast: () => ({ showError: () => {} }),
}));
jest.mock('../hooks/useCampaignClickReportExport', () => ({
  useCampaignClickReportExport: () => ({
    exportClickReport: () => {},
    isExporting: false,
  }),
}));

interface ObserverRecord {
  callback: IntersectionObserverCallback;
  options?: IntersectionObserverInit;
  targets: Element[];
  disconnected: boolean;
}
let observers: ObserverRecord[] = [];
class MockIntersectionObserver {
  private record: ObserverRecord;
  constructor(
    callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit
  ) {
    this.record = { callback, options, targets: [], disconnected: false };
    observers.push(this.record);
  }
  observe(element: Element) {
    this.record.targets.push(element);
  }
  unobserve() {}
  disconnect() {
    this.record.disconnected = true;
  }
  takeRecords() {
    return [];
  }
  get root() {
    return this.record.options?.root ?? null;
  }
  get rootMargin() {
    return this.record.options?.rootMargin ?? '';
  }
  get thresholds() {
    return [this.record.options?.threshold ?? 0];
  }
}
const latestObserver = () => observers[observers.length - 1];
const intersectSentinel = async () => {
  const record = latestObserver();
  await act(async () => {
    record.callback(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver
    );
  });
};
const scrollRegion = () =>
  screen
    .getAllByRole('region')
    .find(region => region.hasAttribute('aria-busy'));

const setRegionHeights = (scrollHeight: number, clientHeight: number) => {
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
    configurable: true,
    get: () => scrollHeight,
  });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
    configurable: true,
    get: () => clientHeight,
  });
};

const tag = (id = 7): SmartTargetingTagItem =>
  ({
    tag_id: id,
    tag_display_title: `Tag ${id}`,
    used_in_bundle: true,
    tag_capacity: 5822,
    bundle_persona_fit_score: 1.5,
    test_phase_avg_ctr: 0.1234,
    total_test_click_count: 11,
    total_test_delivered_count: 12,
    overall_avg_ctr: 0.2345,
    total_click_count: 21,
    total_delivered_count: 22,
    test_phase_avg_atr: 0.3456,
    test_action_count: 31,
    test_eligible_delivered_count: 32,
    overall_avg_atr: 0.4567,
    overall_action_count: 41,
    overall_eligible_delivered_count: 42,
    // These must never be substituted for overall totals or campaign selection.
    click_count: 999,
    delivered_count: 998,
    selected: true,
  }) as SmartTargetingTagItem;

interface ResponseOverrides {
  availableTotal?: number;
  totalItems?: number;
  selectedTagIds?: number[] | null;
  summary?: { selected_tag_count: number; selected_raw_capacity: number };
}
const response = (
  items: SmartTargetingTagItem[] = [tag()],
  page = 1,
  totalPages = 1,
  overrides: ResponseOverrides = {}
) => {
  const data = {
    items,
    pagination: {
      page,
      limit: 20,
      total_items:
        overrides.totalItems ??
        (overrides.availableTotal === undefined
          ? items.length
          : overrides.availableTotal),
      total_pages: totalPages,
      ...(overrides.availableTotal === undefined
        ? {}
        : { total: overrides.availableTotal }),
    },
    evaluation_available: true,
    selected_tag_ids:
      overrides.selectedTagIds === undefined
        ? [7]
        : (overrides.selectedTagIds ?? undefined),
    ...(overrides.summary ? { summary: overrides.summary } : {}),
  } as ListSmartTargetingTagsResponse;
  return { success: true as const, message: 'ok', data };
};

const props = (
  overrides: Partial<
    React.ComponentProps<typeof ReportSmartTargetingTagsTable>
  > = {}
) => ({
  campaignUuid: 'campaign-uuid',
  bundleId: 494,
  accessToken: 'token',
  ...overrides,
});

beforeEach(() => {
  mockLanguage = 'en';
  observers = [];
  setRegionHeights(1000, 300);
  (
    globalThis as unknown as { IntersectionObserver: unknown }
  ).IntersectionObserver = MockIntersectionObserver;
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('report-only smart targeting table', () => {
  it('requests the campaign scope and renders API rates without a selection column', async () => {
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValue(
        response(
          [
            tag(),
            {
              ...tag(8),
              overall_action_count: 0,
              overall_eligible_delivered_count: null,
            },
          ],
          1,
          1,
          { selectedTagIds: [8], availableTotal: 60 }
        )
      );
    const mutate = jest.spyOn(
      apiService,
      'replaceCampaignSmartTargetingSelection'
    );
    render(<ReportSmartTargetingTagsTable {...props()} />);

    const row = await screen.findByRole('row', { name: /Tag 7/ });
    expect(list).toHaveBeenCalledTimes(1);
    expect(list).toHaveBeenCalledWith(
      494,
      {
        page: 1,
        page_size: 20,
        selected_campaign_uuid: 'campaign-uuid',
        used_in_campaign: true,
      },
      expect.any(AbortSignal)
    );
    expect(
      within(row)
        .getAllByRole('cell')
        .map(cell => cell.textContent)
        .slice(-12)
    ).toEqual([
      '12.34%',
      '11',
      '12',
      '23.45%',
      '21',
      '22',
      '34.56%',
      '31',
      '32',
      '45.67%',
      '41',
      '42',
    ]);
    expect(within(row).queryByRole('checkbox')).toBeNull();
    const selectedRow = screen.getByRole('row', { name: /Tag 8/ });
    expect(
      within(selectedRow)
        .getAllByRole('cell')
        .slice(-2)
        .map(cell => cell.textContent)
    ).toEqual(['0', '—']);
    expect(
      screen.queryByRole('button', {
        name: /Automatically Select|Reset Selection/,
      })
    ).toBeNull();
    expect(mutate).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('columnheader', { name: 'Selection' })
    ).toBeNull();
    expect(
      screen.queryByRole('columnheader', { name: 'In bundle' })
    ).toBeNull();
    expect(
      screen
        .getByRole('button', { name: 'How Test CTR is calculated' })
        .getAttribute('title')
    ).toContain('Calculation: Test clicks ÷ Test deliveries');
    expect(screen.queryByText('How Test CTR is calculated')).toBeNull();
    expect(screen.getByText('Showing 2 of 60 available tags')).toBeTruthy();
  });

  it('reports the response summary with its campaign identity and clears it on filter changes', async () => {
    const onSelectionSummary = jest.fn();
    const summary = { selected_tag_count: 6, selected_raw_capacity: 1200 };
    jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValue(response([tag()], 1, 1, { summary }));
    render(
      <ReportSmartTargetingTagsTable {...props({ onSelectionSummary })} />
    );

    await waitFor(() =>
      expect(onSelectionSummary).toHaveBeenCalledWith({
        campaignUuid: 'campaign-uuid',
        bundleId: 494,
        summary,
      })
    );
    expect(onSelectionSummary.mock.calls[0][0]).toBeNull();

    const beforeReset = onSelectionSummary.mock.calls.length;
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'health' },
    });
    await waitFor(() =>
      expect(onSelectionSummary.mock.calls.length).toBeGreaterThan(beforeReset)
    );
    expect(onSelectionSummary.mock.calls[beforeReset][0]).toBeNull();
    await waitFor(() =>
      expect(onSelectionSummary).toHaveBeenLastCalledWith({
        campaignUuid: 'campaign-uuid',
        bundleId: 494,
        summary,
      })
    );
  });

  it('counts available tags from pagination.total and falls back to total_items', async () => {
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValueOnce(
        response([tag(1)], 1, 2, { availableTotal: 60, totalItems: 999 })
      )
      .mockResolvedValueOnce(response([tag(1)], 1, 2, { totalItems: 45 }));
    render(<ReportSmartTargetingTagsTable {...props()} />);

    expect(
      await screen.findByText('Showing 1 of 60 available tags')
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    await waitFor(() => expect(list).toHaveBeenCalledTimes(2));
    expect(
      await screen.findByText('Showing 1 of 45 available tags')
    ).toBeTruthy();
  });

  it('observes the sentinel inside the scroll region and appends the next page once', async () => {
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockImplementation(async (_id, query) =>
        query.page === 1
          ? response([tag(1)], 1, 2, {
              summary: { selected_tag_count: 40, selected_raw_capacity: 100 },
            })
          : response([tag(1), tag(2)], 2, 2)
      );
    render(<ReportSmartTargetingTagsTable {...props()} />);
    await screen.findByRole('row', { name: /Tag 1\b/ });

    const region = scrollRegion();
    expect(region).toBeTruthy();
    expect(latestObserver().options).toEqual({
      root: region,
      rootMargin: '0px 0px 200px 0px',
      threshold: 0,
    });
    expect(latestObserver().targets).toEqual([
      screen.getByTestId('selected-tags-sentinel'),
    ]);

    await intersectSentinel();
    expect(await screen.findByRole('row', { name: /Tag 2\b/ })).toBeTruthy();
    expect(list).toHaveBeenCalledTimes(2);
    expect(list).toHaveBeenLastCalledWith(
      494,
      {
        page: 2,
        page_size: 20,
        selected_campaign_uuid: 'campaign-uuid',
        used_in_campaign: true,
      },
      expect.any(AbortSignal)
    );
    expect(screen.getAllByRole('row', { name: /Tag 1\b/ })).toHaveLength(1);

    await intersectSentinel();
    expect(list).toHaveBeenCalledTimes(2);
  });

  it('keeps loaded rows and retries only the failed page', async () => {
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValueOnce(response([tag(1)], 1, 2))
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce(response([tag(2)], 2, 2));
    render(<ReportSmartTargetingTagsTable {...props()} />);
    await screen.findByRole('row', { name: /Tag 1\b/ });

    await intersectSentinel();
    expect(
      await screen.findByText('Failed to load more selected tags.')
    ).toBeTruthy();
    expect(screen.getByRole('row', { name: /Tag 1\b/ })).toBeTruthy();

    const calls = list.mock.calls.length;
    await intersectSentinel();
    expect(list).toHaveBeenCalledTimes(calls);

    fireEvent.click(
      within(screen.getByRole('alert')).getByRole('button', { name: 'Retry' })
    );
    expect(await screen.findByRole('row', { name: /Tag 2\b/ })).toBeTruthy();
    expect(screen.queryByText('Failed to load more selected tags.')).toBeNull();
    expect(list).toHaveBeenLastCalledWith(
      494,
      expect.objectContaining({ page: 2, page_size: 20 }),
      expect.any(AbortSignal)
    );
  });

  it('offers an initial retry and renders the tags when the API omits the selection', async () => {
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValueOnce({ success: false, message: 'Failed' })
      .mockResolvedValue(response([tag(7)], 1, 1, { selectedTagIds: null }));
    render(<ReportSmartTargetingTagsTable {...props()} />);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain(
      'Failed to load Smart Targeting tags. Please try again.'
    );
    expect(screen.queryByRole('row', { name: /Tag 7\b/ })).toBeNull();

    fireEvent.click(within(alert).getByRole('button', { name: 'Retry' }));
    const row = await screen.findByRole('row', { name: /Tag 7\b/ });
    expect(list).toHaveBeenCalledTimes(2);
    expect(within(row).queryByRole('checkbox')).toBeNull();
    expect(within(row).queryByText('In bundle')).toBeNull();
  });

  it('chains the next page while the scroll region is underfilled', async () => {
    setRegionHeights(0, 0);
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockImplementation(async (_id, query) =>
        response([tag(query.page)], query.page, 2)
      );
    render(<ReportSmartTargetingTagsTable {...props()} />);

    expect(await screen.findByRole('row', { name: /Tag 1\b/ })).toBeTruthy();
    await waitFor(() => expect(list).toHaveBeenCalledTimes(2));
    expect(await screen.findByRole('row', { name: /Tag 2\b/ })).toBeTruthy();
    expect(
      list.mock.calls.map(call => (call[1] as { page: number }).page)
    ).toEqual([1, 2]);
  });

  it('sends one debounced request for search and capacity and keeps sorting on page one', async () => {
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockImplementation(async () => response([tag(1)], 1, 3));
    render(<ReportSmartTargetingTagsTable {...props()} />);
    await screen.findByRole('row', { name: /Tag 1\b/ });
    const initialCalls = list.mock.calls.length;

    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'health' },
    });
    fireEvent.change(
      screen.getByRole('spinbutton', { name: 'Minimum Tag Capacity' }),
      {
        target: { value: '500' },
      }
    );
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        494,
        expect.objectContaining({
          page: 1,
          page_size: 20,
          search: 'health',
          capacity: 500,
          selected_campaign_uuid: 'campaign-uuid',
          used_in_campaign: true,
        }),
        expect.any(AbortSignal)
      )
    );
    expect(list).toHaveBeenCalledTimes(initialCalls + 1);

    fireEvent.change(screen.getByRole('combobox', { name: 'Sort by' }), {
      target: { value: 'overall_avg_ctr' },
    });
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        494,
        expect.objectContaining({
          sort_by: 'overall_avg_ctr',
          sort_direction: 'desc',
          page: 1,
        }),
        expect.any(AbortSignal)
      )
    );

    fireEvent.change(screen.getByRole('combobox', { name: 'Direction' }), {
      target: { value: 'asc' },
    });
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        494,
        expect.objectContaining({ sort_direction: 'asc', page: 1 }),
        expect.any(AbortSignal)
      )
    );
  });

  it('refreshes from page one with the filters retained and drops stale pages', async () => {
    let refreshed = false;
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockImplementation(async (_id, query) =>
        response(
          [
            {
              ...tag(query.page + (refreshed ? 2 : 0)),
              test_phase_avg_ctr: refreshed ? 0.75 : 0.1,
            },
          ],
          query.page,
          3
        )
      );
    render(<ReportSmartTargetingTagsTable {...props()} />);
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'health' },
    });
    fireEvent.change(
      screen.getByRole('spinbutton', { name: 'Minimum Tag Capacity' }),
      {
        target: { value: '500' },
      }
    );
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        494,
        expect.objectContaining({ search: 'health', capacity: 500, page: 1 }),
        expect.any(AbortSignal)
      )
    );
    await screen.findByRole('row', { name: /Tag 1\b/ });

    await intersectSentinel();
    await screen.findByRole('row', { name: /Tag 2\b/ });

    refreshed = true;
    const calls = list.mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    const row = await screen.findByRole('row', { name: /Tag 3\b/ });
    expect(within(row).getByText('75%')).toBeTruthy();
    expect(screen.queryByRole('row', { name: /Tag [12]\b/ })).toBeNull();
    expect(list).toHaveBeenCalledTimes(calls + 1);
    expect(list).toHaveBeenLastCalledWith(
      494,
      expect.objectContaining({
        page: 1,
        page_size: 20,
        search: 'health',
        capacity: 500,
        selected_campaign_uuid: 'campaign-uuid',
        used_in_campaign: true,
      }),
      expect.any(AbortSignal)
    );
  });

  it('rejects negative, fractional and unsafe capacities locally and recovers for zero, the safe maximum and clearing', async () => {
    jest.useFakeTimers();
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValue(response([tag(7)], 1, 1, { selectedTagIds: [7] }));
    render(<ReportSmartTargetingTagsTable {...props()} />);
    await act(async () => {
      jest.advanceTimersByTime(300);
    });
    list.mockClear();
    const input = screen.getByRole('spinbutton', {
      name: 'Minimum Tag Capacity',
    });
    expect(input.getAttribute('min')).toBe('0');
    expect(input.getAttribute('max')).toBe(String(Number.MAX_SAFE_INTEGER));
    for (const value of [
      '-1',
      '0.5',
      '1.0000000000000001',
      '9007199254740991.1',
      '9007199254740992',
      '1e100',
    ]) {
      fireEvent.change(input, { target: { value } });
      await act(async () => {
        jest.advanceTimersByTime(350);
      });
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(screen.getByRole('alert').textContent).toContain(
        'Enter a whole number between 0 and'
      );
      expect(list).not.toHaveBeenCalled();
    }
    for (const [value, expectedCapacity] of [
      ['0', 0],
      ['1.0', 1],
      ['1e3', 1000],
      [String(Number.MAX_SAFE_INTEGER), Number.MAX_SAFE_INTEGER],
      ['', undefined],
    ] as const) {
      fireEvent.change(input, { target: { value } });
      await act(async () => {
        jest.advanceTimersByTime(350);
      });
      expect(input.getAttribute('aria-invalid')).toBe('false');
      expect(screen.queryByRole('alert')).toBeNull();
      const lastQuery = list.mock.calls[list.mock.calls.length - 1][1];
      expect(lastQuery).toEqual(
        expect.objectContaining({ page: 1, page_size: 20 })
      );
      // A cleared field must drop the capacity filter instead of sending 0.
      expect(lastQuery.capacity).toBe(expectedCapacity);
    }
  });

  it('distinguishes an empty selection from a filtered empty result', async () => {
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValue(response([], 1, 0, { selectedTagIds: [] }));
    render(<ReportSmartTargetingTagsTable {...props()} />);

    expect(await screen.findByText('No selected tags available')).toBeTruthy();
    expect(observers).toHaveLength(0);

    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'health' },
    });
    expect(
      await screen.findByText('No tags match these filters.')
    ).toBeTruthy();
    expect(list).toHaveBeenLastCalledWith(
      494,
      expect.objectContaining({ search: 'health', page: 1 }),
      expect.any(AbortSignal)
    );
  });

  it('does not request tags without a bundle, a campaign identity or a token', async () => {
    const list = jest.spyOn(apiService, 'listBundleSmartTargetingTags');
    const { rerender } = render(
      <ReportSmartTargetingTagsTable {...props({ bundleId: null })} />
    );
    expect(
      screen.getByText(
        'This campaign has no bundle available for tag performance.'
      )
    ).toBeTruthy();

    rerender(
      <ReportSmartTargetingTagsTable {...props({ campaignUuid: '  ' })} />
    );
    expect(
      screen.getByText('This campaign’s tag selection cannot be identified.')
    ).toBeTruthy();

    rerender(
      <ReportSmartTargetingTagsTable {...props({ accessToken: null })} />
    );
    expect(screen.getByRole('alert').textContent).toContain(
      'Failed to load Smart Targeting tags. Please try again.'
    );
    expect(list).not.toHaveBeenCalled();
  });

  it('uses precise Persian labels, RTL layout and localized numbers', async () => {
    mockLanguage = 'fa';
    jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValue(
        response([tag(7)], 1, 1, { selectedTagIds: [7], availableTotal: 60 })
      );
    render(<ReportSmartTargetingTagsTable {...props()} />);

    const row = await screen.findByRole('row', { name: /Tag 7/ });
    expect(screen.getAllByRole('region')[0].getAttribute('dir')).toBe('rtl');
    expect(
      screen.getByRole('columnheader', {
        name: 'تعداد تحویل‌های واجد شرایط تست',
      })
    ).toBeTruthy();
    expect(
      screen.getByRole('columnheader', {
        name: 'تعداد کل تحویل‌های واجد شرایط',
      })
    ).toBeTruthy();
    expect(
      within(row).getByText(
        (0.4567).toLocaleString('fa-IR', {
          style: 'percent',
          maximumFractionDigits: 2,
        })
      )
    ).toBeTruthy();
    expect(within(row).getByText((5822).toLocaleString('fa-IR'))).toBeTruthy();
    expect(
      screen.getByText(
        `نمایش ${(1).toLocaleString('fa-IR')} از ${(60).toLocaleString(
          'fa-IR'
        )} برچسب موجود`
      )
    ).toBeTruthy();
  });
});

const campaign = (uuid: string, method = 'smart_targeting') =>
  ({
    uuid,
    bundle_id: 494,
    title: uuid,
    status: 'approved',
    audience_targeting_method: method,
  }) as GetCampaignResponse;

const modalProps = (uuid: string, method = 'smart_targeting') => ({
  campaign: campaign(uuid, method),
  onClose: jest.fn(),
  onFixAndRestart: jest.fn(),
  formatDateTime: () => '-',
  copy: getReportsCopy('en'),
});

const mockReportSideRequests = () => {
  const bundle = jest
    .spyOn(apiService, 'getBundle')
    .mockResolvedValue({ success: false, message: '' } as never);
  const metrics = jest
    .spyOn(apiService, 'getCampaignActionMetrics')
    .mockResolvedValue({ success: false, message: '' } as never);
  return { bundle, metrics };
};

describe('report selected tags inside the details modal', () => {
  it('shows the response summary and never issues a separate selection request', async () => {
    mockReportSideRequests();
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValue(
        response([tag(7)], 1, 1, {
          selectedTagIds: [7],
          availableTotal: 60,
          summary: { selected_tag_count: 60, selected_raw_capacity: 12345 },
        })
      );
    const selection = jest.spyOn(
      apiService,
      'getCampaignSmartTargetingSelection'
    );
    render(<ReportDetailsModal {...modalProps('first')} />);

    expect(await screen.findByText('Tag 7')).toBeTruthy();
    expect(list).toHaveBeenCalledTimes(1);
    expect(list).toHaveBeenCalledWith(
      494,
      expect.objectContaining({
        page: 1,
        page_size: 20,
        selected_campaign_uuid: 'first',
        used_in_campaign: true,
      }),
      expect.any(AbortSignal)
    );
    expect(screen.getByText('60')).toBeTruthy();
    expect(screen.getByText('12,345')).toBeTruthy();
    expect(selection).not.toHaveBeenCalled();
  });

  it('does not carry totals into another campaign while its own request is pending', async () => {
    mockReportSideRequests();
    type TagListResult = Awaited<
      ReturnType<typeof apiService.listBundleSmartTargetingTags>
    >;
    let finishSecond!: (value: TagListResult) => void;
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValueOnce(
        response([tag(7)], 1, 1, {
          selectedTagIds: [7],
          summary: { selected_tag_count: 60, selected_raw_capacity: 12345 },
        })
      )
      .mockImplementationOnce(
        () =>
          new Promise<TagListResult>(resolve => {
            finishSecond = resolve;
          })
      );
    const { rerender } = render(
      <ReportDetailsModal {...modalProps('first')} />
    );

    expect(await screen.findByText('12,345')).toBeTruthy();
    rerender(<ReportDetailsModal {...modalProps('second')} />);
    await waitFor(() => expect(list).toHaveBeenCalledTimes(2));
    expect(screen.queryByText('12,345')).toBeNull();

    await act(async () => {
      finishSecond(
        response([tag(7)], 1, 1, {
          selectedTagIds: [7],
          summary: { selected_tag_count: 3, selected_raw_capacity: 700 },
        })
      );
    });
    expect(await screen.findByText('700')).toBeTruthy();
    expect(screen.queryByText('12,345')).toBeNull();
  });

  it('does not render the tag table for other targeting methods', () => {
    jest
      .spyOn(apiService, 'getBundle')
      .mockReturnValue(new Promise<never>(() => {}));
    jest
      .spyOn(apiService, 'getCampaignActionMetrics')
      .mockReturnValue(new Promise<never>(() => {}));
    const list = jest.spyOn(apiService, 'listBundleSmartTargetingTags');
    render(<ReportDetailsModal {...modalProps('excel-campaign', 'excel')} />);

    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(list).not.toHaveBeenCalled();
  });
});
