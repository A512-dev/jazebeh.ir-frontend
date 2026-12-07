import { expect, it, jest } from '@jest/globals';
import { openInvoiceDocument } from './openInvoiceDocument';

it('opens a read-only document and prints only when its button is clicked', () => {
  const pageDocument = document.implementation.createHTMLDocument();
  const print = jest.fn();
  const focus = jest.fn();
  const open = jest.spyOn(window, 'open').mockReturnValue({
    document: pageDocument,
    print,
    focus,
  } as unknown as Window);
  const source = document.createElement('div');
  source.dir = 'rtl';
  source.lang = 'fa';
  const input = document.createElement('input');
  input.value = '<buyer>';
  source.append(input);

  openInvoiceDocument(source, 'Invoice', 'Print / save PDF', 'Blocked');

  expect(pageDocument.documentElement.dir).toBe('rtl');
  expect(pageDocument.body.textContent).toContain('<buyer>');
  expect(pageDocument.querySelector('input')).toBeNull();
  expect(print).not.toHaveBeenCalled();
  pageDocument.querySelector('button')!.click();
  expect(print).toHaveBeenCalledTimes(1);
  expect(focus).toHaveBeenCalledTimes(1);
  open.mockRestore();
});

it('reports a blocked pop-up', () => {
  const open = jest.spyOn(window, 'open').mockReturnValue(null);
  const alert = jest.spyOn(window, 'alert').mockImplementation(() => {});
  openInvoiceDocument(
    document.createElement('div'),
    'Invoice',
    'Print',
    'Blocked'
  );
  expect(alert).toHaveBeenCalledWith('Blocked');
  open.mockRestore();
  alert.mockRestore();
});
