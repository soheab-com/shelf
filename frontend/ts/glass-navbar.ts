/** The Glass design's navigation bar. Its own bundle, because only that design needs the renderer. */
import { mountLiquidGlassNavbar } from '@soheab-com/liquid-glass-navbar';
import css from '@soheab-com/liquid-glass-navbar/navbar.css';
import type { Navbar } from './navigation/shelf-navbar.js';

export function mountGlassNavbar(element: HTMLElement): Navbar {
  if (!document.getElementById('glass-navbar-css')) {
    const style = document.createElement('style');
    style.id = 'glass-navbar-css';
    style.textContent = css;
    document.head.append(style);
  }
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
    layout: 'row', equalWidth: true, equalWidthOverflow: 'truncate',
    contrast: { glow: false, halo: false },
    transparency: 100 - parseFloat(document.documentElement.style.getPropertyValue('--tint') || '45'),
    colors: { selected: 'var(--accent)', unselected: 'var(--text)' },
    overflow: { maxVisible: width => {
      // A phone's labels are smaller, and "Languages" is in its More menu.
      const slots = Math.floor((width - 20) / (width < 500 ? 60 : 72));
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
