import './invoiceDocument.css';
import './adminDocument.css';

/** Open a standalone, read-only copy without serializing invoice data into HTML. */
export function openInvoiceDocument(
  source: HTMLElement,
  title: string,
  printLabel: string,
  blockedMessage: string
): void {
  const page = window.open('', '_blank');
  if (!page) {
    window.alert(blockedMessage);
    return;
  }

  const doc = page.document;
  doc.title = title;
  doc.documentElement.lang = source.lang || document.documentElement.lang;
  doc.documentElement.dir = source.dir || document.documentElement.dir;
  doc.head.replaceChildren();
  const charset = doc.createElement('meta');
  charset.setAttribute('charset', 'utf-8');
  doc.head.append(charset);
  document.querySelectorAll('link[rel="stylesheet"], style').forEach(style => {
    const copy = style.cloneNode(true) as HTMLElement;
    if (style instanceof HTMLLinkElement && copy instanceof HTMLLinkElement) {
      copy.href = style.href;
    }
    doc.head.append(copy);
  });
  doc.title = title;
  doc.body.replaceChildren();
  doc.body.className = 'invoice-document';

  const toolbar = doc.createElement('div');
  toolbar.className = 'invoice-document__toolbar';
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = printLabel;
  button.addEventListener('click', () => page.print());
  toolbar.append(button);

  const copy = source.cloneNode(true) as HTMLElement;
  const originalInputs = source.querySelectorAll('input, textarea');
  copy.querySelectorAll('input, textarea').forEach((input, index) => {
    const original = originalInputs[index] as
      HTMLInputElement | HTMLTextAreaElement;
    const value = doc.createElement('span');
    value.className = input.className;
    value.textContent = original.value;
    input.replaceWith(value);
  });
  copy
    .querySelectorAll(
      '.toolbar, .admin-html-invoice__actions, .admin-html-invoice__notice, .admin-html-invoice__override'
    )
    .forEach(element => element.remove());
  doc.body.append(toolbar, copy);
  page.focus();
}
