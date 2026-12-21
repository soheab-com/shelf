import { presentSheet } from './components/snap-sheet.js';
import { createSpring, revealContent } from './motion.js';
import { renderIcons } from './catalog-icons.js';

export interface ShelfNavbarOptions {
  overflow?: boolean;
}

export interface ShelfNavbar {
  setTransparency?(value: number): void;
  sync(): void;
  /** Move the active state to a tapped item before its page arrives. */
  select(item: HTMLElement): void;
  update(next: HTMLElement): void;
  setOverflow(enabled: boolean): void;
  setItemHidden(item: HTMLElement, hidden: boolean): void;
  destroy(): void;
}

interface ManagedItem {
  el: HTMLElement;
  section: HTMLElement;
  placeholder: Comment;
  sectionMaxZero: boolean;
  neverOverflow: boolean;
  alwaysOverflow: boolean;
  /** Spill order: 0 (low) leaves first, then 1 (medium), then 2 (high). */
  rank: number;
}

const isSidePosition = (): boolean => {
  const pos = document.documentElement.dataset.navbarPosition;
  return pos === 'left' || pos === 'right';
};

export function mountShelfNavbar(nav: HTMLElement, initialOptions: ShelfNavbarOptions = {}): ShelfNavbar {
  let overflowEnabled = initialOptions.overflow ?? true;

  const controller = new AbortController();
  const { signal } = controller;

  const hiddenItems = new WeakSet<HTMLElement>();
  let managed: ManagedItem[] = [];
  let overflowed: HTMLElement[] = [];
  let menuOpen = false;
  let dismissSheet: (() => void) | undefined;
  let firstLayout = true;

  // Sliding active indicator pill
  const indicator = document.createElement('span');
  indicator.className = 'shelf-nav__indicator';
  indicator.setAttribute('aria-hidden', 'true');
  indicator.hidden = true;

  // Overflow "More" trigger + floating menu
  const moreWrap = document.createElement('div');
  moreWrap.className = 'shelf-nav__more-wrap';
  moreWrap.hidden = true;

  const moreBtn = document.createElement('button');
  moreBtn.type = 'button';
  moreBtn.className = 'shelf-nav__more';
  moreBtn.setAttribute('aria-haspopup', 'menu');
  moreBtn.setAttribute('aria-expanded', 'false');
  moreBtn.setAttribute('aria-label', nav.dataset.navbarMoreLabel ?? 'More navigation links');
  moreBtn.dataset.navbarGenerated = '1';
  moreBtn.innerHTML = '<span data-navbar-icon data-icon="ellipsis"></span><span data-navbar-label>More</span>';
  moreWrap.append(moreBtn);

  const menu = document.createElement('div');
  menu.className = 'shelf-nav__menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', nav.dataset.navbarMoreLabel ?? 'More navigation');
  menu.hidden = true;

  nav.classList.add('shelf-nav--ready');
  nav.prepend(indicator);
  nav.append(moreWrap);
  document.body.append(menu);
  renderIcons(moreBtn);

  function collectItems(): void {
    // Restore any overflowed items back to their sections first
    restoreAll();
    const settings = nav.querySelector(':scope > [data-navbar-key="site-settings"]');
    if (settings) nav.insertBefore(moreWrap, settings);
    managed = [];
    for (const section of nav.querySelectorAll<HTMLElement>(':scope > [data-navbar-section]')) {
      const sectionMaxZero = section.dataset.navbarMaxVisible === '0';
      for (const el of section.querySelectorAll<HTMLElement>(':scope > a, :scope > button')) {
        if (el.hasAttribute('data-navbar-generated')) continue;
        const placeholder = document.createComment('nav-slot');
        const ov = el.dataset.navbarOverflow;
        managed.push({
          el,
          section,
          placeholder,
          sectionMaxZero,
          neverOverflow: pinned(el),
          alwaysOverflow: ov === 'always',
          rank: RANKS[el.dataset.navbarPriority ?? ''] ?? 2,
        });
      }
    }
  }

  const RANKS: Record<string, number> = { low: 0, medium: 1, high: 2 };
  // Sections marked data-navbar-pin-current="false" keep the same items visible on every page;
  // the current item may sit in More, which then takes its name.
  const pinned = (el: HTMLElement): boolean => el.dataset.navbarOverflow === 'never'
    || ((el.getAttribute('aria-current') === 'page' || el.dataset.navbarActive === 'true')
      && el.closest<HTMLElement>('[data-navbar-section]')?.dataset.navbarPinCurrent !== 'false');
  const moreLabel = moreBtn.querySelector<HTMLElement>('[data-navbar-label]')!;
  const moreIcon = moreBtn.querySelector<HTMLElement>('[data-navbar-icon]')!;
  function syncMore(): void {
    const current = menu.querySelector<HTMLElement>('[aria-current="page"], [aria-current="location"], [data-navbar-active="true"]');
    moreBtn.toggleAttribute('data-navbar-overflow-current', Boolean(current));
    const label = current?.querySelector('[data-navbar-label]')?.textContent?.trim();
    const icon = current?.querySelector<HTMLElement>('[data-navbar-icon]')?.dataset.icon ?? 'ellipsis';
    moreLabel.textContent = label || 'More';
    if (moreIcon.dataset.icon !== (label ? icon : 'ellipsis')) {
      moreIcon.dataset.icon = label ? icon : 'ellipsis';
      moreIcon.replaceChildren();
      renderIcons(moreBtn);
    }
  }

  const ACTIVE_STATE = ['aria-current', 'data-navbar-active', 'data-navbar-overflow'];
  const sectionShape = (section: Element): string =>
    section.getAttributeNames().filter(name => name !== 'hidden').sort().map(name => `${name}=${section.getAttribute(name)}`).join(' ');
  const itemShape = (el: HTMLElement): string => [
    el.tagName, el.getAttribute('href'), el.getAttribute('aria-label'), el.textContent?.trim(),
    el.dataset.catalogDestination, el.dataset.navbarPriority, el.dataset.navbarGenerated,
  ].join('|');

  function sameItems(next: HTMLElement): boolean {
    const nextSections = [...next.querySelectorAll<HTMLElement>(':scope > [data-navbar-section]')];
    const sections = [...nav.querySelectorAll<HTMLElement>(':scope > [data-navbar-section]')];
    if (nextSections.length !== sections.length
      || sections.some((section, i) => !nextSections[i] || sectionShape(section) !== sectionShape(nextSections[i]))) return false;
    const nextItems = nextSections.flatMap(section =>
      [...section.querySelectorAll<HTMLElement>(':scope > a, :scope > button')].filter(el => !el.hasAttribute('data-navbar-generated')));
    if (nextItems.length !== managed.length
      || managed.some((item, i) => itemShape(item.el) !== itemShape(nextItems[i]))) return false;
    managed.forEach((item, i) => {
      for (const name of ACTIVE_STATE) {
        const value = nextItems[i].getAttribute(name);
        if (value === null) item.el.removeAttribute(name);
        else item.el.setAttribute(name, value);
      }
      item.neverOverflow = pinned(item.el);
    });
    // A current item tucked into More has to come back out, which needs the full layout.
    if (managed.some(item => item.neverOverflow && item.el.parentElement === menu)) return false;
    syncMore();
    placeIndicator(true);
    return true;
  }

  function restoreAll(): void {
    for (const item of managed) {
      if (item.placeholder.parentNode) {
        item.placeholder.replaceWith(item.el);
      }
      item.el.removeAttribute('role');
      item.el.classList.remove('shelf-nav__menu-item');
    }
    overflowed = [];
    menu.replaceChildren();
  }

  function moveToMenu(item: ManagedItem): void {
    if (item.el.parentElement === menu) return;
    item.el.replaceWith(item.placeholder);
    item.el.setAttribute('role', 'menuitem');
    item.el.classList.add('shelf-nav__menu-item');
    menu.append(item.el);
    overflowed.push(item.el);
  }

  function refreshEmptySections(): void {
    for (const section of nav.querySelectorAll<HTMLElement>(':scope > [data-navbar-section]')) {
      const hasVisible = [...section.children].some(
        child => child instanceof HTMLElement && !child.hidden && !hiddenItems.has(child),
      );
      section.hidden = !hasVisible;
    }
  }

  function positionMenu(): void {
    const rect = moreBtn.getBoundingClientRect();
    const pos = document.documentElement.dataset.navbarPosition ?? (matchMedia('(min-width: 900px)').matches ? 'top' : 'bottom');
    menu.style.visibility = 'hidden';
    menu.hidden = false;
    const menuW = menu.offsetWidth || 220;
    const menuH = menu.offsetHeight || 200;
    const pad = 12;
    let left = rect.right - menuW;
    left = Math.max(pad, Math.min(left, innerWidth - menuW - pad));
    let top: number;
    if (pos === 'top') {
      top = Math.min(rect.bottom + 8, innerHeight - menuH - pad);
    } else {
      top = Math.max(pad, rect.top - menuH - 8);
    }
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    menu.style.visibility = '';
  }

  function closeMenu(restoreFocus = false): void {
    if (!menuOpen) return;
    if (dismissSheet) { dismissSheet(); return; }
    menuOpen = false;
    menu.hidden = true;
    moreBtn.setAttribute('aria-expanded', 'false');
    if (restoreFocus && moreBtn.isConnected) moreBtn.focus();
  }

  function openMenu(): void {
    if (!overflowed.length) return;
    menuOpen = true;
    moreBtn.setAttribute('aria-expanded', 'true');
    if (matchMedia('(max-width: 899px)').matches) {
      menu.hidden = false;
      dismissSheet = presentSheet(menu, nav.dataset.navbarMoreLabel ?? nav.getAttribute('aria-label') ?? 'More', signal, () => {
        dismissSheet = undefined;
        closeMenu();
      });
      return;
    }
    positionMenu();
    revealContent(menu);
    const active = menu.querySelector<HTMLElement>('[aria-current="page"]') ?? menu.querySelector<HTMLElement>('a, button');
    active?.focus({ preventScroll: true });
  }

  // The lens can change direction before a previous selection has settled.
  const lens = ['--lens-x', '--lens-y', 'width', 'height'].map(property =>
    createSpring(0, px => indicator.style.setProperty(property, px + 'px'), { response: .38, dampingRatio: .92 }));
  indicator.style.transform = 'translate3d(var(--lens-x),var(--lens-y),0)';
  signal.addEventListener('abort', () => lens.forEach(spring => spring.stop()), { once: true });

  function placeIndicator(animate: boolean): void {
    const active = nav.querySelector<HTMLElement>('[data-navbar-section] > [aria-current="page"], [data-navbar-section] > [data-navbar-active="true"]')
      ?? (moreBtn.hasAttribute('data-navbar-overflow-current') && !moreWrap.hidden ? moreBtn : null);
    if (!active || active.hidden || active.parentElement?.hidden || !active.offsetWidth) {
      indicator.hidden = true;
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const itemRect = active.getBoundingClientRect();
    if (!navRect.width || !itemRect.width) {
      indicator.hidden = true;
      return;
    }
    const x = itemRect.left - navRect.left;
    const y = itemRect.top - navRect.top;
    const values = [x - nav.clientLeft, y - nav.clientTop, itemRect.width, itemRect.height];
    lens.forEach((spring, i) => {
      if (animate && !indicator.hidden && spring.target === values[i]) return;
      if (animate && !indicator.hidden) spring.to(values[i]);
      else spring.set(values[i]);
    });
    indicator.hidden = false;
  }

  function layout(): void {
    closeMenu();
    restoreAll();

    // Respect explicitly hidden items
    for (const item of managed) {
      item.el.hidden = hiddenItems.has(item.el);
      item.neverOverflow = pinned(item.el);
    }

    const side = isSidePosition();
    const useOverflow = overflowEnabled && !side;

    // A lens in flight can extend past a narrower bar after a font or tab change.
    // Keep its old geometry out of the scrollWidth used to choose overflow items.
    indicator.style.display = 'none';
    if (useOverflow) {
      // Pass 1: items explicitly meant for More (max-visible=0 sections unless never-overflow, or always-overflow)
      const deferred: ManagedItem[] = [];
      for (const item of managed) {
        if (hiddenItems.has(item.el)) continue;
        if (item.alwaysOverflow || (item.sectionMaxZero && !item.neverOverflow)) {
          deferred.push(item);
        }
      }
      for (const item of deferred) moveToMenu(item);

      // Show more button temporarily if we already have items in menu
      moreWrap.hidden = overflowed.length === 0;
      refreshEmptySections();

      // Pass 2: check if bar exceeds available horizontal width and spill overflowable items cleanly
      const wrapper = nav.parentElement;
      const brand = wrapper?.querySelector<HTMLElement>(':scope > .catalog-nav-brand');
      const brandSpace = brand?.offsetWidth && wrapper
        ? (brand.offsetWidth + (parseFloat(getComputedStyle(wrapper).columnGap) || 16)) * 2
        : 0;
      const wrapperPadding = wrapper
        ? parseFloat(getComputedStyle(wrapper).paddingLeft) + parseFloat(getComputedStyle(wrapper).paddingRight)
        : 0;
      const maxBarWidth = Math.min(innerWidth, (wrapper?.clientWidth ?? innerWidth) - wrapperPadding - brandSpace);
      // CSS can cap the bar narrower than maxBarWidth, so the bar's own box counts as overflowing too.
      const tooWide = (): boolean => nav.scrollWidth > Math.min(Math.ceil(maxBarWidth), nav.clientWidth + 1);
      const spillable = (): ManagedItem[] => {
        const candidates = managed.filter(
          item => !hiddenItems.has(item.el) && item.el.parentElement !== menu && !item.neverOverflow,
        );
        // Prefer spilling low-priority items first, from right to left
        return candidates.reverse().sort((a, b) => a.rank - b.rank);
      };

      // Reserve space for More button once we spill anything
      const candidates = spillable();
      if (tooWide() && candidates.length) {
        moreWrap.hidden = false;
        const spilled: ManagedItem[] = [];
        for (const item of candidates) {
          if (!tooWide()) break;
          moveToMenu(item);
          spilled.push(item);
          refreshEmptySections();
        }
        // Keep spilled items in natural reading order before deferred site links
        if (spilled.length) {
          spilled.reverse();
          const firstDeferred = deferred[0]?.el ?? null;
          for (const item of spilled) menu.insertBefore(item.el, firstDeferred);
        }
      }

      // Check phone-cap on sections with data-phone-cap when narrow (< 640px)
      if (innerWidth < 640) {
        for (const section of nav.querySelectorAll<HTMLElement>(':scope > [data-navbar-section][data-phone-cap]')) {
          const cap = Number(section.dataset.phoneCap);
          if (!Number.isFinite(cap)) continue;
          const visible = managed.filter(
            i => i.section === section && !hiddenItems.has(i.el) && i.el.parentElement !== menu && !i.neverOverflow,
          );
          while (visible.length > cap) {
            const item = visible.pop()!;
            moveToMenu(item);
          }
        }
      }

      moreWrap.hidden = overflowed.length === 0;
      syncMore();
      refreshEmptySections();
    } else {
      moreWrap.hidden = true;
      refreshEmptySections();
    }

    indicator.style.removeProperty('display');
    placeIndicator(!firstLayout);
    firstLayout = false;
  }

  // Click handlers for More menu
  moreBtn.addEventListener('click', event => {
    event.stopPropagation();
    if (menuOpen) closeMenu(true);
    else openMenu();
  }, { signal });

  document.addEventListener('click', event => {
    if (!menuOpen) return;
    const target = event.target as Node | null;
    if (dismissSheet || (target && (menu.contains(target) || moreBtn.contains(target)))) return;
    closeMenu();
  }, { signal });

  menu.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a, button')) {
      closeMenu();
    }
  }, { signal });

  // Keyboard navigation in bar & More menu
  nav.addEventListener('keydown', event => {
    const side = isSidePosition();
    const prevKey = side ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = side ? 'ArrowDown' : 'ArrowRight';
    if (![prevKey, nextKey, 'Home', 'End', 'Escape'].includes(event.key)) return;
    if (event.key === 'Escape') { closeMenu(true); return; }

    const focusables = [
      ...nav.querySelectorAll<HTMLElement>(':scope > [data-navbar-section]:not([hidden]) > :is(a, button):not([hidden])'),
      ...(!moreWrap.hidden ? [moreBtn] : []),
    ];
    const index = focusables.indexOf(document.activeElement as HTMLElement);
    if (index < 0 || !focusables.length) return;
    event.preventDefault();
    if (event.key === 'Home') focusables[0].focus();
    else if (event.key === 'End') focusables[focusables.length - 1].focus();
    else {
      const delta = event.key === nextKey ? 1 : -1;
      focusables[(index + delta + focusables.length) % focusables.length].focus();
    }
  }, { signal });

  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return;
    const items = [...menu.querySelectorAll<HTMLElement>('a, button')];
    if (!items.length) return;
    event.preventDefault();
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === 'Home') items[0].focus();
    else if (event.key === 'End') items[items.length - 1].focus();
    else {
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      items[(index + delta + items.length) % items.length].focus();
    }
  }, { signal });

  // Mobile browser chrome can change only the height while scrolling.
  // Keep the tab layout and any open menu stable in that case.
  let measuredViewportWidth = innerWidth;
  let resizeFrame = 0;
  addEventListener('resize', () => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      if (measuredViewportWidth !== innerWidth) {
        measuredViewportWidth = innerWidth;
        layout();
      } else if (menuOpen && !dismissSheet) {
        positionMenu();
      }
    });
  }, { passive: true, signal });

  document.fonts.addEventListener('loadingdone', () => {
    if (!menuOpen) layout();
  }, { signal });

  // Keep indicator aligned if fonts or icons finish loading after initial mount
  // Follow size changes without cutting short a slide that is already under way.
  const navResizeObserver = new ResizeObserver(() => {
    placeIndicator(true);
  });
  navResizeObserver.observe(nav);

  collectItems();
  layout();

  return {
    sync() {
      layout();
    },
    select(item: HTMLElement) {
      if (!managed.some(entry => entry.el === item)) return;
      for (const { el: other } of managed) {
        other.removeAttribute('aria-current');
        other.removeAttribute('data-navbar-active');
      }
      item.setAttribute('aria-current', 'page');
      syncMore();
      placeIndicator(true);
    },
    update(next: HTMLElement) {
      // Moving between pages usually changes only which item is current. Copy that over and slide
      // the indicator instead of rebuilding and re-measuring the bar, which costs a full layout per item.
      if (sameItems(next)) return;
      closeMenu();
      restoreAll();
      // Swap section children cleanly while keeping indicator & moreWrap mounted
      for (const existing of [...nav.querySelectorAll(':scope > [data-navbar-section]')]) {
        existing.remove();
      }
      const sections = [...next.querySelectorAll<HTMLElement>(':scope > [data-navbar-section]')];
      for (const section of sections) {
        nav.insertBefore(section, moreWrap);
      }
      renderIcons(nav);
      collectItems();
      layout();
    },
    setOverflow(enabled: boolean) {
      overflowEnabled = enabled;
      layout();
    },
    setItemHidden(item: HTMLElement, hidden: boolean) {
      if (hiddenItems.has(item) === hidden && item.hidden === hidden) return;
      if (hidden) hiddenItems.add(item);
      else hiddenItems.delete(item);
      item.hidden = hidden;
      refreshEmptySections();
      placeIndicator(true);
    },
    destroy() {
      closeMenu();
      restoreAll();
      controller.abort();
      navResizeObserver.disconnect();
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      indicator.remove();
      moreWrap.remove();
      menu.remove();
      nav.classList.remove('shelf-nav--ready');
    },
  };
}
