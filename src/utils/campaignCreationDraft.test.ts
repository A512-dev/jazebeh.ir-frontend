import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
  createCampaignCreationDraft,
  LEGACY_LEVEL_SELECTION_KEY,
  loadCampaignCreationDraft,
  normalizeCampaignResponseToDraft,
  prepareCampaignCreationDraft,
} from './campaignCreationDraft';
import { GetCampaignResponse } from '../types/campaign';

const response: GetCampaignResponse = {
  id: 42,
  uuid: 'source-uuid',
  status: 'rejected',
  created_at: '2026-01-01T00:00:00Z',
  title: 'Source',
  level1: 'Consumers',
  level2s: ['Retail'],
  level3s: ['Online'],
  target_audience_excel_file_uuid: '6ba7b810-9dad-41d1-80b4-00c04fd430c8',
  tags: ['buyer'],
  audience_targeting_method: 'smart_targeting',
  sex: 'all',
  city: ['Tehran', 'Shiraz'],
  adlink: 'https://example.com/{uid}',
  content: 'Visit jzbe.ir/xxxxxx',
  short_link_domain: null,
  job_category: 'Technology',
  job: 'Engineer',
  scheduleat: '2030-01-01T08:30:00Z',
  line_number: '30001234',
  platform: 'bale',
  platform_settings_id: 9,
  media_uuid: '6ba7b811-9dad-41d1-80b4-00c04fd430c8',
  budget: 250000,
  num_audience: 750,
  audience_grades: ['A', 'B'],
  bundle_id: 12,
  phase: 'test',
  sample_size_per_tag: 600,
};

describe('campaign creation draft normalization', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults score classes to all while preserving saved subsets', () => {
    expect(
      createCampaignCreationDraft().segment.smartTargetingScoreClasses
    ).toEqual(['A', 'B', 'C']);
    expect(
      normalizeCampaignResponseToDraft({ ...response, audience_grades: [] })
        .segment.smartTargetingScoreClasses
    ).toEqual(['A', 'B', 'C']);
    expect(
      normalizeCampaignResponseToDraft(response).segment
        .smartTargetingScoreClasses
    ).toEqual(['A', 'B']);
  });

  it('maps every campaign creation field without inventing a short domain', () => {
    const draft = normalizeCampaignResponseToDraft(response, {
      smartTargetingSelection: {
        selectedTagIds: [3, 3, -1, 4],
        selectedRawCapacity: 750,
      },
    });

    expect(draft.id).toBe(42);
    expect(draft.uuid).toBe('source-uuid');
    expect(draft.segment).toMatchObject({
      campaignTitle: 'Source',
      level1: 'Consumers',
      level2s: ['Retail'],
      level3s: ['Online'],
      audienceTargetingMethod: 'smart_targeting',
      selectedTagIds: [3, 4],
      smartTargetingSelectedRawCapacity: 750,
      smartTargetingScoreClasses: ['A', 'B'],
      audienceGrades: ['A', 'B'],
      sex: 'all',
      city: ['Tehran', 'Shiraz'],
      jobCategory: 'Technology',
      job: 'Engineer',
      bundleId: 12,
      phase: 'test',
      sampleSizePerTag: 600,
    });
    expect(draft.content).toMatchObject({
      insertLink: true,
      link: 'https://example.com/{uid}',
      text: 'Visit {YOUR_LINK}',
      scheduleAt: '2030-01-01T08:30:00Z',
      shortLinkDomain: null,
      lineNumber: '30001234',
      platformSettingsId: 9,
      mediaUuid: '6ba7b811-9dad-41d1-80b4-00c04fd430c8',
    });
    // Test previews are estimates and are deliberately not restored, so their
    // derived cost must not be restored either.
    expect(draft.budget.totalBudget).toBe(0);
    expect(draft.budget.estimatedMessages).toBeUndefined();
    expect(draft.payment.finalCost).toBeUndefined();
  });

  it('clears identity and schedule for restart without falling back to source', () => {
    const draft = normalizeCampaignResponseToDraft(response, {
      id: null,
      uuid: '',
      clearSchedule: true,
    });

    expect(draft.id).toBeUndefined();
    expect(draft.uuid).toBe('');
    expect(draft.content.scheduleAt).toBeUndefined();
  });

  it('persists targeting mode and Smart Targeting selection in the consolidated store only', () => {
    const draft = normalizeCampaignResponseToDraft(response, {
      smartTargetingSelection: {
        selectedTagIds: [3, 4],
        selectedRawCapacity: 750,
      },
    });

    prepareCampaignCreationDraft(draft);

    expect(
      JSON.parse(localStorage.getItem('campaign_creation_data') || '{}').segment
        .selectedTagIds
    ).toEqual([3, 4]);
    expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toBeNull();
    expect(localStorage.getItem('campaign_creation_step')).toBe('1');
  });
});

