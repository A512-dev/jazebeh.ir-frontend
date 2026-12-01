import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from '@jest/globals';
import SegmentPriceFactorsTable from './SegmentPriceFactorsTable';
import { segmentPriceFactorTranslations } from '../translations';

describe('segment factor mobile history', () => {
  it('expands records independently', () => {
    render(
      <SegmentPriceFactorsTable
        items={[
          {
            platform: 'one',
            level3: 'a',
            price_factor: 1,
            created_at: '2026-01-01',
          },
          {
            platform: 'two',
            level3: 'b',
            price_factor: 2,
            created_at: '2026-01-02',
          },
        ]}
        loading={false}
        error={null}
        copy={segmentPriceFactorTranslations.en}
        formatDateTime={value => value || ''}
        isRTL={false}
      />
    );
    const buttons = screen.getAllByRole('button', { name: 'Show more' });
    fireEvent.click(buttons[0]);
    fireEvent.click(buttons[1]);
    expect(buttons[0].getAttribute('aria-expanded')).toBe('true');
    expect(buttons[1].getAttribute('aria-expanded')).toBe('true');
  });
});
