/** The links under a page's title. What doesn't fit goes to More. */
import { presentSheet, sheets } from '../components/snap-sheet.js';
import { choiceValue, onChoicesChanged } from '../core/choices.js';
import { revealContent } from '../core/motion.js';
import { onPageLayout, pageSignal } from '../core/page.js';
import { tintOf } from '../appearance/apply.js';
import type { GlassTabs } from '../glass-navbar.js';
import { glass, loadGlass, navbarPlacement, orderedItems } from './navbar.js';

interface Tab {
  link: HTMLAnchorElement;
  /** The same link in More, for when it doesn't fit in the row. */
  copy: HTMLAnchorElement;
  /** The visitor's own picks stay in the row longest, then high, medium and low. */
  rank: number;
}

interface Row {
  nav: HTMLElement;
  scroll: HTMLElement;
  group: HTMLElement;
  tabs: Tab[];
  more?: { details: HTMLDetailsElement; summary: HTMLElement; menu: HTMLElement; own: HTMLAnchorElement[] };
  /** The Glass design draws these links with its own bar. */
  glass?: { bar: GlassTabs; links: HTMLAnchorElement[] };
  /** The server's markup, to draw the bar again for another design. */
  source: HTMLElement;
  settled: boolean;
  /** What the server sent and how the visitor arranged it. Two pages with the same one can share the bar. */
  signature: string;
}

const RANKS: Record<string, number> = { high: 0, medium: 1, low: 2 };
const rows = new Map<Element, Row>();
const px = (value: string): number => parseFloat(value) || 0;
const destination = (link: HTMLElement): string => link.dataset.catalogDestination ?? '';

/** A label without its number, which can change while the tab stays the same. */
function nameOf(link: HTMLElement): string {
  const counts = [...link.querySelectorAll('.tab-count')].map(count => count.textContent);
  return counts.reduce<string>((name, count) => name.replace(count ?? '', ''), link.textContent ?? '').trim();
}

/** Call it before `mount` changes the markup. */
function signatureOf(nav: Element): string {
  const key = nav.querySelector<HTMLElement>('[data-navbar-key]')?.dataset.navbarKey ?? '';
  const links = orderedItems([...nav.querySelectorAll<HTMLAnchorElement>('a[href]')], key, destination);
  return JSON.stringify([key, ...links.map(link =>
    [link.getAttribute('href'), nameOf(link), navbarPlacement(key, destination(link))])]);
}

/** Repository activity is a row of buttons in every design. */
const wantsGlass = (nav: Element): boolean =>
  document.documentElement.dataset.style === 'glass' && !nav.matches('.section-tabs--activity');

/** Which links stay in the Glass bar: the visitor's own picks first, then the most important ones. */
function pin(ranked: { link: HTMLAnchorElement; rank: number }[], slots: number): void {
  const inMore = ranked.some(({ rank }) => rank === Infinity) || ranked.length > slots;
  const kept = [...ranked].filter(({ rank }) => rank !== Infinity).sort((a, b) => a.rank - b.rank)
    .slice(0, inMore ? Math.max(1, slots - 1) : undefined);
  for (const tab of ranked) tab.link.dataset.navbarOverflow = kept.includes(tab) ? 'never' : 'auto';
}

function mountGlass(nav: HTMLElement, { mountGlassTabs }: NonNullable<typeof glass>): Row {
  const signature = signatureOf(nav);
  const source = nav.cloneNode(true) as HTMLElement;
  const scroll = nav.querySelector<HTMLElement>('.section-tabs__scroll')!;
  const group = scroll.querySelector<HTMLElement>('[data-navbar-key]')!;
  const key = group.dataset.navbarKey!;
  const ranked = orderedItems([...group.querySelectorAll<HTMLAnchorElement>(':scope > a')], key, destination).map(link => {
    const placement = navbarPlacement(key, destination(link));
    return { link, placement, rank: placement === 'more' ? Infinity : placement === 'bar' ? -1 : RANKS[link.dataset.navbarPriority ?? ''] ?? 0 };
  }).filter(({ placement }) => placement !== 'hidden');
  const links = ranked.map(({ link }) => link);
  const bar = document.createElement('div');
  bar.className = 'section-tabs__glass';
  bar.append(...links);
  nav.replaceChildren(bar);
  nav.dataset.glass = '';
  nav.hidden = !links.length;
  const row: Row = { nav, scroll: bar, group: bar, tabs: [], signature, source, settled: true };
  // The glass only recognizes aria-current="page".
  setCurrentOf(links, link => link.hasAttribute('aria-current') ? 'page' : null);
  if (links.length) row.glass = { links, bar: mountGlassTabs(bar, slots => pin(ranked, slots)) };
  return row;
}