it('recovers a legacy selection when the stored draft has no segment', () => {
  localStorage.clear();
  localStorage.setItem(
    'campaign_creation_data',
    JSON.stringify({ invalid: true })
  );
  localStorage.setItem(
    LEGACY_LEVEL_SELECTION_KEY,
    JSON.stringify({ campaignTitle: 'Recovered', level1s: ['Consumers'] })
  );
  expect(loadCampaignCreationDraft()?.segment).toMatchObject({
    campaignTitle: 'Recovered',
    level1: 'Consumers',
  });
  expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toBeNull();
});

describe('campaign creation draft loading and legacy migration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const storedDraft = () =>
    JSON.parse(localStorage.getItem('campaign_creation_data') || 'null');

  it('returns null when neither store has usable data', () => {
    expect(loadCampaignCreationDraft()).toBeNull();
    expect(localStorage.getItem('campaign_creation_data')).toBeNull();
  });

  it('migrates a legacy-only standard draft with tags and capacity', () => {
    localStorage.setItem(
      LEGACY_LEVEL_SELECTION_KEY,
      JSON.stringify({
        campaignTitle: 'Legacy standard',
        level1s: ['Consumers'],
        level2s: ['Retail'],
        level3s: ['Online', 'Offline'],
        tags: ['buyer', 'retail'],
        count: 1200,
        metadata: { ignored: true },
      })
    );

    const draft = loadCampaignCreationDraft();

    expect(draft?.segment).toMatchObject({
      campaignTitle: 'Legacy standard',
      level1: 'Consumers',
      level2s: ['Retail'],
      level3s: ['Online', 'Offline'],
      audienceTargetingMethod: 'standard',
      selectedTagIds: [],
      tags: ['buyer', 'retail'],
      capacity: 1200,
    });
    expect(storedDraft()?.segment).toMatchObject({
      campaignTitle: 'Legacy standard',
      tags: ['buyer', 'retail'],
      capacity: 1200,
    });
    expect(localStorage.getItem('campaign_creation_step')).toBe('1');
    expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toBeNull();
  });

  it('migrates a legacy-only Smart Targeting draft preserving tag order', () => {
    localStorage.setItem(
      LEGACY_LEVEL_SELECTION_KEY,
      JSON.stringify({
        campaignTitle: 'Legacy smart test',
        audienceTargetingMethod: 'smart_targeting',
        selectedTagIds: [7, 3, 7, -2, 5],
        smartTargetingSelectedRawCapacity: 900,
        smartTargetingScoreClasses: ['B', 'A', 'B', 'D'],
        tags: ['second', 'first'],
        count: 900,
      })
    );

    const draft = loadCampaignCreationDraft();

    expect(draft?.segment).toMatchObject({
      campaignTitle: 'Legacy smart test',
      audienceTargetingMethod: 'smart_targeting',
      selectedTagIds: [7, 3, 5],
      smartTargetingSelectionDirty: true,
      smartTargetingSelectedRawCapacity: 900,
      smartTargetingScoreClasses: ['B', 'A'],
      tags: ['second', 'first'],
      capacity: 900,
    });
    expect(storedDraft()?.segment?.selectedTagIds).toEqual([7, 3, 5]);
    expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toBeNull();
  });

  it('infers Smart Targeting execution drafts from legacy tag IDs without a stored method', () => {
    localStorage.setItem(
      LEGACY_LEVEL_SELECTION_KEY,
      JSON.stringify({
        selectedTagIds: [2, '2', 9, -1],
        smartTargetingSelectedRawCapacity: 700,
        smartTargetingScoreClasses: ['C'],
      })
    );

    const draft = loadCampaignCreationDraft();

    expect(draft?.segment).toMatchObject({
      audienceTargetingMethod: 'smart_targeting',
      selectedTagIds: [2, 9],
      smartTargetingSelectedRawCapacity: 700,
      smartTargetingScoreClasses: ['C'],
    });
    expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toBeNull();
  });

  it('infers Excel drafts from a legacy uploaded-file UUID', () => {
    localStorage.setItem(
      LEGACY_LEVEL_SELECTION_KEY,
      JSON.stringify({
        campaignTitle: 'Legacy excel',
        targetAudienceExcelFileUuid: '6ba7b810-9dad-41d1-80b4-00c04fd430c8',
      })
    );

    const draft = loadCampaignCreationDraft();

    expect(draft?.segment).toMatchObject({
      campaignTitle: 'Legacy excel',
      audienceTargetingMethod: 'excel',
      targetAudienceExcelFileUuid: '6ba7b810-9dad-41d1-80b4-00c04fd430c8',
    });
    expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toBeNull();
  });

  it('treats the stored campaign draft as authoritative over conflicting legacy data', () => {
    localStorage.setItem(
      'campaign_creation_data',
      JSON.stringify({
        uuid: 'campaign-uuid',
        segment: {
          campaignTitle: 'Authoritative',
          audienceTargetingMethod: 'standard',
          level1: 'Consumers',
        },
      })
    );
    localStorage.setItem(
      LEGACY_LEVEL_SELECTION_KEY,
      JSON.stringify({
        campaignTitle: 'Stale legacy',
        audienceTargetingMethod: 'smart_targeting',
        selectedTagIds: [1],
        smartTargetingSelectedRawCapacity: 500,
      })
    );

    const draft = loadCampaignCreationDraft();

    expect(draft?.segment.campaignTitle).toBe('Authoritative');
    expect(draft?.segment.audienceTargetingMethod).toBe('standard');
    expect(draft?.segment.selectedTagIds).toBeUndefined();
    expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toBeNull();
    expect(storedDraft()?.segment?.campaignTitle).toBe('Authoritative');
  });

  it('migrates legacy data when the stored campaign draft is malformed', () => {
    localStorage.setItem('campaign_creation_data', '{oops');
    localStorage.setItem(
      LEGACY_LEVEL_SELECTION_KEY,
      JSON.stringify({
        campaignTitle: 'Recovered',
        level1s: ['Consumers'],
        level2s: ['Retail'],
        level3s: ['Online'],
      })
    );

    const draft = loadCampaignCreationDraft();

    expect(draft?.segment.campaignTitle).toBe('Recovered');
    expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toBeNull();
    expect(storedDraft()?.segment?.campaignTitle).toBe('Recovered');
  });

  it('loads a valid campaign draft even when the legacy data is corrupt', () => {
    localStorage.setItem(LEGACY_LEVEL_SELECTION_KEY, '{oops');
    localStorage.setItem(
      'campaign_creation_data',
      JSON.stringify({
        uuid: 'campaign-uuid',
        segment: { campaignTitle: 'Fresh' },
      })
    );

    const draft = loadCampaignCreationDraft();

    expect(draft?.uuid).toBe('campaign-uuid');
    expect(draft?.segment.campaignTitle).toBe('Fresh');
    expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toBeNull();
  });

  it('keeps legacy data when migration persistence fails', () => {
    localStorage.setItem(
      LEGACY_LEVEL_SELECTION_KEY,
      JSON.stringify({ campaignTitle: 'Legacy', level1s: ['Consumers'] })
    );
    const setItem = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('Storage full');
      });
    try {
      const draft = loadCampaignCreationDraft();
      expect(draft?.segment.campaignTitle).toBe('Legacy');
      expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toContain(
        'Legacy'
      );
      expect(localStorage.getItem('campaign_creation_data')).toBeNull();
    } finally {
      setItem.mockRestore();
    }
  });

  it('is idempotent across repeated initialization', () => {
    localStorage.setItem(
      LEGACY_LEVEL_SELECTION_KEY,
      JSON.stringify({
        campaignTitle: 'Legacy',
        level1s: ['Consumers'],
        level2s: ['Retail'],
        level3s: ['Online'],
      })
    );

    const first = loadCampaignCreationDraft();
    const second = loadCampaignCreationDraft();

    expect(second?.segment).toEqual(first?.segment);
    expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toBeNull();
  });

  it('normalizes a stored legacy level field into the segment shape', () => {
    localStorage.setItem(
      'campaign_creation_data',
      JSON.stringify({
        uuid: 'campaign-uuid',
        level: { campaignTitle: 'Old shape', platform: 'bale' },
      })
    );

    const draft = loadCampaignCreationDraft();

    expect(draft?.uuid).toBe('campaign-uuid');
    expect(draft?.segment.campaignTitle).toBe('Old shape');
    expect(draft?.segment.platform).toBe('bale');
    const persisted = storedDraft();
    expect(persisted?.segment).toBeDefined();
    expect(persisted?.level).toBeUndefined();
  });

  it('keeps legacy data in prepareCampaignCreationDraft when persistence fails', () => {
    localStorage.setItem(
      LEGACY_LEVEL_SELECTION_KEY,
      '{"campaignTitle":"Legacy"}'
    );
    const setItem = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('Storage full');
      });
    try {
      const persisted = prepareCampaignCreationDraft(
        createCampaignCreationDraft({
          segment: { campaignTitle: 'Replacement' },
        })
      );
      expect(persisted).toBe(false);
    } finally {
      setItem.mockRestore();
    }
    expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toContain(
      'Legacy'
    );
  });

  it('preserves the previous draft when writing the new step fails', () => {
    localStorage.setItem(
      'campaign_creation_data',
      '{"segment":{"campaignTitle":"Original"}}'
    );
    localStorage.setItem('campaign_creation_step', '3');
    const originalSetItem = Storage.prototype.setItem;
    const setItem = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(function (this: Storage, key, value) {
        if (key === 'campaign_creation_step') throw new Error('Storage full');
        originalSetItem.call(this, key, value);
      });
    try {
      expect(
        prepareCampaignCreationDraft(
          createCampaignCreationDraft({
            segment: { campaignTitle: 'Replacement' },
          })
        )
      ).toBe(false);
      expect(storedDraft()?.segment?.campaignTitle).toBe('Original');
      expect(localStorage.getItem('campaign_creation_step')).toBe('3');
    } finally {
      setItem.mockRestore();
    }
  });

  it('restores the previous step when writing the replacement draft fails', () => {
    localStorage.setItem(
      'campaign_creation_data',
      '{"segment":{"campaignTitle":"Original"}}'
    );
    localStorage.setItem('campaign_creation_step', '3');
    const originalSetItem = Storage.prototype.setItem;
    const setItem = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(function (this: Storage, key, value) {
        if (key === 'campaign_creation_data') throw new Error('Storage full');
        originalSetItem.call(this, key, value);
      });
    try {
      expect(
        prepareCampaignCreationDraft(
          createCampaignCreationDraft({
            segment: { campaignTitle: 'Replacement' },
          })
        )
      ).toBe(false);
      expect(storedDraft()?.segment?.campaignTitle).toBe('Original');
      expect(localStorage.getItem('campaign_creation_step')).toBe('3');
    } finally {
      setItem.mockRestore();
    }
  });

  it('retains the legacy selection when migration cannot write its step', () => {
    localStorage.setItem(
      LEGACY_LEVEL_SELECTION_KEY,
      '{"campaignTitle":"Legacy"}'
    );
    const originalSetItem = Storage.prototype.setItem;
    const setItem = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(function (this: Storage, key, value) {
        if (key === 'campaign_creation_step') throw new Error('Storage full');
        originalSetItem.call(this, key, value);
      });
    try {
      expect(loadCampaignCreationDraft()?.segment.campaignTitle).toBe('Legacy');
      expect(localStorage.getItem('campaign_creation_data')).toBeNull();
      expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toContain(
        'Legacy'
      );
    } finally {
      setItem.mockRestore();
    }
    expect(loadCampaignCreationDraft()?.segment.campaignTitle).toBe('Legacy');
    expect(localStorage.getItem(LEGACY_LEVEL_SELECTION_KEY)).toBeNull();
  });
});
