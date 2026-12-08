import { expect, it, jest } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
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

it('keeps copied and read-only amounts visible while hiding currency labels', () => {
  const style = document.createElement('style');
  style.textContent = readFileSync(
    join(process.cwd(), 'src/utils/invoiceDocument/adminDocument.css'),
    'utf8'
  );
  document.head.append(style);
  const container = document.createElement('div');
  container.className = 'invoice-document';
  container.innerHTML = `
    <div class="admin-html-invoice__money-value"><span class="admin-html-invoice__input">123</span><span>rial</span></div>
    <div class="admin-html-invoice__money-value"><span>456</span><span>rial</span></div>
    <div class="admin-html-invoice__money-value"><span>Unavailable</span></div>
  `;
  document.body.append(container);

  const rows = container.querySelectorAll('.admin-html-invoice__money-value');
  rows.forEach(row => {
    expect(window.getComputedStyle(row.firstElementChild!).display).not.toBe(
      'none'
    );
    if (row.children.length > 1) {
      expect(window.getComputedStyle(row.lastElementChild!).display).toBe(
        'none'
      );
    }
  });

  container.remove();
  style.remove();
});