function mount(nav: HTMLElement): Row {
  if (wantsGlass(nav)) {
    if (glass) return mountGlass(nav, glass);
    // Until the renderer is there these are ordinary tabs.
    void loadGlass().then(redraw, () => {});
  }
  const signature = signatureOf(nav);
  const source = nav.cloneNode(true) as HTMLElement;
  const scroll = nav.querySelector<HTMLElement>('.section-tabs__scroll')!;
  const group = scroll.querySelector<HTMLElement>('[data-navbar-key]')!;
  const key = group.dataset.navbarKey!;
  const details = nav.querySelector<HTMLDetailsElement>('.section-tabs__more');
  const menu = details?.querySelector<HTMLElement>('.section-tabs__menu');
  const tabs: Tab[] = [];
  const own: HTMLAnchorElement[] = [];
  for (const link of orderedItems([...group.querySelectorAll<HTMLAnchorElement>(':scope > a')], key, destination)) {
    const placement = navbarPlacement(key, destination(link));
    if (placement === 'hidden') link.remove();
    else if (placement === 'more' && menu) {
      own.push(link);
      menu.append(link);
    } else {
      group.append(link);
      if (!menu) continue;
      const copy = link.cloneNode(true) as HTMLAnchorElement;
      menu.append(copy);
      tabs.push({ link, copy, rank: placement === 'bar' ? -1 : RANKS[link.dataset.navbarPriority ?? ''] ?? 0 });
    }
  }
  nav.hidden = !group.childElementCount && !own.length;
  details?.addEventListener('toggle', () => { if (details.open) revealContent(menu!, 'sheets'); });
  details?.querySelector('summary')!.addEventListener('click', event => {
    const signal = pageSignal();
    if (!sheets.matches || !signal) return;
    event.preventDefault();
    presentSheet(menu!, 'More', signal, () => {}, { initial: 'full', outside: true });
  });
  const more = details && menu ? { details, menu, own, summary: details.querySelector('summary')! } : undefined;
  // It counts as visible until it is measured, so everything is known after one layout.
  if (more) details!.hidden = false;
  return { nav, scroll, group, tabs, more, signature, source, settled: false };
}

/** The tabs that fit in `room`, most important first. */
function choose(tabs: Tab[], widths: Map<Tab, number>, room: number): Set<Tab> {
  const kept = new Set<Tab>();
  for (const tab of [...tabs].sort((a, b) => a.rank - b.rank)) {
    room -= widths.get(tab)!;
    if (room < -.5) break;
    kept.add(tab);
  }
  return kept;
}

function fit(row: Row): void {
  const { nav, scroll, group, tabs, more } = row;
  if (row.glass) {
    row.glass.bar.sync();
    return;
  }
  const { settled } = row;
  row.settled = true;
  if (!more) {
    if (!settled) showCurrent(row);
    return;
  }
  const { details, summary, own } = more;
  const focused = document.activeElement;
  summary.textContent = 'More';
  summary.removeAttribute('data-current');
  details.hidden = false;
  for (const { link } of tabs) link.hidden = false;

  // Under each other, as channels in the Server design, there is room for all of them.
  if (getComputedStyle(group).flexDirection === 'column') {
    for (const { copy } of tabs) copy.hidden = true;
    details.hidden = !own.length;
    return;
  }
  const gap = px(getComputedStyle(group).columnGap);
  const { paddingLeft, paddingRight } = getComputedStyle(scroll);
  const room = (): number => scroll.clientWidth - px(paddingLeft) - px(paddingRight) + gap;
  const widths = new Map(tabs.map(tab => [tab, tab.link.getBoundingClientRect().width + gap]));
  const total = [...widths.values()].reduce((sum, width) => sum + width, 0);
  const withoutMore = room() + details.offsetWidth + px(getComputedStyle(nav).columnGap);

  let kept = new Set(tabs);
  const overflows = own.length > 0 || total > withoutMore + 1;
  details.hidden = !overflows;
  if (overflows) {
    kept = choose(tabs, widths, room());
    // Every page of the section shows the same leading tabs. The current one gets no special place:
    // when it lands in More, More takes its name instead, which leaves less room for the rest.
    const current = tabs.find(tab => !kept.has(tab) && tab.link.hasAttribute('aria-current'))?.link
      ?? own.find(link => link.hasAttribute('aria-current'));
    if (current) {
      summary.textContent = current.querySelector('[data-navbar-label]')?.textContent?.trim() || 'More';
      summary.setAttribute('data-current', '');
      kept = choose(tabs, widths, room());
    }
  } else details.open = false;

  for (const tab of tabs) {
    tab.link.hidden = !kept.has(tab);
    tab.copy.hidden = kept.has(tab);
    if (focused === tab.link && tab.link.hidden) summary.focus({ preventScroll: true });
    if (focused === tab.copy && tab.copy.hidden) tab.link.focus({ preventScroll: true });
  }
}

