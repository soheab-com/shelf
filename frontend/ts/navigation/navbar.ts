/** The floating navigation bar: where it sits, which items it shows, and which of its two looks is mounted. */
import { applyNavbarPosition, tintOf } from '../appearance/apply.js';
import { applyChoices, choice, choiceValue, onChoicesChanged } from '../core/choices.js';
import { onPageLayout } from '../core/page.js';
import { CHOICE as REMEMBER_TABS, enterPage, forgetPlaces, hintReturn, pointTabs } from './places.js';
import { mountShelfNavbar, onSide, type Navbar } from './shelf-navbar.js';

const host = document.querySelector<HTMLElement>('.catalog-floating-navigation')!;
let bar: Navbar | undefined;
let look: 'shelf' | 'glass' | undefined;
/** The server's markup, before the visitor's order and the overflow changed it. */
let source: HTMLElement | undefined;
/** The next page's bar, until its page is laid out. */
let incoming: HTMLElement | null = null;

const currentNav = (): HTMLElement => host.querySelector<HTMLElement>('[data-catalog-navbar]')!;
const wantedLook = (): 'shelf' | 'glass' =>
  document.documentElement.dataset.style === 'glass' && !onSide() ? 'glass' : 'shelf';

/** Glass brings its own renderer, so it is only downloaded for the design that uses it. */
export type Glass = typeof import('../glass-navbar.js');
/** The renderer, once it is there. */
export let glass: Glass | undefined;
export const loadGlass = async (): Promise<Glass> =>
  glass = await (import(document.documentElement.dataset.glassNavbar!) as Promise<Glass>);

export function orderedItems<T extends HTMLElement>(items: T[], key: string, identify: (item: T) => string): T[] {
  let order: unknown;
  try { order = JSON.parse(choiceValue(`catalog-navbar-order-${key}`) ?? 'null'); } catch { return items; }
  if (!Array.isArray(order)) return items;
  const positions = new Map(order.map((item, index) => [item, index]));
  return items.sort((a, b) => (positions.get(identify(a)) ?? order.length) - (positions.get(identify(b)) ?? order.length));
}

export function navbarPlacement(key: string, item: string): string {
  return choice(`catalog-navbar-placement-${key}-${item}`, ['auto', 'bar', 'more', 'hidden'], 'auto');
}

/** Applies the visitor's own order, leaves out what they hid and lets the tabs return to their pages. */
function arrange(nav: HTMLElement): void {
  pointTabs(nav);
  for (const section of nav.querySelectorAll<HTMLElement>('[data-navbar-section]')) {
    const key = section.dataset.navbarKey ?? '';
    const destination = (item: HTMLElement): string => item.dataset.catalogDestination ?? '';
    const items = [...section.querySelectorAll<HTMLElement>(':scope > [data-catalog-destination]')];
    const ordered = orderedItems([...items], key, destination);
    if (ordered.some((item, index) => item !== items[index])) section.append(...ordered);
    for (const item of ordered) if (navbarPlacement(key, destination(item)) === 'hidden') item.remove();
  }
}

function mount(nav: HTMLElement): void {
  look = wantedLook();
  source = nav.cloneNode(true) as HTMLElement;
  arrange(nav);
  if (look === 'shelf') {
    bar = mountShelfNavbar(nav);
    return;
  }
  const finish = (mountBar: (nav: HTMLElement) => Navbar): void => {
    if (look === 'glass' && !bar) bar = mountBar(currentNav());
  };
  loadGlass().then(({ mountGlassNavbar }) => finish(mountGlassNavbar), () => finish(mountShelfNavbar));
}

/** Call after anything that changes the bar's size, place or look. */
function refresh(): void {
  if (look === wantedLook()) {
    bar?.sync();
    return;
  }
  bar?.destroy();
  bar = undefined;
  const nav = currentNav();
  const fresh = (source ?? nav).cloneNode(true) as HTMLElement;
  nav.replaceWith(fresh);
  mount(fresh);
}

/** Replaces the bar's items: with the next page's, or with the same ones in a new order. */
function setItems(next: HTMLElement): void {
  source = next.cloneNode(true) as HTMLElement;
  arrange(next);
  if (bar) bar.update(next);
  // The glass bar is still on its way; it takes whatever is here when it arrives.
  else currentNav().replaceWith(next);
}

/** The bar changes together with the page around it. */
export function queueNavbar(page: Document): void {
  incoming = page.querySelector('.catalog-floating-navigation [data-catalog-navbar]');
}
onPageLayout(signal => {
  const entered = !look || incoming;
  if (!look || incoming) enterPage(incoming ?? currentNav());
  if (!look) mount(currentNav());
  else if (incoming) setItems(incoming);
  incoming = null;
  if (entered) hintReturn(host, signal);
});

/** The visitor changed the order or visibility of the items in the section `key`. */
export function rearrangeNavbar(key: string): void {
  if (source?.querySelector(`[data-navbar-key="${CSS.escape(key)}"]`)) setItems(source.cloneNode(true) as HTMLElement);
}

/** Answers a tap right away, before its page has arrived. */
export function selectNavbarItem(link: HTMLElement): void { bar?.select(link); }

onChoicesChanged(keys => {
  if (['catalog-style', 'catalog-font', 'catalog-font-size', 'catalog-navbar-position'].some(key => keys.has(key))) refresh();
  // Only a reset changes these outside the page that edits them.
  if (source && [...keys].some(key => /^catalog-navbar-(order|placement)-/.test(key))) setItems(source.cloneNode(true) as HTMLElement);
  // The design decides whether a tab can lead back to a library.
  if ((keys.has(REMEMBER_TABS) || keys.has('catalog-style')) && source) {
    if (choiceValue(REMEMBER_TABS) === 'off') forgetPlaces();
    setItems(source.cloneNode(true) as HTMLElement);
  }
  if (keys.has('catalog-glass')) bar?.setTransparency?.(100 - tintOf(choiceValue));
});
// Without a choice, the design decides where the bar goes, depending on the width.
for (const width of [840, 900]) {
  matchMedia(`(min-width: ${width}px)`).addEventListener('change', () => {
    const { navbarPosition } = document.documentElement.dataset;
    applyNavbarPosition(choiceValue);
    if (document.documentElement.dataset.navbarPosition !== navbarPosition) applyChoices(['catalog-navbar-position']);
  });
}

// The page keeps this much room free for the bar. The stylesheet knows it for each design;
// larger text or a second row can need more. Below a bar at the top, headings get some air as well,
// except in Material, whose page header joins the bar.
const spare = (): number => {
  const { navbarPosition, style } = document.documentElement.dataset;
  if (navbarPosition !== 'top') return 18;
  return style === 'material' ? 0 : 28;
};
let reserved: number | undefined;
new ResizeObserver(() => {
  reserved ??= parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--catalog-navbar-default-space'));
  if (['left', 'right'].includes(document.documentElement.dataset.navbarPosition ?? '')) return;
  const space = host.offsetHeight + spare();
  if (!host.offsetHeight || Math.abs(space - reserved) <= 4) return;
  reserved = space;
  document.documentElement.style.setProperty('--catalog-navigation-space', `${space}px`);
}).observe(host);
