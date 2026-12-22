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
    bar.replaceChildren(...items);
  }
  flatten(element);
  const navbar = mountLiquidGlassNavbar(element, {
    ...LOOK, transparency: transparency(),
    overflow: { maxVisible: width => {
      const slots = slotsIn(width - 20);
      return Math.max(1, slots - pinned - Number(total > slots));
    } },
  });
  return {
    sync: () => navbar.sync(),
    // The glass bar moves its own selection on tap.
    select() {},
    update(next) { flatten(next); navbar.update(next); },
    setTransparency: value => navbar.setTransparency(value),
    destroy: () => navbar.destroy(),
  };
}
