import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import SatrapDialog from './SatrapDialog';

describe('SatrapDialog', () => {
  beforeEach(() => {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      configurable: true,
      value: function (this: HTMLDialogElement) {
        this.setAttribute('open', '');
      },
    });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', {
      configurable: true,
      value: function (this: HTMLDialogElement) {
        this.removeAttribute('open');
      },
    });
  });

  it('names the dialog and reports close requests', () => {
    const onClose = jest.fn();
    render(
      <SatrapDialog
        open
        title='Customer details'
        closeLabel='Close details'
        onClose={onClose}
      >
        <p>Details content</p>
      </SatrapDialog>,
    );

    expect(
      screen
        .getByRole('dialog', { name: 'Customer details' })
        .hasAttribute('open'),
    ).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Close details' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
