/** Opens Shelf's pages in place: fetches the next one and swaps the part that differs. */
import { beforeLeaving, leavePage, prepareContent, showPage } from '../core/page.js';
import { focusedByPointer } from '../core/pointer-focus.js';
import { watchFrames } from '../core/frame-rate.js';
import { moveSmoothly, revealContent } from '../core/motion.js';
import { startProgress } from '../core/progress.js';
import { skipTransition, smoothly, viewTransitions } from '../core/transitions.js';
import { holdBackCards } from './later-cards.js';
import { queueNavbar } from './navbar.js';
import { forgetPages, isAtHand, loadPage, rememberPage } from './pages.js';
import { arrive, hasBar, startLeaving, stopLeaving } from './page-motion.js';
import { preparePageStyles } from './page-styles.js';
import { isListing, libraryPath, listingKey } from './routes.js';
import { keepTabs } from './section-tabs.js';
import { updateServerFrame } from './server-frame.js';
import { sharedParts } from './shared-parts.js';
import { positionOf, rememberPosition, restorePosition, revealAnchor } from './scroll.js';

const DETAIL = '[data-detail-content]';

let pending: AbortController | undefined;
let shown = new URL(location.href);

export const visiting = (): boolean => Boolean(pending);
export const stayHere = (): void => pending?.abort();
/** The address of the page that is showing. During back and forward, `location` is already ahead of it. */
export const shownUrl = (): URL => shown;
export function setShownUrl(url: URL): void { shown = url; }
/** Another address for the same page, without a new step in the history. */
export function replaceAddress(address: URL | string): void {
  shown = new URL(address, location.href);
  if (shown.href !== location.href) history.replaceState(null, '', shown);
}

/** Its icons are drawn for the chosen design before it is shown, or the browser would lay the page out twice. */
export function readPage(html: string): Document {
  const page = new DOMParser().parseFromString(html, 'text/html');
  window.shelfRedraw(page.documentElement);
  return page;
}

/**
 * A tab can outlive a deployment, and settings can change in another tab.
 * Only swap markup that belongs with this page's scripts, styles and settings.
 */
export function sameBuild(next: Document): boolean {
  const { syncVersion, activityVersion } = document.body.dataset;
  return document.documentElement.dataset.build === next.documentElement.dataset.build
    && syncVersion === next.body.dataset.syncVersion && activityVersion === next.body.dataset.activityVersion;
}

/** Says out loud how many results there are now. */
export function announceResults(): void {
  const announcement = document.querySelector('[data-catalog-announcement]');
  const summary = document.querySelector('#results > p')?.textContent?.trim();
  if (announcement && summary) announcement.textContent = summary;
}

const TABS = '.section-tabs';

/** Gives `shown` the attributes of `next`. */
function matchAttributes(shown: Element, next: Element): void {
  for (const { name } of [...shown.attributes]) if (!next.hasAttribute(name)) shown.removeAttribute(name);
  for (const { name, value } of next.attributes) if (shown.getAttribute(name) !== value) shown.setAttribute(name, value);
}

/** The elements from `inner` up to `outer`. */
function pathTo(inner: Element, outer: Element): Element[] {
  const path = [inner];
  for (let each = inner; each !== outer; path.push(each)) each = each.parentElement!;
  return path;
}

/**
 * Swaps everything around a tab bar that both pages have, and returns whether they had one. The bar never
 * leaves the page: taking it out, even for a moment, makes it blink on a phone.
 */
function swapAroundTabs(main: Element, nextMain: Element): boolean {
  const bars = main.querySelectorAll(TABS), nextBars = nextMain.querySelectorAll(TABS);
  if (bars.length !== 1 || nextBars.length !== 1) return false;
  const path = pathTo(bars[0], main), nextPath = pathTo(nextBars[0], nextMain);
  if (path.map(each => each.tagName).join() !== nextPath.map(each => each.tagName).join()) return false;
  if (!keepTabs(bars[0], nextBars[0])) return false;
  for (let i = 0; i < path.length - 1; i++) {
    const kept = path[i], siblings = [...nextPath[i + 1].childNodes];
    const place = siblings.indexOf(nextPath[i] as ChildNode);
    for (const node of [...path[i + 1].childNodes]) if (node !== kept) node.remove();
    kept.before(...siblings.slice(0, place));
    kept.after(...siblings.slice(place + 1));
    matchAttributes(path[i + 1], nextPath[i + 1]);
  }
  return true;
}

/** The same within one library, which can have a second bar. */
function updateSections(shown: Element | null | undefined, next: Element | null): void {
  if (!shown || !next) return;
  const bars = [...shown.children], nextBars = [...next.children];
  nextBars.forEach((nav, index) => {
    const bar = bars[index];
    if (!bar) shown.append(nav);
    else if (!keepTabs(bar, nav)) bar.replaceWith(nav);
  });
  for (const bar of bars.slice(nextBars.length)) bar.remove();
}

