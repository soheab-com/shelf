import { presentSheet, sheets } from '../components/snap-sheet.js';
import { setIcon } from '../core/icons.js';
import { createSpring, revealContent } from '../core/motion.js';

export interface Navbar {
  /** Lay the bar out again after its position, font or text size changed. */
  sync(): void;
  /** Move the active state to a tapped item before its page arrives. */
  select(item: HTMLElement): void;
  /** Take over the next page's version of the bar. Items that stay keep their element. */
  update(next: HTMLElement): void;
  setTransparency?(value: number): void;
  destroy(): void;
}

interface Item {
  el: HTMLElement;
  section: HTMLElement;
  /** Keeps the item's place in the bar while it is in More. */
  slot: Comment;
}

/** Everything the overflow needs to know, read in one go. */
interface Measurements {
  /** How much too wide the bar is with every item and More in it. */
  excess: number;
  more: number;
  widths: Map<Item, number>;
}

/** Spill order: low leaves first, then medium, then high, and at last a tab that leads back to a library. */
const RANKS: Record<string, number> = { low: 0, medium: 1, high: 2 };
const rankOf = ({ el }: Item): number => el.dataset.navbarOverflow === 'last' ? 3 : RANKS[el.dataset.navbarPriority ?? ''] ?? 2;
const CURRENT = '[aria-current="page"], [aria-current="location"], [data-navbar-active="true"]';

export const onSide = (): boolean => ['left', 'right'].includes(document.documentElement.dataset.navbarPosition ?? '');

const sectionsOf = (nav: HTMLElement): HTMLElement[] => [...nav.querySelectorAll<HTMLElement>(':scope > [data-navbar-section]')];
const itemsOf = (section: HTMLElement): HTMLElement[] => [...section.querySelectorAll<HTMLElement>(':scope > a')];
const width = (element: HTMLElement): number => element.getBoundingClientRect().width;

/** The current page always stays in the bar. */
const pinned = ({ el }: Item): boolean => el.dataset.navbarOverflow === 'never' || el.matches(CURRENT);

/** Brings a link in line with the next page's version. Returns whether its width may have changed. */
function patch(link: HTMLElement, next: HTMLElement): boolean {
  for (const name of link.getAttributeNames()) {
    if (name !== 'role' && name !== 'class' && !next.hasAttribute(name)) link.removeAttribute(name);
  }
  for (const { name, value } of next.attributes) {
    if (link.getAttribute(name) !== value) link.setAttribute(name, value);
  }
  if (link.innerHTML === next.innerHTML) return false;
  const resized = link.textContent !== next.textContent;
  link.replaceChildren(...next.childNodes);
  return resized;
}

