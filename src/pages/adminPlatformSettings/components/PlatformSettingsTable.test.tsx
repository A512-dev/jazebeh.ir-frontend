import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, jest } from '@jest/globals';
import PlatformSettingsTable from './PlatformSettingsTable';
import { adminPlatformSettingsTranslations } from '../translations';

jest.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));

describe('mobile platform metadata', () => {
  it('opens and focuses the editor without attaching metadata', () => {
    const attach = jest.fn();
    const copy = adminPlatformSettingsTranslations.en;
    render(
      <PlatformSettingsTable
        items={[
          {
            id: 1,
            uuid: 'one',
            customer_id: 3,
            platform: 'bale',
            name: 'One',
            status: 'active',
            created_at: '',
            updated_at: '',
          },
        ]}
        loading={false}
        error={null}
        copy={copy}
        onOpenStatusModal={() => undefined}
        previewsByUuid={{}}
        previewLoadingByUuid={{}}
        downloadLoadingByUuid={{}}
        onDownloadMultimedia={() => undefined}
        onOpenMetadataModal={() => undefined}
        metadataLoadingById={{}}
        getMetadataKeyOptions={() => ['bale_bot_id']}
        getMetadataForm={() => ({ key: 'bale_bot_id', value: 'draft' })}
        onMetadataKeyChange={() => undefined}
        onMetadataValueChange={() => undefined}
        onAttachMetadata={attach}
        statusLabel={status => status}
        formatDateTime={value => value || '-'}
      />
    );
    const record = screen.getByRole('article');
    fireEvent.click(
      within(record).getAllByRole('button', {
        name: copy.actions.attachMetadata,
      })[0]
    );
    expect(attach).not.toHaveBeenCalled();
    // The browser focus target is part of the interaction contract.
    // eslint-disable-next-line testing-library/no-node-access
    expect(document.activeElement).toBe(within(record).getByRole('combobox'));
    expect(within(record).getByDisplayValue('draft')).toBeTruthy();
  });
});