/** Puts the next page in place. Returns whether only the detail panel, or the library around it, was refreshed. */
export function replacePage(next: Document): boolean {
  const main = document.querySelector('main')!, nextMain = next.querySelector('main')!;
  const detail = main.querySelector<HTMLElement>(DETAIL), nextDetail = nextMain.querySelector<HTMLElement>(DETAIL);
  const library = main.querySelector<HTMLElement>('.library-page[data-library]');
  const nextLibrary = nextMain.querySelector<HTMLElement>('.library-page[data-library]');
  const sameDetail = Boolean(detail && nextDetail && detail.dataset.detailContent === nextDetail.dataset.detailContent);
  const sameLibrary = Boolean(detail && nextDetail && library && library.dataset.library === nextLibrary?.dataset.library);

  leavePage();
  if (sameDetail) {
    const status = nextMain.querySelector('[data-scan-status]');
    main.querySelector('[data-scan-status]')?.remove();
    const open = [...detail!.querySelectorAll('details[id][open]')].map(details => details.id);
    detail!.replaceWith(nextDetail!);
    if (status) nextDetail!.before(status);
    for (const id of open) nextDetail!.querySelector<HTMLDetailsElement>(`details[id="${CSS.escape(id)}"]`)?.setAttribute('open', '');
    const bars = main.querySelectorAll(TABS), nextBars = nextMain.querySelectorAll(TABS);
    if (bars.length === 1 && nextBars.length === 1) keepTabs(bars[0], nextBars[0]);
  } else if (sameLibrary) {
    const header = nextLibrary!.querySelector('[data-library-header]');
    if (header) library!.querySelector('[data-library-header]')?.replaceWith(header);
    updateSections(library!.querySelector('.repository-sections'), nextLibrary!.querySelector('.repository-sections'));
    detail!.replaceWith(nextDetail!);
  } else if (!swapAroundTabs(main, nextMain)) main.replaceWith(nextMain);
  const footer = next.querySelector('.site-footer');
  if (footer) document.querySelector('.site-footer')?.replaceWith(footer);
  document.title = next.title;
  document.body.toggleAttribute('data-catalog-busy', next.body.hasAttribute('data-catalog-busy'));
  updateServerFrame(next);
  queueNavbar(next);
  showPage();
  return sameDetail || sameLibrary;
}

/** Remembers what has the focus, and returns a function that finds it again in the new page. */
function followFocus(filters: boolean): () => void {
  const focused = document.activeElement;
  const section = focusedByPointer() ? undefined : focused?.closest('.section-tabs')?.getAttribute('aria-label');
  const field = filters && (focused instanceof HTMLInputElement || focused instanceof HTMLSelectElement) && focused.form?.id === 'catalog-query'
    ? focused.id ? `#${CSS.escape(focused.id)}` : `[name="${CSS.escape(focused.name)}"]` : undefined;
  return () => {
    const tabs = section && [...document.querySelectorAll('.section-tabs')].find(nav => nav.getAttribute('aria-label') === section);
    if (tabs) tabs.querySelector<HTMLElement>('a[aria-current]')?.focus({ preventScroll: true });
    if (field) document.querySelector<HTMLElement>(`#catalog-query ${field}`)?.focus({ preventScroll: true });
  };
}

/**
 * Taking a focused element out of the page makes the browser lay out everything around it first: here that would
 * be the whole old page with the new page's styles. Letting go before the styles change costs nothing.
 */
function releaseFocus(): void {
  const focused = document.activeElement;
  if (focused instanceof HTMLElement && focused.closest('main')) focused.blur();
}

/** Scrolls the new page to where the visitor expects to be. */
function settle(partial: boolean, keepTop: number | undefined): void {
  if (revealAnchor(location.hash)) return;
  if (keepTop !== undefined) {
    scrollTo({ top: keepTop, behavior: 'instant' });
    announceResults();
    return;
  }
  if (partial) {
    const detail = document.querySelector(DETAIL);
    if (detail && detail.getBoundingClientRect().top < 0) detail.scrollIntoView({ block: 'start', behavior: 'instant' });
    return;
  }
  const position = listingKey(shown) ? positionOf(shown) : undefined;
  if (position?.top) {
    restorePosition(position);
    return;
  }
  scrollTo({ top: 0, behavior: 'instant' });
  const heading = document.querySelector<HTMLElement>('main h1');
  heading?.setAttribute('tabindex', '-1');
  heading?.focus({ preventScroll: true });
}

