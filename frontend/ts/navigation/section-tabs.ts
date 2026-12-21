/** The links under a page's title. What doesn't fit goes to More. */
import { onChoicesChanged } from '../core/choices.js';
import { revealContent } from '../core/motion.js';
import { onPageLayout } from '../core/page.js';
import { navbarPlacement, orderedItems } from './navbar.js';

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
  settled: boolean;
}

const RANKS: Record<string, number> = { high: 0, medium: 1, low: 2 };
const rows = new Map<Element, Row>();
const px = (value: string): number => parseFloat(value) || 0;

function mount(nav: HTMLElement): Row {
  const scroll = nav.querySelector<HTMLElement>('.section-tabs__scroll')!;
  const group = scroll.querySelector<HTMLElement>('[data-navbar-key]')!;
  const key = group.dataset.navbarKey!;
  const name = (link: HTMLElement): string => link.dataset.catalogDestination!;
  const details = nav.querySelector<HTMLDetailsElement>('.section-tabs__more');
  const menu = details?.querySelector<HTMLElement>('.section-tabs__menu');
  const tabs: Tab[] = [];
  const own: HTMLAnchorElement[] = [];
  for (const link of orderedItems([...group.querySelectorAll<HTMLAnchorElement>(':scope > a')], key, name)) {
    const placement = navbarPlacement(key, name(link));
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
  details?.addEventListener('toggle', () => { if (details.open) revealContent(menu!); });
  const more = details && menu ? { details, menu, own, summary: details.querySelector('summary')! } : undefined;
  // It counts as visible until it is measured, so everything is known after one layout.
  if (more) details!.hidden = false;
  return { nav, scroll, group, tabs, more, settled: false };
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
  if (!more) {
    if (!row.settled) showCurrent(row);
    row.settled = true;
    return;
  }
  const { details, summary, own } = more;
  const focused = document.activeElement;
  summary.textContent = 'More';
  summary.removeAttribute('data-current');
  details.hidden = false;
  for (const { link } of tabs) link.hidden = false;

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

// Reports once for a new row, before it is painted, and again when its width changes.
const observer = new ResizeObserver(entries => {
  for (const { target } of entries) {
    const row = rows.get(target);
    if (row) fit(row);
  }
});

onPageLayout(() => {
  for (const nav of rows.keys()) {
    if (nav.isConnected) continue;
    observer.unobserve(nav);
    rows.delete(nav);
  }
  for (const nav of document.querySelectorAll<HTMLElement>('.section-tabs')) {
    if (rows.has(nav)) continue;
    rows.set(nav, mount(nav));
    observer.observe(nav);
  }
});

const refit = (): void => rows.forEach(fit);
document.fonts.addEventListener('loadingdone', refit);
onChoicesChanged(keys => {
  if (['catalog-style', 'catalog-font', 'catalog-font-size'].some(key => keys.has(key))) refit();
});