function showCurrent({ scroll, group }: Row): void {
  const current = group.querySelector('[aria-current]')?.getBoundingClientRect();
  if (!current) return;
  const view = scroll.getBoundingClientRect();
  if (current.left < view.left) scroll.scrollBy({ left: current.left - view.left - 4 });
  else if (current.right > view.right) scroll.scrollBy({ left: current.right - view.right + 4 });
}

const linksOf = ({ nav, more, glass: own }: Row): Set<HTMLAnchorElement> => new Set(own?.links ?? [...nav.querySelectorAll('a'), ...more?.menu.querySelectorAll('a') ?? []]);

/** Returns whether another link is the current one now. */
function setCurrentOf(links: Iterable<HTMLAnchorElement>, currentOf: (link: HTMLAnchorElement) => string | null | undefined): boolean {
  let changed = false;
  for (const link of links) {
    const current = currentOf(link) ?? null;
    if (link.getAttribute('aria-current') === current) continue;
    changed = true;
    if (current) link.setAttribute('aria-current', current);
    else link.removeAttribute('aria-current');
  }
  return changed;
}
const setCurrent = (row: Row, currentOf: (link: HTMLAnchorElement) => string | null | undefined): boolean =>
  setCurrentOf(linksOf(row), row.glass ? link => currentOf(link) ? 'page' : null : currentOf);

/**
 * Between two pages with the same tabs the bar stays: only the current tab changes. Building it again
 * would make it flicker, lose its place and measure every tab once more.
 */
export function keepTabs(shown: Element, next: Element): boolean {
  const row = rows.get(shown);
  if (!row || row.signature !== signatureOf(next)) return false;
  const current = new Map([...next.querySelectorAll('a')].map(link => [destination(link), link.getAttribute('aria-current')]));
  const moved = setCurrent(row, link => current.get(destination(link)));
  const labels = new Map([...next.querySelectorAll('a')].map(link => [destination(link), link.querySelector('[data-navbar-label]')?.innerHTML]));
  const actives = new Map([...next.querySelectorAll('a')].map(link => [destination(link), link.dataset.navbarActive]));
  for (const link of linksOf(row)) {
    const label = link.querySelector('[data-navbar-label]'), html = labels.get(destination(link));
    if (label && html !== undefined && label.innerHTML !== html) label.innerHTML = html;
    const active = actives.get(destination(link));
    if (active) link.dataset.navbarActive = active;
    else delete link.dataset.navbarActive;
  }
  row.source = next.cloneNode(true) as HTMLElement;
  if (row.glass) {
    // After a tap the glass has moved its lens already.
    if (moved) row.glass.bar.sync();
    return true;
  }
  if (row.more) row.more.details.open = false;
  row.settled = false;
  return true;
}

/** Marks the tab that was chosen right away; its page follows when it arrives. */
export function selectTab(link: HTMLAnchorElement): void {
  // The links in More can be in a sheet, outside their bar.
  const row = [...rows.values()].find(each => each.nav.contains(link) || each.more?.menu.contains(link));
  // The glass bar moves its own selection on tap.
  if (row && !row.glass) setCurrent(row, each => destination(each) === destination(link) ? 'page' : null);
}

// Reports once for a new row, before it is painted, and again when its width changes.
const observer = new ResizeObserver(entries => {
  for (const { target } of entries) {
    const row = rows.get(target);
    if (row) fit(row);
  }
});

function forget(nav: Element): void {
  observer.unobserve(nav);
  rows.get(nav)?.glass?.bar.destroy();
  rows.delete(nav);
}

/** Draws the bars again whose design has another one. */
function redraw(): void {
  for (const [nav, row] of [...rows]) {
    if (!nav.isConnected || wantsGlass(nav) === Boolean(row.glass)) continue;
    const fresh = row.source.cloneNode(true) as HTMLElement;
    const focused = nav.contains(document.activeElement) ? destination(document.activeElement as HTMLElement) : '';
    forget(nav);
    nav.replaceWith(fresh);
    rows.set(fresh, mount(fresh));
    observer.observe(fresh);
    if (focused) fresh.querySelector<HTMLElement>(`[data-catalog-destination="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
  }
}

onPageLayout(() => {
  for (const nav of rows.keys()) {
    if (nav.isConnected) continue;
    forget(nav);
  }
  for (const nav of document.querySelectorAll<HTMLElement>('.section-tabs')) {
    const kept = rows.get(nav);
    if (kept) {
      if (!kept.settled) fit(kept);
      continue;
    }
    rows.set(nav, mount(nav));
    observer.observe(nav);
  }
});

const refit = (): void => rows.forEach(fit);
document.fonts.addEventListener('loadingdone', refit);
onChoicesChanged(keys => {
  if (keys.has('catalog-style')) redraw();
  if (keys.has('catalog-glass')) for (const row of rows.values()) row.glass?.bar.setTransparency(100 - tintOf(choiceValue));
  if (['catalog-style', 'catalog-font', 'catalog-font-size'].some(key => keys.has(key))) refit();
});
