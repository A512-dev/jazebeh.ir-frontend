import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, jest } from '@jest/globals';
import PlatformBasePricesSection from './PlatformBasePricesSection';
import { segmentPriceFactorTranslations } from '../translations';

jest.mock('../../../hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'en' }),
}));

describe('mobile base prices', () => {
  it('reveals the draft editor without saving and saves only on update', () => {
    const save = jest.fn();
    const change = jest.fn();
    render(
      <PlatformBasePricesSection
        items={[]}
        loading={false}
        error={null}
        copy={segmentPriceFactorTranslations.en}
        getDraftPrice={() => '42'}
        onChangeDraftPrice={change}
        onUpdatePrice={save}
        updatingByPlatform={{}}
      />
    );
    const record = screen.getAllByRole('article')[0];
    fireEvent.click(within(record).getByRole('button', { name: 'Edit' }));
    expect(save).not.toHaveBeenCalled();
    fireEvent.change(within(record).getByRole('spinbutton'), {
      target: { value: '43' },
    });
    expect(change).toHaveBeenCalledWith('sms', '43');
    fireEvent.click(
      within(record).getByRole('button', {
        name: segmentPriceFactorTranslations.en.basePrices.update,
      })
    );
    expect(save).toHaveBeenCalledWith('sms');
  });
});
