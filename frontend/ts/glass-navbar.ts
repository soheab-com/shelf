/** The Glass design's navigation bar. Its own bundle, because only that design needs the renderer. */
import { mountLiquidGlassNavbar } from '@soheab-com/liquid-glass-navbar';
import css from '@soheab-com/liquid-glass-navbar/navbar.css';
import type { Navbar } from './navigation/shelf-navbar.js';

function addStyles(): void {
  if (!document.getElementById('glass-navbar-css')) {
    const style = document.createElement('style');
    style.id = 'glass-navbar-css';
    style.textContent = css;
    document.head.append(style);
  }
}

const transparency = (): number => 100 - parseFloat(document.documentElement.style.getPropertyValue('--tint') || '45');
/** How many items of the same width fit. A phone's labels are smaller. */
const slotsIn = (width: number): number => Math.floor(width / Math.max(64, Math.min(78, innerWidth * .16)));

const LOOK = {
  layout: 'row', equalWidth: true, equalWidthOverflow: 'truncate',
  contrast: { glow: false, halo: false },
  colors: { selected: 'var(--accent)', unselected: 'var(--text)' },
} as const;

/** The links under a page's title, as a bar of their own. `navigation/section-tabs.ts` says which ones go to More first. */
export interface GlassTabs {
  sync(): void;
  setTransparency(value: number): void;
  destroy(): void;
}

export function mountGlassTabs(bar: HTMLElement, choose: (slots: number) => void): GlassTabs {
  addStyles();
  const pick = (): void => choose(slotsIn(bar.clientWidth - 12));
  pick();
  // What stays in the bar is marked as such, so everything else goes to More.
  const navbar = mountLiquidGlassNavbar(bar, { ...LOOK, transparency: transparency(), refractionSources: false, overflow: { maxVisible: 0 } });
  return {
    sync() {
      pick();
      navbar.sync();
    },
    setTransparency: value => navbar.setTransparency(value),
    destroy: () => navbar.destroy(),
  };
}

/** A label without its number, which the bar doesn't show. */
const nameOf = (item: Element): string => item.querySelector('[data-navbar-label]')?.firstChild?.textContent?.trim() ?? '';
/** What an item looks like and is called. The bar gives an item without a label for screen readers the text it shows. */
function faceOf(item: Element): string {
  const icon = item.querySelector<HTMLElement>('[data-navbar-icon]');
  const label = item.getAttribute('aria-label'), text = item.querySelector('[data-navbar-label]')?.textContent?.trim();
  return [nameOf(item), label === text ? '' : label, icon?.dataset.icon, icon?.querySelector('img')?.getAttribute('src')].join('|');
}
const PATCHED = ['href', 'data-catalog-destination', 'data-navbar-overflow', 'data-navbar-active', 'aria-current'];

export function mountGlassNavbar(element: HTMLElement): Navbar {
  addStyles();
  // One continuous lens across Shelf's separate groups.
  let pinned = 0, total = 0;
  function flatten(bar: HTMLElement): void {
    bar.classList.remove('shelf-nav');
    bar.classList.add('shelf-nav--ready');
    const items = bar.querySelectorAll('a');
    // The glass lens only recognizes aria-current="page".
    for (const item of items) {
      if (item.getAttribute('aria-current') === 'location') item.setAttribute('aria-current', 'page');
    }
    total = items.length;
    pinned = bar.querySelectorAll('[data-navbar-overflow="never"]').length;
    // Tabs that lead back to a library stay as well, as far as there is room beside those and More. Also after turning the phone.
    const slots = slotsIn(Math.min(innerWidth, screen.width) - 20);
    for (const item of bar.querySelectorAll<HTMLElement>('[data-navbar-overflow="last"]')) {
      const stays = pinned < slots - Number(total > slots);
      item.dataset.navbarOverflow = stays ? 'never' : 'auto';
      pinned += Number(stays);
    }
    bar.replaceChildren(...items);
  }
  flatten(element);
  /** How many items the bar shows besides the pinned ones. */
  const maxVisible = (width: number): number => {
    const slots = slotsIn(width - 20);
    return Math.max(0, slots - pinned - Number(total > slots));
  };
  // Without sources Safari has nothing to bend, but it would look for them in every frame of scrolling.
  const navbar = mountLiquidGlassNavbar(element, { ...LOOK, transparency: transparency(), refractionSources: false, overflow: { maxVisible } });

  /**
   * Between most pages the bar shows the same items and only another one is current. Then this changes them in place:
   * the full update measures every item several times, while the new page still has to be laid out.
   */
  function retouch(next: HTMLElement): boolean {
    const items = new Map([...element.querySelectorAll('a')].map(item => [nameOf(item), item]));
    const wanted = [...next.querySelectorAll('a')];
    if (items.size !== wanted.length || element.querySelector('[aria-expanded=true]')
      || wanted.some(item => { const shown = items.get(nameOf(item)); return !shown || faceOf(shown) !== faceOf(item); })) return false;
    // The library keeps the pinned items and then the first ones that fit.
    let room = maxVisible(innerWidth);
    const kept = wanted.filter(item => item.dataset.navbarOverflow === 'never' || room-- > 0).map(nameOf);
    const inBar = [...element.querySelectorAll(':scope > a')].map(nameOf);
    if (kept.join('|') !== inBar.join('|')) return false;
    let moved = false;
    for (const item of wanted) {
      const shown = items.get(nameOf(item))!;
      for (const name of PATCHED) {
        const value = item.getAttribute(name);
        if (shown.getAttribute(name) === value) continue;
        if (value === null) shown.removeAttribute(name);
        else shown.setAttribute(name, value);
        moved ||= name === 'aria-current' || name === 'data-navbar-active';
      }
    }
    // After a tap the glass has moved its lens already.
    if (moved) navbar.sync();
    return true;
  }
  return {
    sync: () => navbar.sync(),
    // The glass bar moves its own selection on tap.
    select() {},
    update(next) { flatten(next); if (!retouch(next)) navbar.update(next); },
    setTransparency: value => navbar.setTransparency(value),
    destroy: () => navbar.destroy(),
  };
}
