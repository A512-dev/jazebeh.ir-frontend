import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from '@jest/globals';
import MobileExpandableFields from './MobileExpandableFields';

const DisclosureList: React.FC = () => {
  const [expanded, setExpanded] = useState<string[]>([]);
  const toggle = (id: string) => {
    setExpanded(current =>
      current.includes(id)
        ? current.filter(item => item !== id)
        : [...current, id],
    );
  };

  return (
    <>
      {['record-a', 'record-b'].map(id => (
        <section key={id}>
          <MobileExpandableFields
            id={`${id}-fields`}
            expanded={expanded.includes(id)}
            onToggle={() => toggle(id)}
            showMoreLabel='Show more'
            showLessLabel='Show less'
          >
            <input aria-label={`${id} secondary field`} />
          </MobileExpandableFields>
        </section>
      ))}
    </>
  );
};

describe('MobileExpandableFields', () => {
  it('keeps multiple records expanded independently and hides collapsed controls', () => {
    render(<DisclosureList />);

    const firstToggle = screen.getAllByRole('button', { name: 'Show more' })[0];
    const secondToggle = screen.getAllByRole('button', { name: 'Show more' })[1];
    fireEvent.click(firstToggle);
    fireEvent.click(secondToggle);

    expect(
      screen
        .getAllByRole('button', { name: 'Show less' })[0]
        .getAttribute('aria-expanded'),
    ).toBe('true');
    expect(
      screen
        .getByLabelText('record-a secondary field')
        .closest('div')
        ?.hasAttribute('hidden'),
    ).toBe(false);
    expect(
      screen
        .getByLabelText('record-b secondary field')
        .closest('div')
        ?.hasAttribute('hidden'),
    ).toBe(false);

    fireEvent.click(screen.getAllByRole('button', { name: 'Show less' })[0]);
    expect(
      screen
        .getByLabelText('record-a secondary field')
        .closest('div')
        ?.hasAttribute('hidden'),
    ).toBe(true);
    expect(
      screen
        .getByLabelText('record-b secondary field')
        .closest('div')
        ?.hasAttribute('hidden'),
    ).toBe(false);
  });
});
