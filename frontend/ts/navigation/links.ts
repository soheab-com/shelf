/** What starts a visit: links, filters, back and forward, and coming back to an old tab. */
import { lookFor } from '../components/describe-box.js';
import { plainClick } from '../core/base.js';
import { chooseKind } from '../pages/one-search.js';
import { askMeaning } from '../pages/understood.js';
import { drafts } from '../core/choices.js';
import { fieldsOf } from '../core/forms.js';
import { comparisonQuery } from '../core/comparison-query.js';
import { selectNavbarItem } from './navbar.js';
import { pressPage } from './pages.js';
import { followsPlace } from './places.js';
import { opensInPlace } from './routes.js';
import { openPanelAt, positionOf, rememberPosition, restorePosition, revealAnchor } from './scroll.js';
import { selectTab } from './section-tabs.js';
import { setShownUrl, shownUrl, visit, stayHere, visiting } from './visit.js';

const linkOf = (event: Event): HTMLAnchorElement | null =>
  event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;

const samePage = (url: URL): boolean => url.origin + url.pathname + url.search === shownUrl().origin + shownUrl().pathname + shownUrl().search;

/** The page a click on `link` opens in place, if it does. */
function destination(link: HTMLAnchorElement | null): URL | undefined {
  if (!link || link.target || link.hasAttribute('download')) return undefined;
  const url = new URL(link.href);
  return opensInPlace(url) && !(url.hash && samePage(url)) ? url : undefined;
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || !plainClick(event)) return;
  const link = linkOf(event);
  const url = destination(link);
  if (!url) {
    // The browser scrolls to a place on this page by itself.
    const place = link && !link.target ? new URL(link.href) : undefined;
    if (!place?.hash || !samePage(place)) return;
    rememberPosition(shownUrl());
    setShownUrl(place);
    openPanelAt(place.hash);
    return;
  }
  event.preventDefault();
  // Tapping the page that is still here calls off the one that is on its way.
  const stays = url.href === location.href;
  if (stays && !visiting()) return;
  // Answer the tap right away; the page follows when it arrives.
  selectTab(link!);
  selectNavbarItem(link!);
  if (stays) stayHere();
  else void visit(url, { place: followsPlace(link!) });
});

// Ask for the page as the button goes down. A finger may still start to scroll, except on the fixed bar.
let cancelPress = (): void => {};
document.addEventListener('pointerdown', event => {
  if (!plainClick(event)) return;
  const link = linkOf(event);
  if (event.pointerType !== 'mouse' && !link?.closest('.catalog-floating-navigation')) return;
  const url = destination(link);
  if (url && url.href !== location.href) cancelPress = pressPage(url);
}, { passive: true });
document.addEventListener('pointercancel', () => cancelPress());
// If there is a click, it follows at once. After a touch it can take a moment.
document.addEventListener('pointerup', event => setTimeout(cancelPress, event.pointerType === 'mouse' ? 0 : 400));

document.addEventListener('submit', event => {
  const form = event.target;
  if (event.defaultPrevented || !(form instanceof HTMLFormElement)) return;
  const action = event.submitter instanceof HTMLButtonElement ? event.submitter.value : '';
  const scan = form.method === 'post' && ['discover', 'refresh-all', 'refresh-features', 'refresh'].includes(action);
  if (form.id !== 'catalog-query' && !form.hasAttribute('data-catalog-quick-filter') && !scan) return;
  event.preventDefault();
  if (scan && (visiting() || document.body.hasAttribute('data-catalog-busy'))) return;
  const fields = fieldsOf(form, event.submitter);
  chooseKind(form, fields);
  const url = new URL(form.getAttribute('action') || location.href, location.href);
  if (!scan) {
    url.search = form.hasAttribute('data-compare-form')
      ? comparisonQuery((fields.get('repos') ?? '').split(',').map(repo => repo.trim()).filter(Boolean))
      // Fields without a choice only make the address longer.
      : new URLSearchParams([...fields].filter(([, value]) => value)).toString() || fields.toString();
  }
  if (fields.get('intent') === '1' && form.matches('.shelf-home__search, .shelf-home__intent form')) {
    if (visiting()) return;
    lookFor(form);
    if (form.hasAttribute('data-ai')) void askMeaning(fields.get('q') ?? '');
    void visit(url);
    return;
  }
  void visit(url, { body: scan ? fields : undefined, filters: form.id === 'catalog-query' });
});

addEventListener('popstate', () => {
  const url = new URL(location.href);
  if (url.href === shownUrl().href) return;
  if (!samePage(url)) {
    void visit(url, { back: true });
    return;
  }
  // Another place on the same page.
  rememberPosition(shownUrl());
  setShownUrl(url);
  const position = positionOf(url);
  if (position) restorePosition(position);
  else if (!revealAnchor(url.hash)) scrollTo({ top: 0, behavior: 'instant' });
});

// Coming back to Shelf after a while shows fresh data in place and keeps the scroll position.
// Pages with unsaved input, open dialogs or settings stay as they are.
const STALE_AFTER = 30_000;
let hiddenAt = 0;
function refreshIfStale(): void {
  if (!hiddenAt || Date.now() - hiddenAt < STALE_AFTER) return;
  hiddenAt = 0;
  const editing = document.activeElement?.matches('input:not([type=button], [type=submit]), textarea, select, [contenteditable]');
  if (visiting() || drafts.size || editing || document.querySelector('dialog[open], [data-detail-content^="settings"]')) return;
  void visit(new URL(location.href), { back: true });
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt ||= Date.now();
  else refreshIfStale();
});
addEventListener('pageshow', event => { if (event.persisted) refreshIfStale(); });
