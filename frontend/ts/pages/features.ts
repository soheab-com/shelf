/** A library's Discord features: each opens in a sheet, and you can swipe from one to the next. */
import { createSwipeSheet } from '../components/swipe-sheet.js';
import { plainClick } from '../core/base.js';
import { onPage } from '../core/page.js';
import { startProgress } from '../core/progress.js';
import { readPage } from '../navigation/visit.js';

const keyOf = (link: HTMLAnchorElement): string => link.dataset.featureSheetOpen!;
const contentOf = (root: Document, link: HTMLAnchorElement): HTMLTemplateElement | null =>
  root.querySelector(`#${CSS.escape(`feature-sheet-content-${keyOf(link)}`)}`);

/** Returns the function that opens the sheet at a feature. */
function mount(dialog: HTMLDialogElement, signal: AbortSignal): (link: HTMLAnchorElement) => Promise<void> {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-feature-sheet-open]')];
  const contents = new Map<string, HTMLTemplateElement>();
  const requests = new Map<string, Promise<void>>();

  function load(link: HTMLAnchorElement): Promise<void> {
    const key = keyOf(link);
    const here = contentOf(document, link);
    if (here) {
      contents.set(key, here);
      return Promise.resolve();
    }
    const request = requests.get(key) ?? fetch(link.dataset.sheetUrl!, { signal }).then(async response => {
      const content = response.ok && contentOf(readPage(await response.text()), link);
      if (!content) throw new Error('This feature is unavailable.');
      contents.set(key, content);
    }).finally(() => requests.delete(key));
    requests.set(key, request);
    return request;
  }

  const sheet = createSwipeSheet(dialog, {
    get(page) {
      const link = links[page], content = link && contents.get(keyOf(link));
      return content && { title: link.textContent!.trim(), content };
    },
    addressOf: page => links[page]?.dataset.sheetUrl,
    load: page => load(links[page]),
    closed: () => dialog.dataset.sheetBack!,
  }, signal);
  return link => sheet.open(links.indexOf(link));
}

let open: ((link: HTMLAnchorElement) => Promise<void>) | undefined;
onPage(signal => {
  const dialog = document.querySelector<HTMLDialogElement>('[data-feature-sheet]');
  open = dialog ? mount(dialog, signal) : undefined;
  const selected = document.querySelector<HTMLAnchorElement>('[data-feature-sheet-initial]');
  if (selected) void open?.(selected);
});

document.addEventListener('click', event => {
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('[data-feature-sheet-open]') : null;
  if (!link || !open || !plainClick(event)) return;
  event.preventDefault();
  const finishProgress = startProgress();
  open(link).catch(() => { if (link.isConnected) location.assign(link.href); }).finally(finishProgress);
});
