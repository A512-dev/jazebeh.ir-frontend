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

  it('does not render a closed dialog over the page', () => {
    render(
      <SatrapDialog
        open={false}
        title='Discount history'
        closeLabel='Close details'
        onClose={jest.fn()}
      >
        <p>History content</p>
      </SatrapDialog>
    );

    expect(screen.queryByRole('dialog')).toBeNull();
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
      </SatrapDialog>
    );

    const dialog = screen.getByRole('dialog', { name: 'Customer details' });
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.className).toContain('fixed inset-0');
    expect(dialog.className).toContain('sm:m-auto');
    fireEvent.click(screen.getByRole('button', { name: 'Close details' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
