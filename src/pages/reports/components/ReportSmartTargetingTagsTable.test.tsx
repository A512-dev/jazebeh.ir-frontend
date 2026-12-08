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
const response = (items = [tag()], page = 1, totalPages = 1) => ({
  success: true,
  message: 'ok',
  data: {
    items,
    pagination: {
      page,
      limit: 20,
      total_items: totalPages * items.length,
      total_pages: totalPages,
    },
    evaluation_available: true,
    selected_tag_ids: [7],
  } as ListSmartTargetingTagsResponse,
});
const props = () => ({
  campaignUuid: 'campaign-uuid',
  bundleId: 494,
  accessToken: 'token',
  selectedTagIds: [8],
  selectionError: false,
  onRetrySelection: jest.fn(),
});

beforeEach(() => {
  mockLanguage = 'en';
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('report-only smart targeting table', () => {
  it('shows exact formula inputs and API rates, with campaign-only read-only selection', async () => {
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValue(
        response([
          tag(),
          {
            ...tag(8),
            overall_action_count: 0,
            overall_eligible_delivered_count: null,
          },
        ])
      );
    const mutate = jest.spyOn(
      apiService,
      'replaceCampaignSmartTargetingSelection'
    );
    render(<ReportSmartTargetingTagsTable {...props()} />);
    const row = await screen.findByRole('row', { name: /Tag 7/ });
    const values = within(row)
      .getAllByRole('cell')
      .map(cell => cell.textContent);
    expect(values.slice(-12)).toEqual([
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
    expect(
      (within(row).getByRole('checkbox') as HTMLInputElement).checked
    ).toBe(false);
    expect(
      (within(row).getByRole('checkbox') as HTMLInputElement).disabled
    ).toBe(true);
    const selectedRow = screen.getByRole('row', { name: /Tag 8/ });
    expect(
      (within(selectedRow).getByRole('checkbox') as HTMLInputElement).checked
    ).toBe(true);
    expect(
      within(selectedRow)
        .getAllByRole('cell')
        .slice(-2)
        .map(cell => cell.textContent)
    ).toEqual(['0', '—']);
    expect(list).toHaveBeenCalledWith(
      494,
      { page: 1, page_size: 20 },
      expect.any(AbortSignal)
    );
    expect(
      screen.queryByRole('button', {
        name: /Automatically Select|Reset Selection/,
      })
    ).toBeNull();
    expect(mutate).not.toHaveBeenCalled();
    expect(
      screen
        .getByRole('button', { name: 'How Test CTR is calculated' })
        .getAttribute('title')
    ).toContain('Calculation: Test clicks ÷ Test deliveries');
    expect(screen.queryByText('How Test CTR is calculated')).toBeNull();
  });

  it('sends debounced filters, sorting, page sizes and pagination without mutations', async () => {
    const list = jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockImplementation(async (_id, query) =>
        response([tag(query.page)], query.page, 3)
      );
    render(<ReportSmartTargetingTagsTable {...props()} />);
    await screen.findByRole('row', { name: /Tag 1/ });
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'health' },
    });
    fireEvent.change(screen.getByRole('spinbutton'), {
      target: { value: '500' },
    });
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        494,
        expect.objectContaining({ page: 1, search: 'health', capacity: 500 }),
        expect.any(AbortSignal)
      )
    );
    fireEvent.change(screen.getByRole('combobox', { name: 'Sort by' }), {
      target: { value: 'overall_avg_ctr' },
    });
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        494,
        expect.objectContaining({
          sort_by: 'overall_avg_ctr',
          sort_direction: 'desc',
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
        expect.objectContaining({ sort_direction: 'asc' }),
        expect.any(AbortSignal)
      )
    );
    await waitFor(() =>
      expect(
        (screen.getByRole('button', { name: 'Next' }) as HTMLButtonElement)
          .disabled
      ).toBe(false)
    );
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByRole('row', { name: /Tag 2/ });
    expect(screen.getByRole('row', { name: /Tag 1/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    await waitFor(() =>
      expect(screen.queryByRole('row', { name: /Tag 2/ })).toBeNull()
    );
    fireEvent.change(screen.getByRole('combobox', { name: 'Rows per page' }), {
      target: { value: '50' },
    });
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        494,
        expect.objectContaining({ page: 1, page_size: 50 }),
        expect.any(AbortSignal)
      )
    );
  });

  it('retains the table when selection fails and supports independent retries', async () => {
    jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValueOnce({ success: false, message: 'Failed' })
      .mockResolvedValue(response());
    const retry = jest.fn();
    render(
      <ReportSmartTargetingTagsTable
        {...props()}
        selectedTagIds={null}
        selectionError
        onRetrySelection={retry}
      />
    );
    await screen.findByText(
      'Failed to load Smart Targeting tags. Please try again.'
    );
    fireEvent.click(screen.getAllByRole('button', { name: 'Retry' })[0]);
    const row = await screen.findByRole('row', { name: /Tag 7/ });
    expect(within(row).queryByRole('checkbox')).toBeNull();
    expect(within(row).getByLabelText('Selection unavailable')).toBeTruthy();
    fireEvent.click(
      within(screen.getByRole('alert')).getByRole('button', { name: 'Retry' })
    );
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('does not request tags without a bundle', async () => {
    const list = jest.spyOn(apiService, 'listBundleSmartTargetingTags');
    render(<ReportSmartTargetingTagsTable {...props()} bundleId={null} />);
    expect(
      screen.getByText(
        'This campaign has no bundle available for tag performance.'
      )
    ).toBeTruthy();
    expect(list).not.toHaveBeenCalled();
  });

  it('uses precise Persian labels, RTL layout and localized numbers', async () => {
    mockLanguage = 'fa';
    jest
      .spyOn(apiService, 'listBundleSmartTargetingTags')
      .mockResolvedValue(response());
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
const modalProps = (uuid: string) => ({
  campaign: campaign(uuid),
  onClose: jest.fn(),
  onFixAndRestart: jest.fn(),
  formatDateTime: () => '-',
  copy: getReportsCopy('en'),
});

it('integrates in Performance, uses the row UUID and ignores stale selection after switching campaigns sharing a bundle', async () => {
  jest
    .spyOn(apiService, 'getBundle')
    .mockResolvedValue({ success: false, message: '' });
  jest
    .spyOn(apiService, 'getCampaignActionMetrics')
    .mockResolvedValue({ success: false, message: '' });
  const list = jest
    .spyOn(apiService, 'listBundleSmartTargetingTags')
    .mockResolvedValue(response());
  let finishOld!: (
    value: Awaited<
      ReturnType<typeof apiService.getCampaignSmartTargetingSelection>
    >
  ) => void;
  const selection = jest
    .spyOn(apiService, 'getCampaignSmartTargetingSelection')
    .mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finishOld = resolve;
        })
    )
    .mockResolvedValue({
      success: true,
      message: '',
      data: {
        selected_tag_ids: [],
        summary: { selected_tag_count: 0, selected_raw_capacity: 0 },
      },
    });
  const { rerender } = render(<ReportDetailsModal {...modalProps('first')} />);
  await screen.findByRole('row', { name: /Tag 7/ });
  expect(selection).toHaveBeenCalledWith('first');
  expect(list).toHaveBeenCalledWith(
    494,
    expect.anything(),
    expect.any(AbortSignal)
  );
  expect(
    screen
      .getAllByRole('heading')
      .slice(-2)
      .map(heading => heading.textContent)
  ).toEqual(['Performance', 'Smart-targeting tag performance']);
  fireEvent.change(screen.getByRole('searchbox'), {
    target: { value: 'old filter' },
  });
  rerender(<ReportDetailsModal {...modalProps('second')} />);
  await waitFor(() =>
    expect(
      (
        screen.getByRole('checkbox', {
          name: 'Selection: Tag 7',
        }) as HTMLInputElement
      ).checked
    ).toBe(false)
  );
  expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('');
  expect(selection).toHaveBeenCalledWith('second');
  await act(async () =>
    finishOld({
      success: true,
      message: '',
      data: {
        selected_tag_ids: [7],
        summary: { selected_tag_count: 1, selected_raw_capacity: 5822 },
      },
    })
  );
  expect(
    (
      screen.getByRole('checkbox', {
        name: 'Selection: Tag 7',
      }) as HTMLInputElement
    ).checked
  ).toBe(false);
  rerender(
    <ReportDetailsModal
      {...modalProps('third')}
      campaign={campaign('third', 'excel')}
    />
  );
  expect(screen.queryByRole('searchbox')).toBeNull();
  expect(selection).toHaveBeenCalledTimes(2);
});

it('requests selected tags once with server-side filtering and combines search and capacity', async () => {
  const list = jest
    .spyOn(apiService, 'listBundleSmartTargetingTags')
    .mockImplementation(async (_id, query) => {
      if (!query.selected_campaign_uuid) return response([tag(7)]);
      return response(query.search ? [tag(8)] : [tag(8), tag(9)]);
    });
  render(
    <ReportSmartTargetingTagsTable {...props()} selectedTagIds={[8, 9]} />
  );
  fireEvent.change(screen.getByRole('spinbutton'), {
    target: { value: '500' },
  });
  await waitFor(() =>
    expect(list).toHaveBeenLastCalledWith(
      494,
      expect.objectContaining({ capacity: 500 }),
      expect.any(AbortSignal)
    )
  );
  const calls = list.mock.calls.length;
  fireEvent.click(screen.getByRole('checkbox', { name: 'Selected tags only' }));
  await screen.findByRole('row', { name: /Tag 9/ });
  expect(screen.queryByRole('row', { name: /Tag 7/ })).toBeNull();
  expect(screen.getByRole('row', { name: /Tag 8/ })).toBeTruthy();
  expect(list).toHaveBeenCalledTimes(calls + 1);
  expect(list).toHaveBeenLastCalledWith(
    494,
    expect.objectContaining({
      page: 1,
      page_size: 20,
      capacity: 500,
      selected_campaign_uuid: 'campaign-uuid',
    }),
    expect.any(AbortSignal)
  );
  fireEvent.change(screen.getByRole('searchbox'), {
    target: { value: 'health' },
  });
  await waitFor(() =>
    expect(screen.queryByRole('row', { name: /Tag 9/ })).toBeNull()
  );
  expect(screen.getByRole('row', { name: /Tag 8/ })).toBeTruthy();
  expect(list).toHaveBeenLastCalledWith(
    494,
    expect.objectContaining({
      search: 'health',
      capacity: 500,
      page: 1,
      page_size: 20,
      selected_campaign_uuid: 'campaign-uuid',
    }),
    expect.any(AbortSignal)
  );
  fireEvent.click(screen.getByRole('checkbox', { name: 'Selected tags only' }));
  await screen.findByRole('row', { name: /Tag 7/ });
  expect(list.mock.calls[list.mock.calls.length - 1][1]).not.toHaveProperty(
    'selected_campaign_uuid'
  );
});

it('shows an empty selected filter without fetching and disables it until selection is known', async () => {
  const list = jest
    .spyOn(apiService, 'listBundleSmartTargetingTags')
    .mockResolvedValue(response());
  const { rerender } = render(
    <ReportSmartTargetingTagsTable {...props()} selectedTagIds={null} />
  );
  await screen.findByRole('row', { name: /Tag 7/ });
  expect(
    (
      screen.getByRole('checkbox', {
        name: 'Selected tags only',
      }) as HTMLInputElement
    ).disabled
  ).toBe(true);
  rerender(<ReportSmartTargetingTagsTable {...props()} selectedTagIds={[]} />);
  await waitFor(() =>
    expect(
      (
        screen.getByRole('checkbox', {
          name: 'Selected tags only',
        }) as HTMLInputElement
      ).disabled
    ).toBe(false)
  );
  const calls = list.mock.calls.length;
  fireEvent.click(screen.getByRole('checkbox', { name: 'Selected tags only' }));
  await screen.findByText('No selected tags match these filters.');
  expect(screen.queryByRole('row', { name: /Tag 7/ })).toBeNull();
  expect(list).toHaveBeenCalledTimes(calls);
});

it('loads only the requested selected page instead of scanning the catalog', async () => {
  const items = Array.from({ length: 11 }, (_, index) => tag(index + 1));
  const list = jest
    .spyOn(apiService, 'listBundleSmartTargetingTags')
    .mockImplementation(async (_id, query) => {
      if (!query.selected_campaign_uuid) return response([tag(99)]);
      const result = response(
        items.slice(
          (query.page - 1) * query.page_size,
          query.page * query.page_size
        ),
        query.page,
        2
      );
      result.data.pagination.total_items = items.length;
      return result;
    });
  render(
    <ReportSmartTargetingTagsTable
      {...props()}
      selectedTagIds={items.map(row => row.tag_id)}
    />
  );
  fireEvent.change(screen.getByRole('combobox', { name: 'Rows per page' }), {
    target: { value: '10' },
  });
  await waitFor(() =>
    expect(list).toHaveBeenLastCalledWith(
      494,
      expect.objectContaining({ page_size: 10, search: '' }),
      expect.any(AbortSignal)
    )
  );
  const calls = list.mock.calls.length;
  fireEvent.click(screen.getByRole('checkbox', { name: 'Selected tags only' }));
  await waitFor(() => expect(list).toHaveBeenCalledTimes(calls + 1));
  await waitFor(() =>
    expect(
      (screen.getByRole('button', { name: 'Next' }) as HTMLButtonElement)
        .disabled
    ).toBe(false)
  );
  expect(screen.queryByRole('row', { name: /Tag 11/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByRole('row', { name: /Tag 11/ });
  expect(list).toHaveBeenCalledTimes(calls + 2);
  expect(list).toHaveBeenLastCalledWith(
    494,
    expect.objectContaining({
      page: 2,
      page_size: 10,
      selected_campaign_uuid: 'campaign-uuid',
    }),
    expect.any(AbortSignal)
  );
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
  await waitFor(() =>
    expect(screen.queryByRole('row', { name: /Tag 11/ })).toBeNull()
  );
  expect(list).toHaveBeenCalledTimes(calls + 3);
  expect(
    list.mock.calls
      .filter(([, query]) => query.selected_campaign_uuid)
      .every(([, query]) => query.page_size === 10)
  ).toBe(true);
});

it('refreshes from page one without retaining old pages and preserves the active filters', async () => {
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
  fireEvent.change(screen.getByRole('spinbutton'), {
    target: { value: '500' },
  });
  fireEvent.change(screen.getByRole('combobox', { name: 'Sort by' }), {
    target: { value: 'overall_avg_ctr' },
  });
  await waitFor(() =>
    expect(list).toHaveBeenLastCalledWith(
      494,
      expect.objectContaining({
        search: 'health',
        capacity: 500,
        sort_by: 'overall_avg_ctr',
        page: 1,
      }),
      expect.any(AbortSignal)
    )
  );
  await screen.findByRole('row', { name: /Tag 1/ });
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByRole('row', { name: /Tag 2/ });
  refreshed = true;
  const calls = list.mock.calls.length;
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  const row = await screen.findByRole('row', { name: /Tag 3/ });
  expect(within(row).getByText('75%')).toBeTruthy();
  expect(screen.queryByRole('row', { name: /Tag [12]/ })).toBeNull();
  expect(list).toHaveBeenCalledTimes(calls + 1);
  expect(list).toHaveBeenLastCalledWith(
    494,
    expect.objectContaining({
      page: 1,
      page_size: 20,
      search: 'health',
      capacity: 500,
      sort_by: 'overall_avg_ctr',
      sort_direction: 'desc',
    }),
    expect.any(AbortSignal)
  );
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByRole('row', { name: /Tag 4/ });
  expect(screen.getByRole('row', { name: /Tag 3/ })).toBeTruthy();
  expect(screen.queryByRole('row', { name: /Tag [12]/ })).toBeNull();
});

it('refreshes selected-only results from the server when the result set shrinks', async () => {
  const original = Array.from({ length: 11 }, (_, index) => tag(index + 1));
  let refreshed = false;
  const list = jest
    .spyOn(apiService, 'listBundleSmartTargetingTags')
    .mockImplementation(async (_id, query) => {
      if (!query.selected_campaign_uuid) return response([tag(99)]);
      const items = refreshed
        ? [{ ...tag(1), test_phase_avg_ctr: 0.88 }]
        : original;
      const result = response(
        items.slice(
          (query.page - 1) * query.page_size,
          query.page * query.page_size
        ),
        query.page,
        Math.ceil(items.length / query.page_size)
      );
      result.data.pagination.total_items = items.length;
      return result;
    });
  render(
    <ReportSmartTargetingTagsTable
      {...props()}
      selectedTagIds={original.map(row => row.tag_id)}
    />
  );
  fireEvent.change(screen.getByRole('combobox', { name: 'Rows per page' }), {
    target: { value: '10' },
  });
  await waitFor(() =>
    expect(list).toHaveBeenLastCalledWith(
      494,
      expect.objectContaining({ search: '', page_size: 10 }),
      expect.any(AbortSignal)
    )
  );
  fireEvent.click(screen.getByRole('checkbox', { name: 'Selected tags only' }));
  await waitFor(() =>
    expect(
      (screen.getByRole('button', { name: 'Next' }) as HTMLButtonElement)
        .disabled
    ).toBe(false)
  );
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByRole('row', { name: /Tag 11/ });
  refreshed = true;
  const calls = list.mock.calls.length;
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  await waitFor(() =>
    expect(
      within(screen.getByRole('row', { name: /Tag 1\b/ })).getByText('88%')
    ).toBeTruthy()
  );
  expect(screen.queryByRole('row', { name: /Tag 11/ })).toBeNull();
  expect(
    (
      screen.getByRole('checkbox', {
        name: 'Selected tags only',
      }) as HTMLInputElement
    ).checked
  ).toBe(true);
  expect(
    (screen.getByRole('button', { name: 'Next' }) as HTMLButtonElement).disabled
  ).toBe(true);
  expect(list).toHaveBeenCalledTimes(calls + 1);
  expect(list).toHaveBeenLastCalledWith(
    494,
    expect.objectContaining({
      page: 1,
      page_size: 10,
      selected_campaign_uuid: 'campaign-uuid',
    }),
    expect.any(AbortSignal)
  );
});

it('rejects negative, fractional and unsafe capacities locally and recovers for zero, the safe maximum and clearing', async () => {
  jest.useFakeTimers();
  const list = jest
    .spyOn(apiService, 'listBundleSmartTargetingTags')
    .mockResolvedValue(response());
  render(<ReportSmartTargetingTagsTable {...props()} />);
  await act(async () => {
    jest.advanceTimersByTime(300);
  });
  list.mockClear();
  const input = screen.getByRole('spinbutton');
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
  for (const value of [
    '0',
    '1.0',
    '1e3',
    String(Number.MAX_SAFE_INTEGER),
    '',
  ]) {
    fireEvent.change(input, { target: { value } });
    await act(async () => {
      jest.advanceTimersByTime(350);
    });
    expect(input.getAttribute('aria-invalid')).toBe('false');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(list).toHaveBeenLastCalledWith(
      494,
      expect.objectContaining({
        page: 1,
        capacity: value === '' ? undefined : Number(value),
      }),
      expect.any(AbortSignal)
    );
  }
});
