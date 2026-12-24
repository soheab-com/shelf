/** Results while you type. Only the list, its title and what the other forms search for change. */
import { setLooking } from '../components/describe-box.js';
import { chooseKind } from './one-search.js';
import { fieldsOf } from '../core/forms.js';
import { revealContent } from '../core/motion.js';
import { onPage, prepareContent } from '../core/page.js';
import { startProgress } from '../core/progress.js';
import { rememberPage } from '../navigation/pages.js';
import { announceResults, readPage, replaceAddress, sameBuild } from '../navigation/visit.js';

const LISTING = '.catalog-listing';
const TYPING_PAUSE = 160;

export function show(next: Document, query: string): boolean {
  const listing = next.querySelector<HTMLElement>(LISTING);
  if (!listing || !sameBuild(next)) return false;
  prepareContent(listing);
  document.querySelector(LISTING)?.replaceWith(listing);
  revealContent(listing);
  document.title = next.title;
  document.querySelector('.catalog-title h1')!.textContent = next.querySelector('.catalog-title h1')!.textContent;

  // Filters and sorting go on from this search.
  for (const field of document.querySelectorAll<HTMLInputElement>(':is(#catalog-query, .catalog-sort__menu) input[name="q"]')) {
    field.value = query;
    field.disabled = !query;
  }
  const links = next.querySelector('.filter-panel__links');
  if (links) document.querySelector('.filter-panel__links')?.replaceWith(links);
  return true;
}

onPage(signal => {
  const input = document.querySelector<HTMLInputElement>('#catalog-search-input');
  const form = input?.form;
  if (!input || !form) return;
  const options = { signal };
  let timer: number | undefined;
  let request: AbortController | undefined;
  let shownQuery = input.value.trim();

  function cancel(): void {
    clearTimeout(timer);
    request?.abort();
    request = undefined;
    document.querySelector(LISTING)?.removeAttribute('aria-busy');
  }

  async function search(query: string): Promise<void> {
    if (query === shownQuery) return;
    const fields = fieldsOf(form!);
    fields.set('q', query);
    chooseKind(form!, fields);
    const url = new URL(form!.action);
    url.search = new URLSearchParams([...fields].filter(([, value]) => value)).toString();

    const current = new AbortController();
    request = current;
    document.querySelector(LISTING)?.setAttribute('aria-busy', 'true');
    const finishProgress = startProgress();
    setLooking(form!, fields.get('intent') === '1');
    try {
      const response = await fetch(url, { signal: current.signal, headers: { 'X-Shelf-Typing': '1' } });
      const html = await response.text();
      if (!response.ok || current.signal.aborted || !show(readPage(html), query)) return;
      shownQuery = query;
      const address = new URL(response.url);
      replaceAddress(address);
      rememberPage({ url: address, html });
      announceResults();
    } catch {
      // Enter still searches the regular way.
    } finally {
      finishProgress();
      if (request === current) setLooking(form!, false);
      if (request === current) cancel();
    }
  }

  function schedule(delay: number): void {
    cancel();
    timer = window.setTimeout(search, delay, input!.value.trim());
  }

  input.addEventListener('input', event => {
    if (!(event instanceof InputEvent && event.isComposing)) schedule(TYPING_PAUSE);
  }, options);
  input.addEventListener('compositionend', () => schedule(TYPING_PAUSE), options);
  // The browser's own clear button.
  input.addEventListener('search', () => schedule(0), options);
  form.addEventListener('submit', cancel, options);
  signal.addEventListener('abort', cancel, { once: true });
});