/** What differs between two pages of the same kind: a library's tab, or the list's results. */
const PARTS = [`main ${DETAIL}`, 'main .catalog-listing'];
/** The part that `next` changes. Everything when it is another kind of page, another library or another header. */
function changingPart(next: Document): string {
  const kind = (page: Document): string =>
    `${page.querySelector<HTMLElement>('.library-page')?.dataset.library} ${page.querySelector('.library-hero') !== null}`;
  return kind(document) === kind(next) && PARTS.find(part => document.querySelector(part) && next.querySelector(part)) || 'main';
}

/** The tab bar under the title, when `next` has it too. */
function sharedTabs(next: Document): HTMLElement | undefined {
  const [bar, nextBar] = [document, next].map(page =>
    page.querySelector<HTMLElement>('main .section-tabs:not(.section-tabs--activity, [hidden])'));
  const library = (page: Document): string | undefined => page.querySelector<HTMLElement>('.library-page')?.dataset.library;
  return bar && nextBar && bar.getAttribute('aria-label') === nextBar.getAttribute('aria-label')
    && library(document) === library(next) ? bar : undefined;
}

/** Only what changed fades in. Search, filters and the bars stay as they are. */
function fadeIn(bar?: HTMLElement): void {
  const detail = document.querySelector(`main ${DETAIL}`);
  const still = ':not(header, nav, template, dialog, script, [hidden])';
  const parts = detail ? [detail]
    : bar?.isConnected ? [...bar.parentElement!.children].filter(each => each.matches(still))
      : document.querySelectorAll(document.querySelector('main .catalog-listing')
        ? 'main .catalog-listing > :not(.catalog-toolbar, template, [hidden])' : `main > ${still}`);
  parts.forEach(part => revealContent(part));
}

/** The part that a visit to `url` will probably change, before its page is there to compare with. */
function partOf(url: URL): string {
  const library = libraryPath(url);
  const part = library && library === libraryPath(shown) ? PARTS[0] : isListing(shown) && isListing(url) && url.search ? PARTS[1] : 'main';
  return document.querySelector(part) ? part : 'main';
}

let swaps = 0;
/** Until the page that came last is in its place. */
let arrival: Promise<void> | undefined;

/** Changes the page and lets the part that is new come in; the bars, header and search stay as they are. */
async function swapPage(swap: () => void, part: string, returning: boolean, shared?: ReturnType<typeof sharedParts>): Promise<void> {
  const { classList } = document.documentElement;
  const id = ++swaps;
  const hadBar = hasBar(part);
  const travels = shared?.before();
  classList.toggle('page-travel', travels === true);
  let arrived: Promise<unknown> | undefined;
  const change = (): void => {
    swap();
    stopLeaving();
    shared?.after();
    arrived = arrive(part, returning, !hadBar);
  };
  classList.add('page-swap');
  const travelled = Promise.withResolvers<void>();
  if (travels) await smoothly(change, () => {
    shared!.clear();
    travelled.resolve();
  });
  else {
    shared?.clear();
    change();
    travelled.resolve();
  }
  watchFrames();
  arrival = Promise.all([arrived, travelled.promise]).then(() => { if (id === swaps) classList.remove('page-swap', 'page-travel'); });
}

/** Once the browser has drawn what is on the page now. It doesn't draw in the background, so this doesn't wait for long. */
const painted = (): Promise<unknown> => Promise.race([
  new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve))),
  new Promise(resolve => setTimeout(resolve, 100)),
]);

export interface VisitOptions {
  /** The address is in the history already: back, forward, or a refresh of this page. */
  back?: boolean;
  /** Sent with POST. */
  body?: URLSearchParams;
  /** Keep the focus on the filter that was changed. */
  filters?: boolean;
  /** A tab of the bar that returns to its page: also to where that was scrolled to. */
  place?: boolean;
}

