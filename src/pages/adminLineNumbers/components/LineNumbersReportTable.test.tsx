import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from '@jest/globals';
import { AdminLineNumberReportItem } from '../../../types/admin';
import { adminLineNumbersTranslations } from '../translations';
import LineNumbersReportTable from './LineNumbersReportTable';

const copy = adminLineNumbersTranslations.en;
const reportItem: AdminLineNumberReportItem = {
  line_number: '100001',
  total_sent: 10,
  total_parts_sent: 12,
  total_arrived_parts_sent: 9,
  total_non_arrived_parts_sent: 3,
  total_income: 120,
  total_cost: 80,
};

describe('LineNumbersReportTable mobile records', () => {
  it('shows the line number and sent count before revealing remaining report fields', () => {
    render(
      <LineNumbersReportTable
        copy={copy}
        items={[reportItem]}
        loading={false}
        error={null}
      />
    );

    const moreButton = screen.getByRole('button', {
      name: copy.common.showMore,
    });
    expect(moreButton.getAttribute('aria-expanded')).toBe('false');
    expect(screen.getAllByText('100001', { exact: true }).length).toBe(1);
    expect(screen.getAllByText('10', { exact: true }).length).toBeGreaterThan(
      0
    );

    fireEvent.click(moreButton);
    expect(moreButton.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getAllByText('12', { exact: true }).length).toBeGreaterThan(
      0
    );
    expect(screen.getAllByText('120', { exact: true }).length).toBeGreaterThan(
      0
    );
  });
});