export function mountShelfNavbar(nav: HTMLElement): Navbar {
  const controller = new AbortController();
  const { signal } = controller;
  let items: Item[] = [];
  let spilled: Item[] = [];
  let measured: Measurements | undefined;
  let space = 0;
  /** Widths of the items left in the bar, to notice when a font changes them. */
  let settled = new Map<Item, number>();
  let menuOpen = false;
  let dismissSheet: (() => void) | undefined;
  let placed = false;

  // The pill that slides to the current item.
  const indicator = document.createElement('span');
  indicator.className = 'shelf-nav__indicator';
  indicator.setAttribute('aria-hidden', 'true');
  indicator.hidden = true;

  const moreWrap = document.createElement('div');
  moreWrap.className = 'shelf-nav__more-wrap';
  moreWrap.hidden = true;
  moreWrap.innerHTML = `<button type="button" class="shelf-nav__more" aria-haspopup="menu" aria-expanded="false" aria-label="More navigation links">
    <span data-navbar-icon></span><span data-navbar-label>More</span></button>`;
  const moreButton = moreWrap.querySelector('button')!;
  const moreIcon = moreButton.querySelector<HTMLElement>('[data-navbar-icon]')!;
  const moreLabel = moreButton.querySelector<HTMLElement>('[data-navbar-label]')!;
  setIcon(moreIcon, 'ellipsis');

  const menu = document.createElement('div');
  menu.className = 'shelf-nav__menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', 'More navigation');
  menu.hidden = true;

  nav.classList.add('shelf-nav--ready');
  nav.prepend(indicator);
  nav.append(moreWrap);
  document.body.append(menu);

  function collectItems(): void {
    const settings = nav.querySelector(':scope > [data-navbar-key="site-settings"]');
    if (settings) nav.insertBefore(moreWrap, settings);
    items = sectionsOf(nav).flatMap(section => itemsOf(section).map(el => ({
      el, section, slot: document.createComment('nav-slot'),
    })));
  }

  /** More takes the name and icon of the current page when that page is in its menu. */
  function syncMore(): void {
    const current = menu.querySelector<HTMLElement>(CURRENT);
    const label = current?.querySelector('[data-navbar-label]')?.textContent?.trim() || 'More';
    moreButton.toggleAttribute('data-navbar-overflow-current', Boolean(current));
    if (moreLabel.textContent === label) return;
    moreLabel.textContent = label;
    const icon = current?.querySelector<HTMLElement>('[data-navbar-icon]')?.cloneNode(true);
    moreIcon.replaceChildren(...icon?.childNodes ?? []);
    if (!icon) setIcon(moreIcon, 'ellipsis');
  }

  function restoreItems(): void {
    for (const { el, slot } of spilled) {
      slot.replaceWith(el);
      el.removeAttribute('role');
      el.classList.remove('shelf-nav__menu-item');
    }
    spilled = [];
  }

  /** Moves `next` into More, after putting everything else back. */
  function spill(next: Item[]): void {
    restoreItems();
    spilled = next;
    for (const { el, slot } of next) {
      el.replaceWith(slot);
      el.setAttribute('role', 'menuitem');
      el.classList.add('shelf-nav__menu-item');
    }
    // The least important item left first, so reversed the menu reads like the bar did.
    menu.replaceChildren(...[...next].reverse().map(item => item.el));
    moreWrap.hidden = !next.length;
    syncSections();
    syncMore();
  }

  function syncSections(): void {
    for (const section of sectionsOf(nav)) {
      section.hidden = !items.some(item => item.section === section && !spilled.includes(item));
    }
  }

  function spillOrder(): Item[] {
    return items.filter(item => !pinned(item)).reverse().sort((a, b) => rankOf(a) - rankOf(b));
  }

  /** What the wrapper leaves next to the brand, which Home doesn't show. */
  function spaceInWrapper(): number {
    const wrapper = nav.parentElement!;
    const style = getComputedStyle(wrapper);
    const brand = wrapper.querySelector<HTMLElement>(':scope > .catalog-nav-brand')?.offsetWidth ?? 0;
    const brandSpace = brand && (brand + (parseFloat(style.columnGap) || 16)) * 2;
    return Math.ceil(wrapper.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - brandSpace);
  }

  /** The room the bar may take: that, and its own maximum width. */
  const available = (): number => Math.min(space, innerWidth, nav.clientWidth + 1);

  /** Reads all widths at once, with every item and More in the bar. */
  function measure(): Measurements {
    const gap = parseFloat(getComputedStyle(nav).columnGap) || 0;
    const sizes = new Map(items.map(item => [item, width(item.el)]));
    const frames = new Map(sectionsOf(nav).map(section => {
      const own = items.filter(item => item.section === section);
      // Without a box of its own (display: contents), a section adds nothing around its items.
      return [section, Math.max(0, width(section) - own.reduce((sum, item) => sum + sizes.get(item)!, 0)) + gap];
    }));
    // Counting the section's frame with every item can only overrate what moving one frees up,
    // so the first guess never moves too many. `layout` moves the rest if there is any.
    const widths = new Map(items.map(item => [item, sizes.get(item)! + frames.get(item.section)!]));
    return { excess: nav.scrollWidth - available(), more: width(moreWrap) + gap, widths };
  }

  /** Which items have to go for the bar to fit. */
  function plan({ excess, more, widths }: Measurements): Item[] {
    const next: Item[] = [];
    if (excess <= more) return next;
    for (const item of spillOrder()) {
      if (excess <= 0) break;
      next.push(item);
      excess -= widths.get(item)!;
    }
    return next;
  }

  function layout(): void {
    closeMenu();
    if (onSide()) {
      spill([]);
      measured = undefined;
    } else {
      restoreItems();
      syncSections();
      moreWrap.hidden = false;
      // A pill in flight can reach past a narrower bar, which would count as overflow.
      indicator.style.display = 'none';
      space = spaceInWrapper();
      measured = measure();
      let next = plan(measured);
      spill(next);
      const order = spillOrder();
      while (next.length && next.length < order.length && nav.scrollWidth > available()) {
        next = order.slice(0, next.length + 1);
        spill(next);
      }
      indicator.style.removeProperty('display');
    }
    placeIndicator(placed);
    placed = true;
    settled = new Map(items.filter(item => !spilled.includes(item)).map(item => [item, width(item.el)]));
  }

  // The pill can change direction before a previous slide has settled.
  const slide = ['--lens-x', '--lens-y', 'width', 'height'].map(property =>
    createSpring(0, px => indicator.style.setProperty(property, `${px}px`), { response: .38, dampingRatio: .92, kind: 'highlights' }));
  indicator.style.transform = 'translate3d(var(--lens-x),var(--lens-y),0)';
  signal.addEventListener('abort', () => slide.forEach(spring => spring.stop()), { once: true });

  function placeIndicator(animate: boolean): void {
    const active = nav.querySelector<HTMLElement>('[data-navbar-section] > :is([aria-current="page"], [data-navbar-active="true"])')
      ?? (moreButton.hasAttribute('data-navbar-overflow-current') ? moreButton : null);
    const bar = nav.getBoundingClientRect();
    const item = active?.getBoundingClientRect();
    if (!item?.width || !bar.width) {
      indicator.hidden = true;
      return;
    }
    const values = [item.left - bar.left - nav.clientLeft, item.top - bar.top - nav.clientTop, item.width, item.height];
    slide.forEach((spring, i) => {
      if (indicator.hidden || !animate) spring.set(values[i]);
      else if (spring.target !== values[i]) spring.to(values[i]);
    });
    indicator.hidden = false;
  }

  function positionMenu(): void {
    const button = moreButton.getBoundingClientRect();
    const margin = 12;
    menu.style.visibility = 'hidden';
    menu.hidden = false;
    const left = Math.max(margin, Math.min(button.right - menu.offsetWidth, innerWidth - menu.offsetWidth - margin));
    const top = document.documentElement.dataset.navbarPosition === 'top'
      ? Math.min(button.bottom + 8, innerHeight - menu.offsetHeight - margin)
      : Math.max(margin, button.top - menu.offsetHeight - 8);
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    menu.style.visibility = '';
  }

  function closeMenu(restoreFocus = false): void {
    if (!menuOpen) return;
    if (dismissSheet) { dismissSheet(); return; }
    menuOpen = false;
    menu.hidden = true;
    moreButton.setAttribute('aria-expanded', 'false');
    if (restoreFocus && moreButton.isConnected) moreButton.focus();
  }

  function openMenu(): void {
    if (!spilled.length) return;
    menuOpen = true;
    moreButton.setAttribute('aria-expanded', 'true');
    if (sheets.matches) {
      menu.hidden = false;
      dismissSheet = presentSheet(menu, nav.getAttribute('aria-label') ?? 'More', signal, () => {
        dismissSheet = undefined;
        closeMenu();
      });
      return;
    }
    positionMenu();
    revealContent(menu, 'sheets');
    (menu.querySelector<HTMLElement>('[aria-current="page"]') ?? menu.querySelector<HTMLElement>('a'))?.focus({ preventScroll: true });
  }

  moreButton.addEventListener('click', event => {
    event.stopPropagation();
    if (menuOpen) closeMenu(true);
    else openMenu();
  }, { signal });
  document.addEventListener('click', event => {
    if (menuOpen && !dismissSheet && !menu.contains(event.target as Node | null)) closeMenu();
  }, { signal });
  menu.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a')) closeMenu();
  }, { signal });

  /** Arrow keys, Home and End walk through `targets`. */
  function moveFocus(event: KeyboardEvent, targets: HTMLElement[], previous: string, next: string): void {
    const index = targets.indexOf(document.activeElement as HTMLElement);
    const to = ({ [previous]: index - 1, [next]: index + 1, Home: 0, End: targets.length - 1 })[event.key];
    if (index < 0 || to === undefined) return;
    event.preventDefault();
    targets[(to + targets.length) % targets.length].focus();
  }
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape') { closeMenu(true); return; }
    const targets = [
      ...items.filter(item => !spilled.includes(item)).map(item => item.el),
      ...(moreWrap.hidden ? [] : [moreButton]),
    ].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    if (onSide()) moveFocus(event, targets, 'ArrowUp', 'ArrowDown');
    else moveFocus(event, targets, 'ArrowLeft', 'ArrowRight');
  }, { signal });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
    } else moveFocus(event, [...menu.querySelectorAll<HTMLElement>('a')], 'ArrowUp', 'ArrowDown');
  }, { signal });

  // Mobile browser chrome can change only the height while scrolling.
  // Keep the tab layout and any open menu stable in that case.
  let viewport = innerWidth;
  let resizeFrame = 0;
  addEventListener('resize', () => {
    resizeFrame ||= requestAnimationFrame(() => {
      resizeFrame = 0;
      if (viewport !== innerWidth) {
        viewport = innerWidth;
        layout();
      } else if (menuOpen && !dismissSheet) positionMenu();
    });
  }, { passive: true, signal });

  // A web font that arrives late changes the labels' widths; one that was cached doesn't.
  document.fonts.addEventListener('loadingdone', () => {
    if (!menuOpen && [...settled].some(([item, before]) => Math.abs(width(item.el) - before) > .5)) layout();
  }, { signal });

  // Follows size changes without cutting short a slide that is already under way.
  const resizes = new ResizeObserver(() => placeIndicator(true));
  resizes.observe(nav);

  collectItems();
  layout();

  return {
    sync: layout,
    select(link) {
      if (!items.some(item => item.el === link)) return;
      for (const { el } of items) {
        el.removeAttribute('aria-current');
        el.removeAttribute('data-navbar-active');
      }
      link.setAttribute('aria-current', 'page');
      syncMore();
      placeIndicator(true);
    },
    update(next) {
      const sections = sectionsOf(nav), nextSections = sectionsOf(next);
      const nextItems = nextSections.flatMap(itemsOf);
      const sameShape = sections.length === nextSections.length && items.length === nextItems.length
        && sections.every((section, i) => section.dataset.navbarKey === nextSections[i].dataset.navbarKey)
        && items.every((item, i) => item.section.dataset.navbarKey === nextItems[i].parentElement!.dataset.navbarKey);
      if (!sameShape) {
        closeMenu();
        restoreItems();
        for (const section of sections) section.remove();
        for (const section of nextSections) nav.insertBefore(section, moreWrap);
        collectItems();
        layout();
        return;
      }
      // Moving between pages usually changes only which item is current: slide to it,
      // and lay the bar out again only when that changes what fits.
      const resized = items.map((item, i) => patch(item.el, nextItems[i])).includes(true);
      const wanted = measured ? plan(measured) : [];
      const spaceChanged = !onSide() && spaceInWrapper() !== space;
      if (resized || spaceChanged || wanted.length !== spilled.length || wanted.some(item => !spilled.includes(item))) layout();
      else {
        syncMore();
        placeIndicator(true);
      }
    },
    destroy() {
      closeMenu();
      restoreItems();
      controller.abort();
      resizes.disconnect();
      cancelAnimationFrame(resizeFrame);
      indicator.remove();
      moreWrap.remove();
      menu.remove();
      nav.classList.remove('shelf-nav--ready');
    },
  };
}