export async function visit(url: URL, { back = false, body, filters = false, place = false }: VisitOptions = {}): Promise<void> {
  const top = scrollY;
  rememberPosition(shown);
  pending?.abort();
  skipTransition();
  const controller = new AbortController();
  const { signal } = controller;
  pending = controller;
  const finishProgress = startProgress();
  const main = document.querySelector('main');
  main?.setAttribute('aria-busy', 'true');
  document.documentElement.classList.add('page-moving');
  // A page that is in memory is there before this would show. A library's tabs answer with their highlight.
  const leaving = partOf(url), atHand = isAtHand(url, back);
  if (!body && url.href !== shown.href && leaving !== PARTS[0] && !atHand) startLeaving(leaving, back);
  // A page can be here already at the click. Its layout would hold up the answer to that, which Back doesn't have.
  const answered = back ? undefined : painted();
  try {
    const page = await loadPage(url, signal, { back, body });
    if (signal.aborted) return;
    const next = readPage(page.html);
    if (!next.querySelector('main') || !next.querySelector('.catalog-floating-navigation')) throw new Error('Shelf response was incomplete.');
    if (!sameBuild(next)) {
      if (back) location.replace(page.url);
      else location.assign(page.url);
      return;
    }
    if (body) forgetPages();
    else if (!next.body.hasAttribute('data-catalog-busy')) rememberPage(page);
    const styles = preparePageStyles(next);
    await styles.loaded;
    await answered;
    if (signal.aborted) return;

    const target = new URL(page.url);
    if (!back) target.hash = url.hash;
    // Changing a filter, preset, sort or page of the list keeps your place instead of jumping to the top.
    const keepTop = isListing(shown) && isListing(url) ? top : place && !listingKey(url) ? positionOf(url)?.top : undefined;
    const swap = (): void => {
      if (signal.aborted) return;
      const refocus = followFocus(filters);
      if (!back && target.href !== location.href) history.pushState(null, '', target);
      const atTop = !target.hash && !(keepTop ?? (back || listingKey(target) ? positionOf(target)?.top : 0));
      const fillIn = atTop ? holdBackCards(next) : undefined;
      releaseFocus();
      // From here on, asking for a size or a position lays out the old page with the new page's styles.
      styles.apply();
      const partial = replacePage(next);
      fillIn?.();
      shown = new URL(location.href);
      if (back) {
        const position = positionOf(shown);
        if (position) restorePosition(position);
        else if (!revealAnchor(location.hash)) scrollTo({ top: 0, behavior: 'instant' });
      } else if (!body) settle(partial, keepTop);
      refocus();
    };
    const bar = sharedTabs(next);
    if (bar) {
      // A view transition shows pictures of the page, and draws the changing part over a bar at the bottom.
      // Between tabs the real bar stays, and glides if it has another place.
      moveSmoothly([bar], swap, 'highlights');
      fadeIn(bar);
      watchFrames();
    } else {
      const part = changingPart(next);
      const arrive = part === 'main' ? beforeLeaving(target) : undefined;
      if (viewTransitions()) await swapPage(swap, part, back && target.href !== shown.href, part === 'main' ? sharedParts(shown, target) : undefined);
      else {
        swap();
        fadeIn();
        watchFrames();
      }
      arrive?.();
    }
  } catch (error) {
    if (signal.aborted) return;
    console.error(error);
    if (!body) {
      location.assign(url);
      return;
    }
    const notice = document.createElement('p');
    notice.className = 'status';
    notice.setAttribute('role', 'alert');
    notice.textContent = 'Could not start the GitHub refresh. Try again in a moment.';
    main?.prepend(notice);
  } finally {
    finishProgress();
    if (pending === controller) {
      pending = undefined;
      stopLeaving();
      void Promise.resolve(arrival).then(() => { if (!pending) document.documentElement.classList.remove('page-moving'); });
      main?.removeAttribute('aria-busy');
      watchScan();
    }
  }
}

// While the server scans GitHub, look now and then whether it has finished. A page with parts that
// follow along (`data-live`, with an id) also notices when a scan starts.
const LIVE = '[data-live][id]';
let scanTimer: number | undefined;

export function watchScan(): void {
  clearTimeout(scanTimer);
  const wait = document.body.hasAttribute('data-catalog-busy') ? 2500 : document.querySelector(LIVE) ? 30_000 : 0;
  if (wait) scanTimer = window.setTimeout(checkScan, wait);
}

/** What the server sent for each live part, because scripts change it afterwards. */
const sent = new WeakMap<Element, string>();

function updateLive(next: Document): void {
  for (const part of document.querySelectorAll<HTMLElement>(LIVE)) {
    const nextPart = next.getElementById(part.id);
    const html = nextPart?.outerHTML;
    if (!nextPart || !html || sent.get(part) === html) continue;
    const log = part.querySelector('.run-log');
    const top = log && log.scrollTop + log.clientHeight < log.scrollHeight - 8 ? log.scrollTop : undefined;
    sent.set(nextPart, html);
    part.replaceWith(nextPart);
    prepareContent(nextPart);
    const nextLog = nextPart.querySelector('.run-log');
    // A log keeps showing its last lines, unless you scrolled up to read.
    if (nextLog) nextLog.scrollTop = top ?? nextLog.scrollHeight;
  }
}

async function checkScan(): Promise<void> {
  const { href } = location;
  const current = (): boolean => location.href === href && !pending;
  try {
    if (document.hidden) return;
    const response = await fetch(href, { cache: 'no-store', headers: { 'X-Catalog-Background': 'scan-poll' } });
    if (response.ok && current()) {
      const next = readPage(await response.text());
      if (!current()) return;
      const busy = next.body.hasAttribute('data-catalog-busy');
      const changed = busy !== document.body.hasAttribute('data-catalog-busy');
      if (changed && !document.querySelector('form:is([data-unsaved], [aria-busy])')) replacePage(next);
      else updateLive(next);
    }
  } catch {
    // Keep the current page during a temporary network failure.
  } finally {
    watchScan();
  }
}
