import { containsProfanity } from './feedback-profanity.js';
import { initializeReviewControls } from './review-controls.js';
import { initializeReviewInvitation } from './review-invitation.js';
import { mountLiquidGlassNavbar, watchScrollDirection, type LiquidGlassNavbar } from '@soheab-com/liquid-glass-navbar';
import navbarCss from '@soheab-com/liquid-glass-navbar/navbar.css' with { type: 'text' };
import { languageColor, renderIcons } from "./catalog-icons.js";
import { createSpring, createVelocityTracker, reducedMotion, type Spring } from './motion.js';

const stylesheet = document.createElement('style');
stylesheet.dataset.liquidGlassNavbar = '';
stylesheet.textContent = navbarCss;
document.head.append(stylesheet);

const navbars = new Map<HTMLElement, LiquidGlassNavbar>();

/** Page swaps and theme changes cross-fade through the View Transitions API where the browser has it. */
const viewTransitions = (): boolean => 'startViewTransition' in document && !reducedMotion();
async function smoothly(update: () => void): Promise<void> {
  const clear = (): void => { delete document.documentElement.dataset.navDirection; };
  if (!viewTransitions()) { update(); clear(); return; }
  const transition = document.startViewTransition(update);
  void transition.finished.finally(clear);
  await transition.updateCallbackDone.catch(() => undefined);
}

/** Where a page sits in its tab bar, so switching tabs can slide the right way. */
function tabPosition(root: ParentNode): [bar: string, index: number] | undefined {
  const active = root.querySelector<HTMLElement>('[data-navbar-key] > [data-catalog-destination][aria-current="page"]');
  const section = active?.parentElement;
  const key = section?.dataset.navbarKey;
  if (!section || !key || !active) return undefined;
  const items = [...section.querySelectorAll<HTMLElement>(':scope > [data-catalog-destination]')];
  return [key, orderedItems(items, key, item => item.dataset.catalogDestination ?? '').indexOf(active)];
}

/** Switch thumbs ride a spring, so flicking one twice turns it round mid-way instead of restarting. */
const switchSprings = new WeakMap<HTMLInputElement, Spring>();
function springSwitches(root: ParentNode = document): void {
  for (const input of root.querySelectorAll<HTMLInputElement>('input.switch')) {
    let spring = switchSprings.get(input);
    if (!spring) {
      spring = createSpring(input.checked ? 1 : 0, (value) => input.style.setProperty('--thumb', value.toFixed(4)), {
        response: 0.32, dampingRatio: 0.85, precision: 0.001,
      });
      switchSprings.set(input, spring);
      spring.set(input.checked ? 1 : 0);
      input.addEventListener('change', () => spring?.to(input.checked ? 1 : 0));
    } else {
      spring.set(input.checked ? 1 : 0);
    }
  }
}

/** The segmented control's highlight slides between options on a spring. */
function springSegmented(root: ParentNode = document): void {
  for (const group of root.querySelectorAll<HTMLElement>('.segmented')) {
    if (group.dataset.sprung) continue;
    group.dataset.sprung = '1';
    const thumb = document.createElement('span');
    thumb.className = 'segmented__thumb';
    thumb.setAttribute('aria-hidden', 'true');
    group.prepend(thumb);
    const x = createSpring(0, (value) => thumb.style.setProperty('--x', `${value}px`), { response: 0.36, dampingRatio: 0.9 });
    const width = createSpring(0, (value) => thumb.style.setProperty('--w', `${value}px`), { response: 0.36, dampingRatio: 1 });
    let placed = false;
    const place = (): void => {
      const checked = group.querySelector<HTMLInputElement>('input:checked')?.closest('label');
      if (!checked) { thumb.hidden = true; return; }
      thumb.hidden = false;
      const left = checked.offsetLeft, size = checked.offsetWidth;
      if (placed) { x.to(left); width.to(size); } else { x.set(left); width.set(size); placed = true; }
    };
    group.addEventListener('change', place);
    new ResizeObserver(() => { placed = false; place(); }).observe(group);
    place();
  }
}
const colorScheme = matchMedia('(prefers-color-scheme: dark)');
const floatingNav = document.querySelector<HTMLElement>('.catalog-floating-navigation');

type Mode = 'device' | 'light' | 'dark';
const modes: Mode[] = ['device', 'light', 'dark'];

function stored<T extends string>(key: string, choices: T[], fallback: T): T {
  try {
    const value = localStorage.getItem(key) as T | null;
    return value && choices.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}
const currentMode = (): Mode => stored('discord-libraries-mode', modes, 'device');

// Options that Settings no longer offers: drop what older versions saved so nothing sticks.
try {
  for (const key of ['discord-libraries-palette', 'catalog-font', 'catalog-corners', 'catalog-keep-position']) localStorage.removeItem(key);
} catch { /* Nothing saved to clear. */ }

/** Mirrors the inline script in the page head, which applies the same choice before first paint. */
function applyTheme(): void {
  const mode = currentMode();
  const root = document.documentElement;
  if (mode === 'device') delete root.dataset.theme;
  else root.dataset.theme = mode;
  delete root.dataset.palette;
  delete root.dataset.corners;
  root.dataset.catalogFont = 'system';
  applyAccent();
  navbars.forEach(themeNavbar);
}

function themeNavbar(navbar: LiquidGlassNavbar): void {
  // Every bar uses the one glass recipe from the stylesheet (--glass-* tokens), whatever the theme.
  navbar.setBackground(undefined);
  navbar.setColors({ selected: 'var(--c-glass-accent)', unselected: 'var(--c-text)' });
}

/** Styles Settings offers besides the default look; each has a light and a dark set in base.css. */
const STYLES = ['matte','discord','nord','solarized','rose-pine','midnight','burgundy'];

/** The accent swatches Settings offers ('' is the default). Anything else saved earlier is ignored. */
const ACCENTS = ['#5865f2', '#3ba55d', '#eb459e', '#ed4245', '#00a8fc', '#9b84ff'];
function currentAccent(): string {
  try {
    const value = (localStorage.getItem('discord-libraries-accent') ?? '').toLowerCase();
    return ACCENTS.includes(value) ? value : '';
  } catch {
    return '';
  }
}

/** Black or white, whichever reads better on the accent (WCAG relative luminance). */
function textOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map(i => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (luminance + 0.05) / 0.05 > 1.05 / (luminance + 0.05) ? '#060607' : '#ffffff';
}

function setAccent(accent: string): void {
  const root = document.documentElement.style;
  if (accent) {
    root.setProperty('--accent', accent);
    root.setProperty('--on-accent', textOn(accent));
  } else {
    root.removeProperty('--accent');
    root.removeProperty('--on-accent');
  }
}

function applyAccent(): void {
  setAccent(currentAccent());
  navbars.forEach(navbar => navbar.refreshColors());
}

type NavbarEdge = 'top' | 'bottom' | 'left' | 'right';
const desktopQuery = matchMedia('(min-width: 900px)');
const defaultNavbarPosition = (): NavbarEdge => (desktopQuery.matches ? 'top' : 'bottom');
const currentNavbarPosition = (): NavbarEdge =>
  stored('catalog-navbar-position', ['top', 'bottom', 'left', 'right'], defaultNavbarPosition());

function applyNavbarPosition(position: NavbarEdge): void {
  if (position === 'bottom') delete document.documentElement.dataset.navbarPosition;
  else document.documentElement.dataset.navbarPosition = position;
}

function syncThemeControl(): void {
  const accent = currentAccent();
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-accent"]')) radio.checked = radio.value.toLowerCase() === accent;
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-mode"]')) radio.checked = radio.value === currentMode();
  const style = document.documentElement.dataset.style ?? 'default';
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-style"]')) radio.checked = radio.value === style;
  const gradient = document.querySelector<HTMLInputElement>('input[name="catalog-style-gradient"]');
  if (gradient) gradient.checked = document.documentElement.hasAttribute('data-style-gradient');
  const navbarSticky = document.querySelector<HTMLInputElement>('input[name="catalog-navbar-sticky"]');
  if (navbarSticky) navbarSticky.checked = document.documentElement.dataset.navbarSticky !== 'off';
  const position = currentNavbarPosition();
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-navbar-position"]')) {
    radio.checked = radio.value === position;
  }
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function renderRelativeTimes(root: ParentNode = document): void {
  // Day headings: "Today" and "Yesterday" read better than a date for the last two days.
  const today = new Date();
  const key = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const yesterday = new Date(today.getTime() - 86_400_000);
  for (const time of root.querySelectorAll<HTMLTimeElement>('time[data-relative-day]')) {
    if (time.dateTime === key(today)) time.textContent = 'Today';
    else if (time.dateTime === key(yesterday)) time.textContent = 'Yesterday';
  }
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31_536_000], ['month', 2_592_000], ['week', 604_800], ['day', 86_400], ['hour', 3_600], ['minute', 60],
  ];
  for (const time of root.querySelectorAll<HTMLTimeElement>('time[data-relative-time]')) {
    const date = new Date(time.dateTime);
    if (Number.isNaN(date.getTime())) continue;
    const seconds = (date.getTime() - Date.now()) / 1000;
    const [unit, size] = steps.find(([, size]) => Math.abs(seconds) >= size) ?? ['second', 1];
    time.textContent = relative.format(Math.round(seconds / size), unit);
    time.title = date.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  }
}

function saveChoice(key: string, value: string, fallback: string): void {
  try {
    if (value === fallback) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch { /* The choice still applies to this page. */ }
}

colorScheme.addEventListener('change', applyTheme);
// Changing a filter, tab or sort keeps your place in the list.
const keepsPosition = (): boolean => true;

// Only compact bottom bars on scroll; top and side bars stay steady so nothing shifts or uncompacts mid-scroll.
const navbarScrollCompact = (): false | { threshold: number } =>
  currentNavbarPosition() === 'bottom' ? { threshold: 40 } : false;

let lastScrollCompactEnabled: boolean | null = null;
function syncNavbarScrollCompact(): void {
  const next = navbarScrollCompact();
  const enabled = Boolean(next);
  if (lastScrollCompactEnabled === enabled) return;
  lastScrollCompactEnabled = enabled;
  for (const [element, navbar] of navbars) {
    if (!element.hasAttribute('data-settings-nav')) navbar.setScrollCompact(next);
  }
}

const sideNavbar = (): boolean => ['left', 'right'].includes(document.documentElement.dataset.navbarPosition ?? '');
const barsCollapsed = (): boolean => stored('catalog-bars', ['open', 'collapsed'], 'open') === 'collapsed';
function syncStripToCollapse(collapsed: boolean): void {
  const strip = floatingNav?.querySelector<HTMLElement>('[data-filter-strip]');
  if (strip) strip.hidden = collapsed;
}

// The catalog control returns to the top, then toggles the extra navigation row.
let topShown = false;
function updateScrollJump(force = false): void {
  const showTop = sideNavbar() || scrollY >= innerHeight * 0.5;
  for (const element of navbars.keys()) {
    const jump = element.querySelector<HTMLAnchorElement>('[data-scroll-jump]');
    if (!jump) continue;
    const collapsed = barsCollapsed();
    const icon = jump.querySelector<HTMLElement>('[data-navbar-icon]');
    if (icon) icon.dataset.icon = showTop ? 'arrow-up' : collapsed ? 'chevrons-down' : 'chevrons-up';
    renderIcons(jump);
    const text = showTop ? 'Back to the top' : collapsed ? 'Show navigation' : 'Hide navigation';
    jump.setAttribute('aria-label', text);
    const hint = sideNavbar()
      ? 'Swipe up or down to jump to the page edge.'
      : 'Swipe up or down to jump. Swipe sideways to show or hide the extra row.';
    jump.title = `${text}. ${hint}`;
    jump.setAttribute('aria-description', hint);
    const label = jump.querySelector<HTMLElement>('[data-scroll-jump-label]');
    if (label) label.textContent = showTop ? 'Top' : collapsed ? 'Show' : 'Hide';
  }
}
function toggleCatalogLinks(): void {
  const collapsed = !barsCollapsed();
  saveChoice('catalog-bars', collapsed ? 'collapsed' : 'open', 'open');
  for (const [element, navbar] of navbars) {
    if (!element.querySelector('[data-scroll-jump]')) continue;
    navbar.setCollapsed(collapsed);
  }
  syncStripToCollapse(collapsed);
  updateScrollJump(true);
}
function listenForVerticalSwipe(
  element: Document | HTMLElement,
  swipe: (direction: -1 | 1) => void,
  { signal, selector }: { signal?: AbortSignal; selector?: string } = {},
): void {
  const phoneLayout = matchMedia('(max-width: 899px)');
  let start: { id: number; x: number; y: number } | undefined;
  element.addEventListener('pointerdown', (event) => {
    if (!(event instanceof PointerEvent)) return;
    if (!phoneLayout.matches || event.pointerType !== 'touch' || !event.isPrimary) return;
    if (selector && (!(event.target instanceof Element) || !event.target.closest(selector))) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }, { signal });
  element.addEventListener('pointerup', (event) => {
    if (!(event instanceof PointerEvent)) return;
    if (!start || start.id !== event.pointerId) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    start = undefined;
    if (Math.abs(y) >= 44 && Math.abs(y) > Math.abs(x) * 1.5) swipe(y < 0 ? -1 : 1);
  }, { signal });
  element.addEventListener('pointercancel', (event) => {
    if (!(event instanceof PointerEvent)) return;
    if (start?.id === event.pointerId) start = undefined;
  }, { signal });
}

function scrollToPageEdge(down: boolean): void {
  scrollTo({ top: down ? document.documentElement.scrollHeight : 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
}

let lastItemSwipe = -Infinity;
document.addEventListener('click', event => {
  if (!(event.target instanceof Element) || !event.target.closest('[data-scroll-jump]')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (event.detail !== 0 && performance.now() - lastItemSwipe < 500) return;
  if (sideNavbar() || scrollY >= innerHeight * 0.5) scrollToPageEdge(false);
  else toggleCatalogLinks();
}, { capture: true });

function updateTopButton(force = false): void {
  updateScrollJump(force);
  const show = scrollY > innerHeight * 0.9;
  if (show === topShown && !force) return;
  topShown = show;
  for (const [element, navbar] of navbars) {
    const button = element.querySelector<HTMLAnchorElement>('[data-scroll-top]');
    if (button) navbar.setItemHidden(button, !show);
  }
}
let topButtonFrame = 0;
addEventListener('scroll', () => {
  if (topButtonFrame) return;
  topButtonFrame = requestAnimationFrame(() => {
    topButtonFrame = 0;
    updateTopButton();
  });
}, { passive: true });
document.addEventListener('click', event => {
  if (!(event.target instanceof Element) || !event.target.closest('[data-scroll-top]')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
}, { capture: true });
// The search hint follows the "Only this tab" toggle.
document.addEventListener('change', event => {
  const toggle = event.target;
  if (!(toggle instanceof HTMLInputElement) || toggle.name !== 'within') return;
  const input = document.querySelector<HTMLInputElement>('#catalog-search-input');
  if (input) input.placeholder = toggle.checked ? input.dataset.tabPlaceholder ?? input.placeholder : 'Search everything…';
});
document.addEventListener('change', event => {
  const target = event.target;
  if (target instanceof HTMLInputElement && target.name === 'catalog-accent') {
    saveChoice('discord-libraries-accent', target.value, '');
    applyAccent();
    syncThemeControl();
    return;
  }
  if (target instanceof HTMLInputElement && target.name === 'catalog-style-gradient') {
    saveChoice('catalog-style-gradient', target.checked ? 'on' : 'off', 'off');
    document.documentElement.toggleAttribute('data-style-gradient', target.checked);
    return;
  }
  if (target instanceof HTMLInputElement && target.name === 'catalog-navbar-sticky') {
    saveChoice('catalog-navbar-sticky', target.checked ? 'on' : 'off', 'on');
    if (target.checked) delete document.documentElement.dataset.navbarSticky;
    else document.documentElement.dataset.navbarSticky = 'off';
    syncNavbarScrollCompact();
    return;
  }
  if (!(target instanceof HTMLInputElement) || target.type !== 'radio') return;
  if (target.name === 'catalog-navbar-position') {
    const pos = target.value as NavbarEdge;
    saveChoice('catalog-navbar-position', pos, '');
    applyNavbarPosition(pos);
    syncNavbarScrollCompact();
    for (const [element, navbar] of navbars) {
      applyPhoneCaps(element);
      navbar.setOverflow(sideNavbar() ? false : {});
      navbar.sync();
    }
    updateScrollJump(true);
    return;
  }
  if (target.name === 'catalog-style') {
    saveChoice('catalog-style', target.value, 'default');
    void smoothly(() => {
      if (STYLES.includes(target.value)) document.documentElement.dataset.style = target.value;
      else delete document.documentElement.dataset.style;
      applyAccent();
    });
    return;
  }
  if (target.name !== 'catalog-mode') return;
  saveChoice('discord-libraries-mode', target.value, 'device');
  void smoothly(applyTheme);
});
// Safari restores form fields from its page cache; keep the theme picker in step with the page.
addEventListener('pageshow', () => syncThemeControl());
// Page-specific navbar items: Back returns through history when it can, Search and Filters act in place.
document.addEventListener('click', event => {
  if (!(event.target instanceof Element) || event.button !== 0) return;
  const back = event.target.closest('[data-navbar-back]');
  if (back) {
    if (history.state?.catalogVisit) {
      event.preventDefault();
      event.stopImmediatePropagation();
      history.back();
    }
    return;
  }
  const action = event.target.closest<HTMLElement>('[data-navbar-action]')?.dataset.navbarAction;
  if (!action) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (action === 'search') {
    const input = document.querySelector<HTMLInputElement>('#catalog-search-input');
    input?.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
    input?.focus({ preventScroll: true });
  } else if (action === 'filters') {
    const opener = document.querySelector<HTMLButtonElement>('#open-catalog-filters');
    if (opener && !opener.hidden) opener.click();
    else document.querySelector('#catalog-filters')?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }
}, { capture: true });

/**
 * Phones cap how many items each main-row section shows (`data-phone-cap`); the rest go to More. Caps are per
 * section, so collapsing the upper rows never changes what the main row shows. Wider screens fit by width alone.
 */
const phone = matchMedia('(max-width: 899px)');
const navbarSources = new WeakMap<HTMLElement, HTMLElement>();

function orderedItems<T extends HTMLElement>(items: T[], key: string, identify: (item: T) => string): T[] {
  let order: unknown;
  try { order = JSON.parse(localStorage.getItem(`catalog-navbar-order-${key}`) ?? 'null'); }
  catch { return items; }
  if (!Array.isArray(order)) return items;
  const positions = new Map(order.map((item, index) => [item, index]));
  return items.sort((a, b) => (positions.get(identify(a)) ?? order.length) - (positions.get(identify(b)) ?? order.length));
}

function navbarPlacement(key: string, item: string): string {
  return stored(`catalog-navbar-placement-${key}-${item}`, ['auto', 'bar', 'more', 'hidden'], 'auto');
}

function applyNavbarOrder(root: ParentNode): void {
  for (const section of root.querySelectorAll<HTMLElement>('[data-navbar-section][data-navbar-key]')) {
    const items = [...section.querySelectorAll<HTMLElement>(':scope > [data-catalog-destination]')];
    const ordered = orderedItems([...items], section.dataset.navbarKey ?? '', item => item.dataset.catalogDestination ?? '');
    if (ordered.some((item, index) => item !== items[index])) section.append(...ordered);
    for (const item of ordered) {
      if (section.dataset.navbarKey !== 'catalog-presets'
        && !(section.dataset.navbarKey === 'catalog-links' && item.dataset.navbarOverflow === 'never')
        && navbarPlacement(section.dataset.navbarKey ?? '', item.dataset.catalogDestination ?? '') === 'hidden') item.remove();
    }
    if (!['preferences', 'library-bar'].includes(section.dataset.navbarKey ?? '')) continue;
    const more = section.cloneNode(false) as HTMLElement;
    more.dataset.navbarKey += '-more';
    more.removeAttribute('data-phone-cap');
    more.dataset.navbarMaxVisible = '0';
    for (const item of ordered) {
      const placement = navbarPlacement(section.dataset.navbarKey ?? '', item.dataset.catalogDestination ?? '');
      if (placement === 'bar') item.dataset.navbarOverflow = 'never';
      if (placement === 'more') {
        item.dataset.navbarOverflow = 'auto';
        more.append(item);
      }
    }
    if (more.childElementCount) section.after(more);
  }
}

function configureNavbarOrder(signal: AbortSignal): void {
  const editor = document.querySelector<HTMLElement>('[data-detail-content="settings-navbar"]');
  const edit = editor?.querySelector<HTMLButtonElement>('[data-navbar-edit]');
  const save = editor?.querySelector<HTMLButtonElement>('[data-navbar-save]');
  const exit = editor?.querySelector<HTMLButtonElement>('[data-navbar-exit]');
  if (!editor || !edit || !save || !exit) return;
  let editing = false;
  const setEditing = (active: boolean): void => {
    editing = active;
    editor.toggleAttribute('data-navbar-editing', active);
    edit.hidden = active;
    save.hidden = exit.hidden = !active;
    for (const label of editor.querySelectorAll<HTMLElement>('[data-navbar-drag-label]')) label.draggable = active;
    (active ? save : edit).focus();
  };
  edit.addEventListener('click', () => setEditing(true), { signal });
  save.addEventListener('click', () => {
    editor.dispatchEvent(new Event('navbar-save-draft'));
    setEditing(false);
  }, { signal });
  exit.addEventListener('click', () => {
    editor.dispatchEvent(new Event('navbar-discard-draft'));
    setEditing(false);
  }, { signal });

  for (const section of document.querySelectorAll<HTMLElement>('[data-navbar-order-settings]')) {
    const key = section.dataset.navbarOrderSettings ?? '';
    const list = section.querySelector<HTMLOListElement>('ol');
    const status = section.querySelector<HTMLElement>('[data-navbar-order-status]');
    if (!list || !status) continue;
    const defaults = [...list.querySelectorAll<HTMLElement>('[data-navbar-order-item]')];
    const identify = (item: HTMLElement): string => item.dataset.navbarOrderItem ?? '';
    let order = orderedItems([...defaults], key, identify);
    const render = (): void => {
      list.append(...order);
      order.forEach((item, index) => {
        item.querySelector<HTMLButtonElement>('[data-navbar-move="-1"]')!.disabled = index === 0;
        item.querySelector<HTMLButtonElement>('[data-navbar-move="1"]')!.disabled = index === order.length - 1;
      });
    };
    const refresh = (): void => {
      for (const [element, navbar] of navbars) {
        const source = navbarSources.get(element);
        if (!source || !source.querySelector(`[data-navbar-key="${CSS.escape(key)}"]`)) continue;
        const replacement = source.cloneNode(true) as HTMLElement;
        applyNavbarOrder(replacement);
        applyPhoneCaps(replacement);
        navbar.update(replacement, { key: navbarKey });
      }
    };
    editor.addEventListener('navbar-save-draft', () => {
      saveChoice(`catalog-navbar-order-${key}`, JSON.stringify(order.map(identify)), JSON.stringify(defaults.map(identify)));
      for (const item of defaults) {
        const select = item.querySelector<HTMLSelectElement>('[data-navbar-placement]');
        if (select) saveChoice(`catalog-navbar-placement-${key}-${identify(item)}`, select.value, 'auto');
      }
      refresh();
    }, { signal });
    editor.addEventListener('navbar-discard-draft', () => {
      order = orderedItems([...defaults], key, identify);
      for (const item of defaults) {
        const select = item.querySelector<HTMLSelectElement>('[data-navbar-placement]');
        if (select) select.value = navbarPlacement(key, identify(item));
      }
      render();
    }, { signal });
    let dragged: HTMLElement | undefined;
    let dropTarget: HTMLElement | undefined;
    const markDrop = (destination: Element | null, y: number): void => {
      dropTarget?.removeAttribute('data-navbar-drop-target');
      const target = destination?.closest<HTMLElement>('[data-navbar-order-item], [data-navbar-drop]');
      dropTarget = target && section.contains(target) ? target : undefined;
      if (!dropTarget) return;
      const box = dropTarget.getBoundingClientRect();
      dropTarget.dataset.navbarDropTarget = dropTarget.hasAttribute('data-navbar-drop')
        ? 'zone' : y < box.top + box.height / 2 ? 'before' : 'after';
    };
    const clearDrag = (): void => {
      section.querySelector('[data-navbar-dragging]')?.removeAttribute('data-navbar-dragging');
      markDrop(null, 0);
      dragged = undefined;
    };
    signal.addEventListener('abort', clearDrag, { once: true });
    section.addEventListener('dragstart', event => {
      if (!editing || !(event.target instanceof HTMLElement)) return;
      dragged = event.target.closest<HTMLElement>('[data-navbar-order-item]') ?? undefined;
      if (dragged) {
        event.dataTransfer?.setData('text/plain', identify(dragged));
        dragged.dataset.navbarDragging = 'mouse';
      }
    }, { signal });
    section.addEventListener('dragend', clearDrag, { signal });
    section.addEventListener('dragover', event => {
      if (dragged && event.target instanceof Element && event.target.closest('[data-navbar-order-item], [data-navbar-drop]')) {
        event.preventDefault();
        markDrop(event.target, event.clientY);
      }
    }, { signal });
    const dropItem = (item: HTMLElement, destination: Element, y: number): boolean => {
      const zone = destination.closest<HTMLElement>('[data-navbar-drop]');
      const target = destination.closest<HTMLElement>('[data-navbar-order-item]');
      if (zone && section.contains(zone)) {
        const select = item.querySelector<HTMLSelectElement>('[data-navbar-placement]');
        if (!select) return false;
        select.value = zone.dataset.navbarDrop ?? 'auto';
        select.dispatchEvent(new Event('change'));
        return true;
      }
      if (!target || target === item || !order.includes(target)) return false;
      order.splice(order.indexOf(item), 1);
      const box = target.getBoundingClientRect();
      order.splice(order.indexOf(target) + Number(y > box.top + box.height / 2), 0, item);
      render();
      return true;
    };
    section.addEventListener('drop', event => {
      if (!dragged || !(event.target instanceof Element)) return;
      if (dropItem(dragged, event.target, event.clientY)) event.preventDefault();
      clearDrag();
    }, { signal });
    for (const item of defaults) {
      const select = item.querySelector<HTMLSelectElement>('[data-navbar-placement]');
      if (select) select.value = navbarPlacement(key, identify(item));
      let start: { id: number; x: number; y: number } | undefined;
      item.addEventListener('pointerdown', event => {
        if (!editing || event.pointerType !== 'touch' || !event.isPrimary || !(event.target instanceof Element)
            || !event.target.closest('[draggable="true"]')) return;
        start = { id: event.pointerId, x: event.clientX, y: event.clientY };
        item.setPointerCapture(event.pointerId);
      }, { signal });
      const label = item.querySelector<HTMLElement>('[data-navbar-drag-label]');
      const finishTouch = (): void => {
        start = undefined;
        label?.style.removeProperty('translate');
        clearDrag();
      };
      item.addEventListener('pointermove', event => {
        if (!start || start.id !== event.pointerId) return;
        const x = event.clientX - start.x;
        const y = event.clientY - start.y;
        if (!item.hasAttribute('data-navbar-dragging') && Math.hypot(x, y) < 8) return;
        item.dataset.navbarDragging = 'touch';
        if (label) label.style.translate = `${x}px ${y}px`;
        markDrop(document.elementFromPoint(event.clientX, event.clientY), event.clientY);
      }, { signal });
      item.addEventListener('pointerup', event => {
        if (!start || start.id !== event.pointerId) return;
        const x = event.clientX - start.x;
        const y = event.clientY - start.y;
        finishTouch();
        if (Math.abs(y) >= 30 && Math.abs(y) > Math.abs(x)) {
          const destination = document.elementFromPoint(event.clientX, event.clientY);
          if (destination) dropItem(item, destination, event.clientY);
          return;
        }
        if (!select?.querySelector('option[value="more"]') || Math.abs(x) < 40 || Math.abs(x) < 1.5 * Math.abs(y)) return;
        select.value = x < 0 ? 'more' : 'bar';
        select.dispatchEvent(new Event('change'));
        status.textContent = x < 0 ? 'Moved to More.' : 'Moved to the bar.';
      }, { signal });
      item.addEventListener('pointercancel', finishTouch, { signal });
    }
    render();
    section.addEventListener('click', event => {
      if (!editing || !(event.target instanceof Element)) return;
      const move = event.target.closest<HTMLButtonElement>('[data-navbar-move]');
      const item = move?.closest<HTMLElement>('[data-navbar-order-item]');
      if (move && item) {
        const from = order.indexOf(item);
        const to = from + Number(move.dataset.navbarMove);
        if (from < 0 || to < 0 || to >= order.length) return;
        [order[from], order[to]] = [order[to], order[from]];
        status.textContent = `${item.querySelector('span')?.textContent} moved to position ${to + 1}.`;
      } else if (event.target.closest('[data-navbar-order-reset]')) {
        order = [...defaults];
        for (const entry of defaults) {
          const select = entry.querySelector<HTMLSelectElement>('[data-navbar-placement]');
          if (select) select.value = 'auto';
        }
        status.textContent = 'Default order restored.';
      } else return;
      render();
      if (item) (move?.disabled ? item.querySelector<HTMLButtonElement>('button:not(:disabled)') : move)?.focus();
    }, { signal });
  }
}

function applyPhoneCaps(root: ParentNode): void {
  const side = sideNavbar();
  for (const section of root.querySelectorAll<HTMLElement>('[data-phone-cap]')) {
    if (phone.matches && !side) section.dataset.navbarMaxVisible = section.dataset.phoneCap;
    else delete section.dataset.navbarMaxVisible;
  }
}
phone.addEventListener('change', () => {
  const pos = currentNavbarPosition();
  applyNavbarPosition(pos);
  syncThemeControl();
  for (const [element, navbar] of navbars) {
    applyPhoneCaps(element);
    navbar.sync();
  }
});

const navbarMotion = document.documentElement.dataset.motion !== 'off';
const NAVBAR_LOOK = {
  magnify: false,
  animations: { reflow: navbarMotion, popovers: navbarMotion, tap: navbarMotion, badges: navbarMotion },
  lens: { pressScale: navbarMotion ? 1.04 : 1, dragScale: navbarMotion ? 1.08 : 1 },
  contrast: { halo: false, glow: false },
  // Plain backdrop blur everywhere: no copied or SVG-displaced refraction.
  refractionSources: false,
} as const;

function mountNavbars(root: ParentNode): void {
  for (const [element, navbar] of navbars) {
    if (!element.isConnected) {
      navbar.destroy();
      navbars.delete(element);
    }
  }
  for (const element of root.querySelectorAll<HTMLElement>('[data-catalog-navbar]')) {
    if (navbars.has(element)) continue;
    navbarSources.set(element, element.cloneNode(true) as HTMLElement);
    applyNavbarOrder(element);
    let navbar: LiquidGlassNavbar;
    if (element.hasAttribute('data-settings-nav')) {
      navbar = mountLiquidGlassNavbar(element, { layout: 'row', ...NAVBAR_LOOK });
    } else if (element.hasAttribute('data-filter-strip')) {
      navbar = mountLiquidGlassNavbar(element, {
        layout: 'row', ...NAVBAR_LOOK, scrollCompact: navbarScrollCompact(),
        overflow: { maxVisible: { 0: 4, 900: 9 }, moreLabel: false },
      });
      element.hidden = barsCollapsed();
    } else {
      const rows = element.hasAttribute('data-navbar-rows');
      const library = element.hasAttribute('data-library-nav');
      // Phones show a fixed number of main-row items; the upper row's items are added on top while it's open,
      // so collapsing it doesn't free up slots that would make the main row wrap.
      const collapsed = rows && barsCollapsed();
      applyPhoneCaps(element);
      navbar = mountLiquidGlassNavbar(element, {
        layout: rows ? 'rows' : 'row', ...(rows ? { maxRows: 2 } : {}), ...NAVBAR_LOOK,
        scrollCompact: navbarScrollCompact(),
        overflow: sideNavbar() ? false : {},
        itemSwipe: { indicator: true },
        onItemSwipe: (item, direction) => {
          if (item.hasAttribute('data-scroll-jump')) {
            lastItemSwipe = performance.now();
            if (direction === 'up' || direction === 'down') scrollToPageEdge(direction === 'down');
            else if (sideNavbar()) scrollToPageEdge(false);
            else toggleCatalogLinks();
          }
        },
        onAction: (item) => {
          if (item.hasAttribute('data-scroll-jump')) (sideNavbar() || scrollY >= innerHeight * 0.5) ? scrollToPageEdge(false) : toggleCatalogLinks();
        },
        // Only bars marked collapsible get Hide; the owner bar sits above the main bar without it.
        ...(rows && element.hasAttribute('data-navbar-collapsible') ? {
          collapsible: { rows: [1], initial: collapsed ? 'collapsed' : 'open', toggle: false, anchor: '[data-scroll-jump]' },
          onCollapse: (value: boolean) => {
            saveChoice('catalog-bars', value ? 'collapsed' : 'open', 'open');
            syncStripToCollapse(value);
          },
        } : {}),
      });
    }
    navbars.set(element, navbar);
    themeNavbar(navbar);
  }
  updateTopButton(true);
}

if (floatingNav) {
  let stableNavHeight = 0;
  new ResizeObserver(() => {
    const h = floatingNav.offsetHeight;
    if (h <= 0) return;
    const isCompacting = Boolean(floatingNav.querySelector('.lg-navbar--compact, .lg-navbar--compacting'));
    if (!isCompacting || stableNavHeight === 0) {
      stableNavHeight = h;
      document.documentElement.style.setProperty('--catalog-navigation-space', `${h + 20}px`);
    }
  }).observe(floatingNav);
}

let swipeTipShown = false;
function scheduleSwipeTip(signal: AbortSignal): void {
  const button = document.querySelector<HTMLElement>('[data-scroll-jump]');
  if (!button || swipeTipShown || !matchMedia('(any-pointer: coarse)').matches) return;
  let tip: HTMLElement | undefined;
  let expiry: number | undefined;
  const dismiss = (): void => {
    window.clearTimeout(timer);
    window.clearTimeout(expiry);
    tip?.remove();
  };
  const timer = window.setTimeout(() => {
    const rect = button.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight || document.hidden) return;
    swipeTipShown = true;
    const tips = ['Swipe up to jump to the top.', 'Swipe down to jump to the bottom.'];
    if (!sideNavbar()) tips.push('Swipe sideways to show or hide the extra row.');
    tip = document.createElement('p');
    tip.className = 'catalog-swipe-tip';
    tip.setAttribute('role', 'tooltip');
    tip.textContent = tips[Math.floor(Math.random() * tips.length)];
    document.body.append(tip);
    const width = tip.offsetWidth;
    const height = tip.offsetHeight;
    tip.style.left = `${Math.max(12, Math.min(rect.right - width, innerWidth - width - 12))}px`;
    tip.style.top = `${rect.top > height + 12 ? rect.top - height - 8 : rect.bottom + 8}px`;
    expiry = window.setTimeout(dismiss, 3200);
  }, 2000 + Math.random() * 2500);
  button.addEventListener('pointerdown', dismiss, { once: true, signal });
  signal.addEventListener('abort', dismiss, { once: true });
}

let disposePage: (() => void) | undefined;
let unlockFiltersForNavigation: (() => void) | undefined;
// Dark mode dims bright repository banners. Each banner is measured once through the catalog's own copy
// (GitHub's social preview host doesn't allow reading pixels across origins) and the result is remembered.
const BANNER_TONES_KEY = 'catalog-banner-tones';
let bannerTones: Record<string, 'light' | 'dark'> | null = null;
const bannerQueue: HTMLElement[] = [];
const pendingBannerTones = new Set<string>();
let bannerObserver: IntersectionObserver | undefined;
let bannerWorkers = 0;

function readBannerTones(): Record<string, 'light' | 'dark'> {
  if (bannerTones) return bannerTones;
  try { bannerTones = JSON.parse(localStorage.getItem(BANNER_TONES_KEY) || '{}') || {}; } catch { bannerTones = {}; }
  return bannerTones!;
}

function saveBannerTone(source: string, tone: 'light' | 'dark'): void {
  const tones = readBannerTones();
  tones[source] = tone;
  const keys = Object.keys(tones);
  for (const key of keys.slice(0, Math.max(0, keys.length - 600))) delete tones[key];
  try { localStorage.setItem(BANNER_TONES_KEY, JSON.stringify(tones)); } catch { /* The tone still applies to this page. */ }
}

async function bannerTone(id: string): Promise<'light' | 'dark' | null> {
  const response = await fetch(`${catalogBase}/banner/${encodeURIComponent(id)}`, { credentials: 'same-origin' });
  if (!response.ok) return null;
  const url = URL.createObjectURL(await response.blob());
  try {
    const image = new Image();
    image.decoding = 'async';
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 40;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0, 40, 40);
    const pixels = context.getImageData(0, 0, 40, 40).data;
    let light = 0;
    let cover = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      const alpha = pixels[index + 3] / 255;
      light += alpha * (0.2126 * pixels[index] + 0.7152 * pixels[index + 1] + 0.0722 * pixels[index + 2]) / 255;
      cover += alpha;
    }
    // Mostly transparent artwork sits on the page's dark tint, so only its opaque parts count.
    if (cover < pixels.length / 4 * 0.15) return 'dark';
    return light / cover > 0.5 ? 'light' : 'dark';
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function bannerWorker(): Promise<void> {
  bannerWorkers += 1;
  try {
    for (let frame = bannerQueue.shift(); frame; frame = bannerQueue.shift()) {
      const id = frame.dataset.bannerId;
      const source = frame.dataset.bannerSrc;
      if (!source) continue;
      const tone = id && frame.isConnected ? await bannerTone(id).catch(() => null) : null;
      pendingBannerTones.delete(source);
      if (!tone) continue;
      saveBannerTone(source, tone);
      for (const match of document.querySelectorAll<HTMLElement>('.banner-frame[data-banner-src]')) {
        if (match.dataset.bannerSrc === source) match.dataset.tone = tone;
      }
    }
  } finally {
    bannerWorkers -= 1;
  }
}

function queueBannerTone(frame: HTMLElement): void {
  const source = frame.dataset.bannerSrc;
  if (!source || pendingBannerTones.has(source) || readBannerTones()[source]) return;
  pendingBannerTones.add(source);
  bannerQueue.push(frame);
  while (bannerWorkers < 3 && bannerQueue.length) void bannerWorker();
}

function measureBanners(root: HTMLElement): void {
  const dark = root.dataset.theme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
  const tones = readBannerTones();
  bannerObserver?.disconnect();
  if (dark && root.dataset.cardBannerTheme !== 'off' && 'IntersectionObserver' in window) {
    bannerObserver ??= new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || !entry.target.isConnected) continue;
        bannerObserver?.unobserve(entry.target);
        queueBannerTone(entry.target as HTMLElement);
      }
    }, { rootMargin: '100px 0px' });
  }
  for (const frame of document.querySelectorAll<HTMLElement>('.banner-frame[data-banner-src]')) {
    const source = frame.dataset.bannerSrc!;
    if (tones[source]) { frame.dataset.tone = tones[source]; continue; }
    if (!dark || root.dataset.cardBannerTheme === 'off') continue;
    if (bannerObserver) bannerObserver.observe(frame);
    else queueBannerTone(frame);
  }
}

function showFeatureSheetContent(dialog: HTMLDialogElement, link: HTMLAnchorElement): HTMLElement | null {
  const body = dialog.querySelector<HTMLElement>('[data-feature-sheet-body]');
  const title = dialog.querySelector<HTMLElement>('#feature-sheet-title');
  const template = document.getElementById(`feature-sheet-content-${link.dataset.featureSheetOpen}`);
  if (!body || !title || !(template instanceof HTMLTemplateElement)) return null;

  dialog.dataset.featureSheetCurrent = link.dataset.featureSheetOpen;
  title.textContent = link.querySelector('.feature-adoption-chart__name')?.textContent ?? link.textContent?.trim() ?? '';
  history.replaceState(history.state, '', link.href);
  body.replaceChildren(template.content.cloneNode(true));
  renderIcons(body);
  return body;
}

function openFeatureSheet(link: HTMLAnchorElement): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-feature-sheet]');
  if (!dialog || dialog.open) return;
  const body = showFeatureSheetContent(dialog, link);
  if (!body) return;

  dialog.showModal();
  body.scrollTop = 0;
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    body.replaceChildren();
    if (dialog.isConnected && dialog.dataset.featureSheetListUrl) {
      history.replaceState(history.state, '', dialog.dataset.featureSheetListUrl);
    }
  }, { once: true });
}

function initializeFeatureSheet(signal: AbortSignal): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-feature-sheet]');
  const grabber = dialog?.querySelector<HTMLElement>('[data-feature-sheet-grabber]');
  if (!dialog || !grabber) return;

  const initialHeight = .56;
  const minHeight = .29;
  const maxHeight = .95;
  const root = document.documentElement;
  const clampHeight = (height: number) => Math.min(maxHeight, Math.max(minHeight, height));
  const paint = (height: number) => {
    dialog.style.setProperty('--feature-sheet-height', `${height * 100}dvh`);
    dialog.toggleAttribute('data-feature-sheet-full', height >= maxHeight);
    const percent = Math.round(height * 100);
    grabber.setAttribute('aria-valuenow', String(percent));
    grabber.setAttribute('aria-valuetext', `${percent}% of the screen`);
    const lift = Math.max(0, (height - initialHeight) / (maxHeight - initialHeight));
    root.style.setProperty('--feature-sheet-lift', lift.toFixed(4));
  };
  const heightSpring = createSpring(initialHeight, paint, { precision: .001 });
  const velocity = createVelocityTracker();
  let startY = 0;
  let startHeight = initialHeight;
  let viewportHeight = 1;
  let dragged = false;
  let closeAnimation: Animation | undefined;

  const dismiss = () => {
    if (closeAnimation) return;
    if (reducedMotion()) {
      dialog.close();
      return;
    }
    heightSpring.stop();
    dialog.dataset.closing = '';
    root.style.setProperty('--feature-sheet-lift', '0');
    closeAnimation = dialog.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }],
      { duration: 240, easing: 'cubic-bezier(.4, 0, .8, .25)', fill: 'both' },
    );
    closeAnimation.onfinish = () => dialog.close();
  };

  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  }, { signal });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog && !(event.target instanceof Element && event.target.closest('[data-dialog-close]'))) return;
    event.stopPropagation();
    dismiss();
  }, { signal });


  grabber.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || closeAnimation) return;
    heightSpring.stop();
    startHeight = heightSpring.value;
    viewportHeight = innerHeight;
    startY = event.clientY;
    dragged = false;
    velocity.reset();
    velocity.add(startY);
    grabber.setPointerCapture(event.pointerId);
  }, { signal });
  grabber.addEventListener('pointermove', event => {
    if (!grabber.hasPointerCapture(event.pointerId)) return;
    const distance = event.clientY - startY;
    if (Math.abs(distance) > 4) dragged = true;
    velocity.add(event.clientY);
    if (dragged) heightSpring.set(clampHeight(startHeight - distance / viewportHeight));
  }, { signal });
  grabber.addEventListener('pointerup', event => {
    if (!grabber.hasPointerCapture(event.pointerId)) return;
    const distance = event.clientY - startY;
    velocity.add(event.clientY);
    if (distance > 35 && velocity.velocity() > 750) dismiss();
  }, { signal });
  grabber.addEventListener('keydown', event => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const step = event.key === 'ArrowUp' ? .06 : -.06;
    heightSpring.to(clampHeight(heightSpring.target + step));
  }, { signal });
  const featureLinks = [...document.querySelectorAll<HTMLAnchorElement>('.feature-card__title[data-feature-sheet-open]')];
  const body = dialog.querySelector<HTMLElement>('[data-feature-sheet-body]');
  const card = dialog.querySelector<HTMLElement>('[data-feature-sheet-page]');
  const header = card?.querySelector('header');
  const peek = dialog.querySelector<HTMLElement>('[data-feature-sheet-peek]');
  if (!body || !card || !header || !peek) return;
  let settling: Animation[] = [];
  const canSwipe = () => !closeAnimation && !settling.length && dialog.hasAttribute('data-feature-sheet-full');
  const adjacent = (direction: number) => {
    const index = featureLinks.findIndex(link => link.dataset.featureSheetOpen === dialog.dataset.featureSheetCurrent);
    return index < 0 ? undefined : featureLinks[index + direction];
  };
  const switchFeature = (direction: number): boolean => {
    if (!canSwipe()) return false;
    const next = adjacent(direction);
    if (!next || !showFeatureSheetContent(dialog, next)) return false;
    body.scrollTop = 0;
    if (!reducedMotion()) {
      body.firstElementChild?.animate(
        [{ opacity: .35, transform: `translateX(${direction * 36}px)` }, { opacity: 1, transform: 'translateX(0)' }],
        { duration: 200, easing: 'ease-out' },
      );
    }
    return true;
  };

  let swipe: { id: number; x: number; y: number; horizontal: boolean } | undefined;
  let neighbor: HTMLAnchorElement | undefined;
  let displacement = 0;
  let peekOffset = 0;
  const resetSwipe = () => {
    for (const animation of settling) animation.cancel();
    settling = [];
    swipe = undefined;
    neighbor = undefined;
    displacement = 0;
    card.style.removeProperty('transform');
    peek.style.removeProperty('transform');
    peek.hidden = true;
    peek.replaceChildren();
  };
  const moveX = (element: HTMLElement, x: number) => {
    element.style.transform = `translateX(${x}px)`;
  };
  const finishSwipe = (commit: boolean) => {
    swipe = undefined;
    if (!displacement) {
      resetSwipe();
      return;
    }
    const next = commit ? neighbor : undefined;
    const finish = () => {
      if (next && dialog.open && !closeAnimation) {
        showFeatureSheetContent(dialog, next);
        body.scrollTop = 0;
      }
      resetSwipe();
    };
    if (reducedMotion()) {
      finish();
      return;
    }
    const end = next ? Math.sign(displacement) * card.clientWidth : 0;
    const animate = (element: HTMLElement, from: number, to: number) => element.animate(
      [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
      { duration: 210, easing: 'cubic-bezier(.2, .75, .3, 1)', fill: 'both' },
    );
    settling = [
      animate(card, displacement, end),
      animate(peek, displacement + peekOffset, end + peekOffset),
    ];
    settling[0].onfinish = finish;
  };

  const swipeExclusion = 'pre, table, video, [data-media-view], button, summary, [data-feature-sheet-grabber]';
  dialog.addEventListener('touchstart', event => {
    swipe = undefined;
    if (!canSwipe() || event.touches.length !== 1 || !(event.target instanceof Element) || event.target.closest(swipeExclusion)) return;
    const touch = event.touches[0];
    swipe = { id: touch.identifier, x: touch.clientX, y: touch.clientY, horizontal: false };
  }, { signal, passive: true });
  dialog.addEventListener('touchmove', event => {
    if (!swipe || !canSwipe()) return;
    const touch = [...event.touches].find(item => item.identifier === swipe?.id);
    if (!touch || event.touches.length !== 1) {
      resetSwipe();
      return;
    }
    const dx = touch.clientX - swipe.x;
    const dy = touch.clientY - swipe.y;
    if (!swipe.horizontal) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dx) <= Math.abs(dy) * 1.5) {
        swipe = undefined;
        return;
      }
      swipe.horizontal = true;
    }
    if (event.cancelable) event.preventDefault();
    const direction = dx < 0 ? 1 : -1;
    const next = adjacent(direction);
    if (next !== neighbor) {
      neighbor = next;
      peek.hidden = true;
      if (next) {
        const template = document.getElementById(`feature-sheet-content-${next.dataset.featureSheetOpen}`);
        if (template instanceof HTMLTemplateElement) {
          const nextHeader = header.cloneNode(true) as HTMLElement;
          const heading = nextHeader.querySelector('h2');
          if (heading) {
            heading.removeAttribute('id');
            heading.removeAttribute('aria-live');
            heading.textContent = next.textContent;
          }
          nextHeader.querySelector('[autofocus]')?.removeAttribute('autofocus');
          const nextBody = document.createElement('div');
          nextBody.className = 'feature-sheet__body';
          nextBody.append(template.content.cloneNode(true));
          peek.replaceChildren(nextHeader, nextBody);
          renderIcons(peek);
          peek.hidden = false;
        }
      }
    }
    const width = card.clientWidth;
    displacement = next ? Math.sign(dx) * Math.min(Math.abs(dx), width) : dx * .18;
    peekOffset = direction * width;
    moveX(card, displacement);
    moveX(peek, displacement + peekOffset);
  }, { signal, passive: false });
  dialog.addEventListener('touchend', event => {
    if (!swipe || ![...event.changedTouches].some(touch => touch.identifier === swipe?.id)) return;
    if (swipe.horizontal && event.cancelable) event.preventDefault();
    finishSwipe(Boolean(neighbor) && Math.abs(displacement) >= 55);
  }, { signal });
  dialog.addEventListener('touchcancel', () => {
    if (swipe) finishSwipe(false);
  }, { signal, passive: true });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.target instanceof Element && event.target.closest('video, pre, table')) return;
    if (switchFeature(event.key === 'ArrowRight' ? 1 : -1)) event.preventDefault();
  }, { signal });

  dialog.addEventListener('close', () => {
    resetSwipe();
    closeAnimation?.cancel();
    closeAnimation = undefined;
    delete dialog.dataset.closing;
    heightSpring.set(initialHeight);
    root.style.removeProperty('--feature-sheet-lift');
  }, { signal });
  signal.addEventListener('abort', () => {
    resetSwipe();
    closeAnimation?.cancel();
    heightSpring.stop();
    root.style.removeProperty('--feature-sheet-lift');
  }, { once: true });

  const initial = document.querySelector<HTMLAnchorElement>('[data-feature-sheet-initial]');
  if (initial) openFeatureSheet(initial);
}

function loadSupportCard(root: ParentNode): void {
  const placeholder = root.querySelector<HTMLElement>('[data-support-server-card]');
  const url = placeholder?.dataset.supportServerCard;
  if (!placeholder || !url) return;
  delete placeholder.dataset.supportServerCard;

  void fetch(url).then(async response => {
    if (response.status === 204) {
      placeholder.remove();
    } else if (response.ok) {
      const html = await response.text();
      if (!placeholder.isConnected) return;
      const template = document.createElement('template');
      template.innerHTML = html;
      renderIcons(template.content);
      placeholder.replaceWith(template.content);
    }
  }).catch(() => undefined);
}

function initializePage(): void {
  disposePage?.();
  const listeners = new AbortController();
  disposePage = () => listeners.abort();
  const healthSignalOff = (name: string): boolean =>
    document.cookie.split(';').some(cookie => cookie.trim() === `catalog-health-${name}=off`);
  for (const toggle of document.querySelectorAll<HTMLInputElement>('[data-health-signal]')) {
    const name = toggle.dataset.healthSignal ?? '';
    toggle.checked = !healthSignalOff(name);
    toggle.addEventListener('change', () => {
      document.cookie = `catalog-health-${name}=off; Max-Age=${toggle.checked ? 0 : 31536000}; Path=/; SameSite=Lax; Secure`;
    }, { signal: listeners.signal });
  }

  const viewUrl = document.querySelector<HTMLElement>('[data-health-view-url]')?.dataset.healthViewUrl;
  if (viewUrl && !healthSignalOff('views')) {
    const key = `catalog-health-view:${viewUrl}`;
    const day = new Date().toISOString().slice(0, 10);
    try {
      if (sessionStorage.getItem(key) !== day) {
        sessionStorage.setItem(key, day);
        void fetch(viewUrl, { method: 'POST', keepalive: true }).then(response => {
          if (!response.ok) sessionStorage.removeItem(key);
        }).catch(() => sessionStorage.removeItem(key));
      }
    } catch { /* View counting requires access to session storage. */ }
  }

  const rating = document.querySelector<HTMLElement>('[data-feedback-rating]');
  const slider = rating?.querySelector<HTMLInputElement>('input[type="range"]');
  const ratingValue = rating?.querySelector<HTMLElement>('[data-feedback-rating-value]');
  if (rating && slider && ratingValue) {
    const stars = rating.querySelectorAll<HTMLElement>('[data-preview-star]');
    const updateRating = (): void => {
      const value = slider.valueAsNumber;
      stars.forEach((star, index) => {
        star.dataset.fill = value >= index + 1 ? 'full' : value >= index + .5 ? 'half' : 'empty';
      });
      ratingValue.textContent = `${value} / 5`;
      slider.setAttribute('aria-valuetext', `${value} out of 5 stars`);
    };
    updateRating();
    slider.addEventListener('input', updateRating, { signal: listeners.signal });
    const setRatingFromPointer = (event: PointerEvent): void => {
      const area = slider.getBoundingClientRect();
      const fraction = (event.clientX - area.left) / area.width;
      const halfSteps = Math.min(10, Math.max(1, Math.ceil(fraction * 10)));
      slider.valueAsNumber = halfSteps / 2;
      updateRating();
    };
    slider.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      slider.focus({ preventScroll: true });
      slider.setPointerCapture(event.pointerId);
      setRatingFromPointer(event);
    }, { signal: listeners.signal });
    slider.addEventListener('pointermove', (event) => {
      if (slider.hasPointerCapture(event.pointerId)) setRatingFromPointer(event);
    }, { signal: listeners.signal });
  }
  const confirmation = document.querySelector<HTMLDialogElement>('[data-feedback-confirmation]');
  const confirmationTitle = confirmation?.querySelector<HTMLElement>('[data-confirmation-title]');
  const confirmationCopy = confirmation?.querySelector<HTMLElement>('[data-confirmation-copy]');
  const confirmationIdentity = confirmation?.querySelector<HTMLElement>('[data-confirmation-identity]');
  const confirmationAccept = confirmation?.querySelector<HTMLButtonElement>('[data-confirmation-accept]');
  if (confirmation && confirmationTitle && confirmationCopy && confirmationIdentity && confirmationAccept) {
    let pending: HTMLFormElement | undefined;
    confirmation.addEventListener('close', () => {
      const form = pending;
      pending = undefined;
      const consent = form?.querySelector<HTMLInputElement>('input[name="confirm"]');
      if (form && consent && confirmation.returnValue === 'yes') {
        consent.value = 'yes';
        form.requestSubmit();
        consent.value = '';
      }
    }, { signal: listeners.signal });

    for (const form of document.querySelectorAll<HTMLFormElement>('[data-feedback-action]')) {
      const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      const consent = form.querySelector<HTMLInputElement>('input[name="confirm"]');
      if (!button || !consent) continue;
      const body = form.querySelector<HTMLTextAreaElement>('textarea');
      const edit = form.dataset.feedbackAction === 'edit';
      const editRating = form.querySelector<HTMLInputElement>('input[name="rating"]');
      const originalRating = editRating?.value;
      const originalText = body?.defaultValue;
      const validation = form.querySelector<HTMLElement>('[data-feedback-validation]');
      const updateButton = (): void => {
        const text = body?.value.trim() ?? '';
        const blocked = Boolean(body && text && containsProfanity(text));
        button.disabled = Boolean(body && (!text || text.length > 2000 || blocked ||
          (edit && text === originalText && editRating?.value === originalRating)));
        if (validation) validation.textContent = blocked ? 'Please remove profanity before posting.' : '';
      };
      updateButton();
      body?.addEventListener('input', updateButton, { signal: listeners.signal });
      editRating?.addEventListener('input', updateButton, { signal: listeners.signal });
      form.addEventListener('submit', (event) => {
        if (button.disabled) {
          event.preventDefault();
          return;
        }
        if (consent.value === 'yes') {
          button.disabled = true;
          form.setAttribute('aria-busy', 'true');
          return;
        }
        event.preventDefault();
        const samples = form.dataset.feedbackAction === 'clear-samples';
        const remove = samples || form.dataset.feedbackAction === 'delete';
        confirmationTitle.textContent = samples ? 'Remove sample reviews?' : remove ? 'Delete your review?' : edit ? 'Save your edit?' : 'Publish your review?';
        confirmationCopy.textContent = samples ? 'This removes the generated reviews and their votes from this library.'
          : remove ? 'Your review will be removed from Shelf.'
          : edit ? 'You can edit this review once. You can still delete it after saving.'
          : 'Your avatar, display name, username and Discord ID will be visible to people who can view Shelf.';
        confirmationIdentity.hidden = remove || edit;
        confirmationAccept.textContent = samples ? 'Remove samples' : remove ? 'Delete review' : edit ? 'Save edit' : 'Publish review';
        confirmationAccept.classList.toggle('feedback-confirmation__danger', remove);
        pending = form;
        confirmation.returnValue = 'cancel';
        confirmation.showModal();
      }, { signal: listeners.signal });
    }
  }
  initializeReviewControls(listeners.signal);
  initializeReviewInvitation(listeners.signal);
  const reviewSetting = document.querySelector<HTMLInputElement>('[data-review-setting]');
  if (reviewSetting) {
    const root = document.documentElement;
    reviewSetting.checked = root.dataset.catalogReviews !== 'off';
    reviewSetting.addEventListener('change', () => {
      const value = reviewSetting.checked ? 'on' : 'off';
      saveChoice('catalog-reviews', value, 'on');
      root.dataset.catalogReviews = value;
    }, { signal: listeners.signal });
  }
  const reviewFilters = document.querySelector<HTMLElement>('[data-review-filters]');
  if (reviewFilters) {
    const buttons = reviewFilters.querySelectorAll<HTMLButtonElement>('[data-review-filter]');
    const lists = document.querySelectorAll<HTMLElement>('[data-review-list]');
    const all = document.querySelector<HTMLAnchorElement>('[data-all-reviews]');
    reviewFilters.hidden = false;
    for (const button of buttons) {
      button.addEventListener('click', () => {
        for (const choice of buttons) choice.setAttribute('aria-pressed', String(choice === button));
        for (const list of lists) list.hidden = list.dataset.reviewList !== button.dataset.reviewFilter;
        if (all) {
          const url = new URL(all.href);
          if (button.dataset.reviewFilter === 'popular') url.searchParams.set('review_sort', 'popular');
          else url.searchParams.delete('review_sort');
          all.href = url.href;
        }
      }, { signal: listeners.signal });
    }
  }
  const surpriseNotice = document.querySelector<HTMLElement>('[data-surprise-notice], [data-feedback-notice]');
  if (surpriseNotice) {
    const url = new URL(location.href);
    url.searchParams.delete(surpriseNotice.hasAttribute('data-feedback-notice') ? 'feedback_result' : 'surprise');
    history.replaceState(history.state, '', url);
    const dismiss = surpriseNotice.querySelector<HTMLButtonElement>('[data-dismiss-surprise], [data-dismiss-notice]');
    let closing = false;
    const closeNotice = (): void => {
      if (closing) return;
      closing = true;
      if (reducedMotion()) {
        surpriseNotice.remove();
        return;
      }
      const animation = surpriseNotice.animate([
        { transform: 'translate(-50%, 0)', opacity: 1 },
        { transform: 'translate(-50%, 1.4rem)', opacity: 0 },
      ], { duration: 200, easing: 'ease-in', fill: 'forwards' });
      void animation.finished.then(() => surpriseNotice.remove(), () => surpriseNotice.remove());
    };
    if (dismiss) {
      dismiss.hidden = false;
      dismiss.addEventListener('click', closeNotice, { signal: listeners.signal });
    }
    const timeout = window.setTimeout(() => {
      if (!surpriseNotice.matches(':focus-within')) closeNotice();
    }, 9000);
    listeners.signal.addEventListener('abort', () => window.clearTimeout(timeout), { once: true });
  }
  renderIcons();
  loadSupportCard(document);
  initializeFeatureSheet(listeners.signal);
  mountNavbars(document);
  scheduleSwipeTip(listeners.signal);
  configureNavbarOrder(listeners.signal);
  syncThemeControl();
  renderRelativeTimes();
  springSwitches();
  springSegmented();
  const panel = document.getElementById('catalog-filters');
  const opener = document.getElementById('open-catalog-filters');
  const close = document.getElementById('close-catalog-filters');
  const header = document.querySelector<HTMLElement>('[data-catalog-controls]');

  if (panel && opener instanceof HTMLButtonElement && close instanceof HTMLButtonElement && header) {
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    document.documentElement.dataset.filterDialog = '';
    // The desktop panel follows the header. On phones, CSS anchors it above the bottom bar.
    const place = (): void => panel.style.setProperty('--filters-top', `${Math.round(header.getBoundingClientRect().bottom)}px`);
    const triggers = [opener, ...document.querySelectorAll<HTMLElement>('[data-open-filters]')];
    const setExpanded = (): void => {
      for (const trigger of triggers) trigger.setAttribute('aria-expanded', String(!panel.hidden));
    };
    const background: HTMLElement[] = [];
    let returnFocus: HTMLElement = opener;
    const root = document.documentElement;
    let pageScroll = 0;
    const openFilters = (trigger: HTMLElement): void => {
      returnFocus = trigger;
      for (let node: HTMLElement = panel; node.parentElement && node !== document.body; node = node.parentElement) {
        for (const sibling of node.parentElement.children) {
          if (!(sibling instanceof HTMLElement) || sibling === node || sibling.inert || sibling.matches('.filter-backdrop, script')) continue;
          sibling.inert = true;
          background.push(sibling);
        }
      }
      pageScroll = window.scrollY;
      root.style.setProperty('--catalog-filters-scroll-top', `-${pageScroll}px`);
      root.setAttribute('data-catalog-filters-open', '');
      place();
      panel.hidden = false;
      setExpanded();
      // Focus the heading so iOS leaves the native select picker closed.
      const heading = panel.querySelector<HTMLElement>('#catalog-filter-title');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    };
    const closeFilters = (restoreFocus = true): void => {
      if (panel.hidden) return;
      panel.hidden = true;
      root.removeAttribute('data-catalog-filters-open');
      root.style.removeProperty('--catalog-filters-scroll-top');
      window.scrollTo({ top: pageScroll, behavior: 'instant' });
      setExpanded();
      for (const element of background.splice(0)) element.inert = false;
      if (restoreFocus) returnFocus.focus({ preventScroll: true });
    };
    unlockFiltersForNavigation = () => closeFilters(false);
    listeners.signal.addEventListener('abort', () => {
      closeFilters(false);
      unlockFiltersForNavigation = undefined;
    }, { once: true });
    const toggle = (trigger: HTMLElement): void => (panel.hidden ? openFilters(trigger) : closeFilters());
    panel.hidden = true;
    setExpanded();
    let lastOpenerSwipe = -Infinity;
    listenForVerticalSwipe(opener, (direction) => {
      if (direction !== -1 || !panel.hidden) return;
      lastOpenerSwipe = performance.now();
      openFilters(opener);
    }, { signal: listeners.signal });
    const swipeHandle = panel.querySelector<HTMLElement>('[data-filter-swipe-handle]');
    if (swipeHandle) listenForVerticalSwipe(swipeHandle, (direction) => {
      if (direction === 1) closeFilters();
    }, { signal: listeners.signal });
    opener.addEventListener('click', (event) => {
      // Touch swipes can produce a trailing click. Keyboard clicks still toggle the panel.
      if (event.detail === 0 || performance.now() - lastOpenerSwipe > 400) toggle(opener);
    }, { signal: listeners.signal });
    for (const trigger of triggers.slice(1)) {
      trigger.addEventListener('click', () => toggle(trigger), { signal: listeners.signal });
    }
    close.addEventListener('click', () => closeFilters(), { signal: listeners.signal });
    document.addEventListener('keydown', (event) => {
      if (panel.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeFilters();
      } else if (event.key === 'Tab') {
        const focusable = [...panel.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')]
          .filter(field => field.getClientRects().length && (!(field instanceof HTMLInputElement) || field.type !== 'radio' || field.checked));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const focused = document.activeElement;
        if (first && last && ((event.shiftKey && (focused === first || !(focused instanceof HTMLElement && focusable.includes(focused)))) || (!event.shiftKey && focused === last))) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    }, { signal: listeners.signal });
    document.addEventListener('pointerdown', (event) => {
      if (panel.hidden || !(event.target instanceof Element)) return;
      if (!event.target.closest('#catalog-filters, #open-catalog-filters, [data-open-filters]')) closeFilters();
    }, { signal: listeners.signal });
    // The header compacts and expands while scrolling; keep the dropdown attached to it.
    const follow = (): void => { if (!panel.hidden) requestAnimationFrame(place); };
    addEventListener('scroll', follow, { passive: true, signal: listeners.signal });
    addEventListener('resize', follow, { signal: listeners.signal });
    new ResizeObserver(follow).observe(header);
  }

  // The catalog's control header compacts while scrolling down and expands on the way back up.
  const controls = document.querySelector<HTMLElement>('[data-catalog-controls]');
  if (controls) {
    // The header keeps its expanded height in the page while compact (however many chip rows it has),
    // so compacting never shifts the content; a shift would read as scrolling and flip the state back.
    const reserve = (): void => {
      if (controls.hasAttribute('data-compact')) return;
      controls.style.minHeight = '';
      controls.style.minHeight = `${Math.ceil(controls.getBoundingClientRect().height)}px`;
    };
    reserve();
    // The collapsed header hides the chips; the Filters button carries their count instead.
    const count = controls.querySelector<HTMLElement>('[data-filter-count]');
    const active = controls.querySelectorAll('.catalog-controls__chips > .glass--chip:not([data-open-filters])').length;
    if (count) {
      count.textContent = String(active);
      count.hidden = active === 0;
      document.getElementById('open-catalog-filters')?.setAttribute('aria-label', active ? `Filters, ${active} active` : 'Filters');
    }
    const chipsRow = controls.querySelector<HTMLElement>('.catalog-controls__chips');
    const sizes = new ResizeObserver(reserve);
    if (chipsRow) sizes.observe(chipsRow);
    listeners.signal.addEventListener('abort', () => sizes.disconnect());
    // Collapsing and expanding glide: measure each piece, switch the state, then animate from the old box
    // to the new one (no overshoot, so neighbours never collide mid-way). Reduce Motion just switches.
    const pieces = (): HTMLElement[] => [...controls.querySelectorAll<HTMLElement>('.catalog-controls__row, .catalog-search, #open-catalog-filters, .catalog-controls__chips')];
    const morph = (change: () => void, reveal: boolean): void => {
      const before = reducedMotion() ? undefined : new Map(pieces().map((piece) => [piece, piece.getBoundingClientRect()]));
      change();
      if (!before) return;
      const timing = { duration: 380, easing: 'cubic-bezier(.22, 1, .36, 1)' };
      for (const [piece, from] of before) {
        const to = piece.getBoundingClientRect();
        if (piece.classList.contains('catalog-controls__chips')) {
          // The chip row changes line, so it eases into its new place rather than sliding across the buttons.
          if (to.width) piece.animate([{ opacity: 0, transform: `translateY(${reveal ? -6 : 6}px)` }, { opacity: 1, transform: 'none' }], timing);
          continue;
        }
        // Search and Filters only change width; the layout carries everything beside them along.
        if (from.width && to.width && Math.abs(from.width - to.width) > 1) {
          piece.animate([
            // Grow and shrink are held at 0 so the flex layout can't jump straight to the end size.
            { width: `${from.width}px`, flexBasis: `${from.width}px`, flexGrow: 0, flexShrink: 0, minWidth: 0 },
            { width: `${to.width}px`, flexBasis: `${to.width}px`, flexGrow: 0, flexShrink: 0, minWidth: 0 },
          ], timing);
        }
      }
      if (reveal) {
        // What reappears inside the search field and Filters button fades in rather than popping.
        for (const element of controls.querySelectorAll<HTMLElement>('.catalog-search input, .catalog-search .glass--primary, .glass__label')) {
          element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 90, easing: 'ease-out', fill: 'backwards' });
        }
      }
    };
    const setCompact = (compact: boolean): void => {
      if (compact === controls.hasAttribute('data-compact')) return;
      morph(() => {
        controls.toggleAttribute('data-compact', compact);
        if (!compact) controls.removeAttribute('data-search-open');
      }, !compact);
    };
    // A collapsed header opens just its search field, in place: the round button grows into the field.
    const setSearchOpen = (open: boolean): void => {
      if (open === controls.hasAttribute('data-search-open')) return;
      morph(() => controls.toggleAttribute('data-search-open', open), open);
    };
    const field = controls.querySelector<HTMLElement>('.catalog-search');
    const input = field?.querySelector<HTMLInputElement>('input[type="search"]');
    // Only compact once the header is stuck at the top with the list scrolling under it, and never while
    // someone is typing: the keyboard opening on iOS scrolls the page, which would otherwise fold the
    // search field away from under their finger.
    let wantCompact = false;
    const stuck = (): boolean => {
      const style = getComputedStyle(controls);
      if (style.position !== 'sticky') return false;
      const top = parseFloat(style.top) || 0;
      return controls.getBoundingClientRect().top <= top + 1;
    };
    // The filter sheet pins the page at the top while it's open; that isn't the reader scrolling back up.
    const apply = (): void => {
      if (input && (document.activeElement === input || input.getAttribute('aria-expanded') === 'true')) return;
      if (document.documentElement.hasAttribute('data-catalog-filters-open')) return;
      const compact = wantCompact && stuck();
      if (compact) reserve();
      setCompact(compact);
    };
    const stopWatching = watchScrollDirection({ threshold: 24 }, (compact) => {
      wantCompact = compact;
      apply();
    });
    let pending = 0;
    addEventListener('scroll', () => {
      if (pending) return;
      pending = requestAnimationFrame(() => { pending = 0; if (controls.hasAttribute('data-compact') !== (wantCompact && stuck())) apply(); });
    }, { passive: true, signal: listeners.signal });
    listeners.signal.addEventListener('abort', stopWatching);
    field?.addEventListener('click', () => {
      if (!controls.hasAttribute('data-compact') || controls.hasAttribute('data-search-open')) return;
      setSearchOpen(true);
      input?.focus({ preventScroll: true });
    }, { signal: listeners.signal });
    input?.addEventListener('blur', () => {
      if (!input.value) setSearchOpen(false);
      requestAnimationFrame(apply);
    }, { signal: listeners.signal });
  }

  interface CatalogSuggestion {
    name: string;
    repo: string;
    lang: string;
    href: string;
    avatar: string;
    fork: boolean;
    addon: boolean;
  }

  const searchInput = document.querySelector<HTMLInputElement>('#catalog-search-input');
  const suggestions = document.getElementById('catalog-suggestions');
  if (searchInput && suggestions) {
    const searchUrl = new URL(location.href);
    searchUrl.searchParams.set('autocomplete', '1');
    let cached: { query: string; matches: CatalogSuggestion[] } | undefined;
    let pending: AbortController | undefined;
    let timer: number | undefined;
    let links: HTMLAnchorElement[] = [];
    let active = -1;
    searchInput.setAttribute('role', 'combobox');
    searchInput.setAttribute('aria-autocomplete', 'list');
    searchInput.setAttribute('aria-controls', suggestions.id);
    searchInput.setAttribute('aria-expanded', 'false');

    const hide = (): void => {
      suggestions.hidden = true;
      active = -1;
      searchInput.setAttribute('aria-expanded', 'false');
      searchInput.removeAttribute('aria-activedescendant');
    };

    const select = (offset: number): void => {
      active = (offset + links.length) % links.length;
      links.forEach((link, index) => link.parentElement?.setAttribute('aria-selected', String(index === active)));
      const option = links[active].parentElement;
      if (option) {
        searchInput.setAttribute('aria-activedescendant', option.id);
        option.scrollIntoView({ block: 'nearest' });
      }
    };

    const show = (matches: CatalogSuggestion[]): void => {
      if (!matches.length) return hide();

      suggestions.replaceChildren();
      links = matches.map((entry, i) => {
        const option = document.createElement('li');
        option.id = `catalog-option-${i}`;
        option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', 'false');
        const link = document.createElement('a');
        link.href = entry.href;
        link.className = 'button';
        link.tabIndex = -1;
        const artwork = document.createElement('span');
        artwork.className = 'suggestion-avatar';
        artwork.setAttribute('aria-hidden', 'true');
        const icon = document.createElement('span');
        icon.dataset.icon = 'github';
        artwork.append(icon);
        if (entry.avatar && document.documentElement.dataset.cardAvatar !== 'off') {
          const image = document.createElement('img');
          image.alt = '';
          image.decoding = 'async';
          image.referrerPolicy = 'no-referrer';
          image.addEventListener('error', () => image.remove(), { once: true });
          image.src = entry.avatar;
          artwork.append(image);
        }
        const text = document.createElement('span');
        text.className = 'suggestion-text';
        const heading = document.createElement('span');
        heading.className = 'suggestion-heading';
        const title = document.createElement('strong');
        title.textContent = entry.name;
        heading.append(title);
        if (entry.lang) {
          const language = document.createElement('span');
          language.className = 'language-pill suggestion-language';
          language.textContent = entry.lang;
          const color = languageColor(entry.lang);
          if (color) language.style.setProperty('--language-color', color);
          heading.append(language);
        }
        for (const [kind, label] of [['fork', 'Fork'], ['addon', 'Add-on']] as const) {
          if (!entry[kind]) continue;
          const badge = document.createElement('span');
          badge.className = `kind-badge kind-badge--${kind}`;
          badge.textContent = label;
          heading.append(badge);
        }
        const repo = document.createElement('small');
        repo.textContent = entry.repo;
        text.append(heading, repo);
        link.append(artwork, text);
        option.append(link);
        suggestions.append(option);
        return link;
      });
      active = -1;
      renderIcons(suggestions);
      suggestions.hidden = false;
      searchInput.setAttribute('aria-expanded', 'true');
      searchInput.removeAttribute('aria-activedescendant');
    };

    const cancelLookup = (): void => {
      clearTimeout(timer);
      timer = undefined;
      pending?.abort();
      pending = undefined;
    };

    const lookup = async (query: string): Promise<void> => {
      timer = undefined;
      const controller = new AbortController();
      pending = controller;
      searchUrl.searchParams.set('q', query);
      try {
        const response = await fetch(searchUrl, { signal: controller.signal });
        if (!response.ok) return;
        const matches: CatalogSuggestion[] = await response.json();
        if (controller.signal.aborted) return;
        cached = { query, matches };
        show(matches);
      } catch {
        // Form submission is available if the suggestions request fails.
      } finally {
        if (pending === controller) pending = undefined;
      }
    };

    const update = (delay = 0): void => {
      cancelLookup();
      hide();
      const query = searchInput.value.trim();
      if (query.length < 2) return;
      if (cached?.query === query) {
        show(cached.matches);
        return;
      }
      if (delay) timer = window.setTimeout(() => void lookup(query), delay);
      else void lookup(query);
    };

    const dismiss = (): void => {
      cancelLookup();
      hide();
    };

    const options = { signal: listeners.signal };
    const searchField = searchInput.closest('.catalog-search');
    const dismissOutside = (event: Event): void => {
      if (event.target instanceof Node && !searchField?.contains(event.target)) dismiss();
    };

    listeners.signal.addEventListener('abort', cancelLookup, { once: true });
    searchInput.addEventListener('input', event => {
      if (!(event instanceof InputEvent && event.isComposing)) update(90);
      else dismiss();
    }, options);
    searchInput.addEventListener('focus', () => {
      if (suggestions.hidden && timer === undefined && !pending) update();
    }, options);
    document.addEventListener('click', dismissOutside, { ...options, capture: true });
    // Viewport and page scroll events can also come from the on-screen keyboard or scrollIntoView.
    document.addEventListener('touchmove', dismissOutside, { ...options, passive: true });
    document.addEventListener('wheel', event => {
      if (!event.ctrlKey && (event.deltaX || event.deltaY)) dismissOutside(event);
    }, { ...options, passive: true });
    suggestions.addEventListener('mousedown', event => event.preventDefault(), options);
    searchInput.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (suggestions.hidden && timer === undefined && !pending) update();
        if (suggestions.hidden || !links.length) return;
        event.preventDefault();
        select(event.key === 'ArrowDown' ? active + 1 : active < 0 ? links.length - 1 : active - 1);
      } else if (event.key === 'Enter' && !suggestions.hidden && active >= 0) {
        event.preventDefault();
        links[active].click();
        hide();
      }
    }, options);
    suggestions.addEventListener('click', event => {
      if (event.target instanceof Element && event.target.closest('a')) dismiss();
    }, options);
  }

  // Appearance switches are applied by the head script before first paint.
  for (const toggle of document.querySelectorAll<HTMLInputElement>('input[data-health-setting], input[data-card-setting]')) {
    const setting = toggle.dataset.healthSetting ? `health-${toggle.dataset.healthSetting}` : `card-${toggle.dataset.cardSetting}`;
    const key = `catalog-${setting}`;
    const attribute = `data-${setting}`;
    const defaultValue = toggle.dataset.healthDefault ?? toggle.dataset.cardDefault ?? 'on';
    try { toggle.checked = (localStorage.getItem(key) ?? defaultValue) === 'on'; } catch { /* Use the markup default. */ }
    toggle.addEventListener('change', () => {
      const value = toggle.checked ? 'on' : 'off';
      saveChoice(key, value, defaultValue);
      if (value === defaultValue) document.documentElement.removeAttribute(attribute);
      else document.documentElement.setAttribute(attribute, value);
      if (setting === 'card-banner') { showBanners(); measureBanners(root); }
      if (setting === 'card-banner-theme') measureBanners(root);
    }, { signal: listeners.signal });
  }
  const root = document.documentElement;
  const newsTeaserToggle = document.querySelector<HTMLButtonElement>('[data-news-teaser-toggle]');
  if (newsTeaserToggle) {
    const syncNewsTeaserToggle = (): void => {
      const collapsed = root.dataset.newsTeaser === 'collapsed';
      newsTeaserToggle.setAttribute('aria-expanded', String(!collapsed));
      const label = collapsed ? 'Expand recent releases' : 'Collapse recent releases';
      newsTeaserToggle.setAttribute('aria-label', label);
      newsTeaserToggle.title = label;
    };
    syncNewsTeaserToggle();
    newsTeaserToggle.addEventListener('click', () => {
      const collapsed = root.dataset.newsTeaser === 'collapsed';
      const next = collapsed ? 'on' : 'collapsed';
      saveChoice('catalog-news-teaser', next, 'on');
      if (next === 'collapsed') root.dataset.newsTeaser = 'collapsed';
      else delete root.dataset.newsTeaser;
      syncNewsTeaserToggle();
    }, { signal: listeners.signal });
  }
  const newsTeaserHide = document.querySelector<HTMLButtonElement>('[data-news-teaser-hide]');
  if (newsTeaserHide) {
    newsTeaserHide.addEventListener('click', () => {
      saveChoice('catalog-news-teaser', 'off', 'on');
      root.dataset.newsTeaser = 'off';
    }, { signal: listeners.signal });
  }
  const newsTeaserShow = document.querySelector<HTMLInputElement>('#catalog-news-teaser-show');
  if (newsTeaserShow) {
    try { newsTeaserShow.checked = localStorage.getItem('catalog-news-teaser') !== 'off'; } catch { /* Use markup default. */ }
    newsTeaserShow.addEventListener('change', () => {
      if (newsTeaserShow.checked) {
        saveChoice('catalog-news-teaser', 'on', 'on');
        delete root.dataset.newsTeaser;
      } else {
        saveChoice('catalog-news-teaser', 'off', 'on');
        root.dataset.newsTeaser = 'off';
      }
    }, { signal: listeners.signal });
  }
  const reviewStyle = document.querySelector<HTMLSelectElement>('#catalog-card-review-style');
  if (reviewStyle) {
    reviewStyle.value = root.dataset.cardReviewStyle ?? 'compact';
    reviewStyle.addEventListener('change', () => {
      const value = reviewStyle.value;
      saveChoice('catalog-card-review-style', value, 'compact');
      if (value === 'compact') delete root.dataset.cardReviewStyle;
      else root.dataset.cardReviewStyle = value;
    }, { signal: listeners.signal });
  }
  const scoreStyle = document.querySelector<HTMLSelectElement>('#catalog-health-score-style');
  if (scoreStyle) {
    scoreStyle.value = root.dataset.healthScoreStyle === 'minimal' ? 'minimal' : 'round';
    scoreStyle.addEventListener('change', () => {
      const value = scoreStyle.value;
      saveChoice('catalog-health-score-style', value, 'round');
      if (value === 'minimal') root.dataset.healthScoreStyle = value;
      else delete root.dataset.healthScoreStyle;
    }, { signal: listeners.signal });
  }
  const bannerSize = document.querySelector<HTMLSelectElement>('#catalog-banner-size');
  if (bannerSize) {
    bannerSize.value = root.dataset.bannerSize ?? 'medium';
    bannerSize.addEventListener('change', () => {
      const value = bannerSize.value;
      saveChoice('catalog-banner-size', value, 'medium');
      if (value === 'medium') delete root.dataset.bannerSize;
      else root.dataset.bannerSize = value;
    }, { signal: listeners.signal });
  }
  const previewToggle = document.querySelector<HTMLButtonElement>('[data-card-preview-toggle]');
  if (previewToggle) {
    const sync = (): void => previewToggle.setAttribute('aria-expanded', String(root.dataset.cardPreview !== 'collapsed'));
    sync();
    previewToggle.addEventListener('click', () => {
      const collapsed = root.dataset.cardPreview !== 'collapsed';
      if (collapsed) root.dataset.cardPreview = 'collapsed';
      else delete root.dataset.cardPreview;
      saveChoice('catalog-card-preview', collapsed ? 'collapsed' : 'open', 'open');
      sync();
    }, { signal: listeners.signal });
  }
  // The "Dimmed" badge on a banner leads to the setting that controls it, and highlights it.
  const highlightBannerTheme = (): boolean => {
    const row = document.getElementById('banner-theme-setting');
    if (!row) return false;
    // On phones the card preview is pinned at the top, so centre the row in the space below it.
    const preview = document.querySelector<HTMLElement>('.card-preview');
    const covered = preview && getComputedStyle(preview).position === 'sticky' ? preview.getBoundingClientRect().height : 0;
    const visible = innerHeight - covered;
    const box = row.getBoundingClientRect();
    scrollTo({
      top: scrollY + box.top - covered - Math.max(16, (visible - box.height) / 2),
      behavior: reducedMotion() ? 'auto' : 'smooth',
    });
    row.classList.remove('setting-row--highlight');
    void row.offsetWidth;
    row.classList.add('setting-row--highlight');
    row.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
    return true;
  };
  if (location.hash === '#banner-theme-setting') setTimeout(() => highlightBannerTheme(), 60);
  document.addEventListener('click', event => {
    const badge = event.target instanceof Element ? event.target.closest('.banner-adapted') : null;
    if (!badge) return;
    event.preventDefault();
    event.stopPropagation();
    if (!highlightBannerTheme()) location.assign(`${catalogBase}/settings/cards#banner-theme-setting`);
  }, { capture: true, signal: listeners.signal });
  const showBanners = (): void => {
    if (root.dataset.cardBanner === 'off' || 'saveData' in root.dataset) return;
    for (const template of document.querySelectorAll<HTMLTemplateElement>('template[data-card-banner]')) {
      const frame = template.content.firstElementChild?.cloneNode(true);
      const image = frame instanceof HTMLElement ? frame.querySelector('img') : null;
      if (!(frame instanceof HTMLElement) || !image) continue;
      image.addEventListener('error', () => frame.remove(), { once: true });
      template.replaceWith(frame);
    }
  };

  showBanners();
  measureBanners(root);

  for (const avatar of document.querySelectorAll<HTMLImageElement>('.repo-avatar')) {
    const useFallback = (): void => {
      avatar.hidden = true;
      avatar.parentElement?.classList.remove('has-avatar');
    };
    avatar.addEventListener('error', useFallback, { once: true });
    if (avatar.complete && !avatar.naturalWidth) useFallback();
  }

}

const navbarKey = (element: HTMLElement): string | undefined =>
  element.dataset.catalogDestination ?? element.getAttribute('aria-label') ?? undefined;

/** Swap one floating bar for the next page's version: a keyed update keeps unchanged items and glides the lens. */
function updateBar(selector: string, next: Document, prepend = false): void {
  if (!floatingNav) return;
  const current = floatingNav.querySelector<HTMLElement>(selector);
  const replacement = next.querySelector<HTMLElement>(`.catalog-floating-navigation ${selector}`);
  const instance = current ? navbars.get(current) : undefined;
  const sameShape = current && replacement && instance
    && current.hasAttribute('data-navbar-rows') === replacement.hasAttribute('data-navbar-rows')
    && current.hasAttribute('data-library-nav') === replacement.hasAttribute('data-library-nav')
    && current.hasAttribute('data-navbar-collapsible') === replacement.hasAttribute('data-navbar-collapsible');
  if (sameShape) {
    renderIcons(replacement);
    navbarSources.set(current, replacement.cloneNode(true) as HTMLElement);
    applyNavbarOrder(replacement);
    applyPhoneCaps(replacement);
    // The incoming markup always has Top visible; carry over the live state so the update doesn't
    // briefly show it (which also pushes Filters into More and back).
    const top = replacement.querySelector<HTMLElement>('[data-scroll-top]');
    if (top) top.hidden = !topShown;
    instance.update(replacement, { key: navbarKey });
    return;
  }
  if (current) {
    instance?.destroy();
    navbars.delete(current);
    current.remove();
  }
  if (replacement) {
    if (prepend) floatingNav.prepend(replacement); else floatingNav.append(replacement);
    renderIcons(replacement);
    mountNavbars(floatingNav);
  }
}

function updateNavbars(next: Document): void {
  updateBar('[data-filter-strip]', next, true);
  updateBar('[data-catalog-navbar]:not([data-filter-strip])', next);
  syncStripToCollapse(barsCollapsed());
}

let pendingVisit: AbortController | undefined;
let pollId: number | undefined;
const scrollHistory = new Map<string, number>();
const catalogBase = (document.body.dataset.catalogBase ?? '/discord/libraries').replace(/\/+$/, '');
const isCatalogRoute = (pathname: string): boolean => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean !== catalogBase && !clean.startsWith(`${catalogBase}/`)) return false;
  return !clean.startsWith(`${catalogBase}/assets/`) && clean !== `${catalogBase}/summary.json`;
};

const listingParameters = new Set([
  'q', 'language', 'sort', 'direction', 'kind', 'fork', 'status', 'license', 'feature',
  'resources', 'activity', 'custom_activity', 'min_stars', 'parent', 'dependency',
  'upstream', 'health', 'min_health', 'view', 'group', 'group_view', 'p', 'size',
  'preview', 'tabsearch', 'within',
]);
const listingSnapshots = new Map<string, { html: string; expires: number; cookies: string }>();
const listingPath = (url: URL): boolean =>
  (url.pathname.replace(/\/+$/, '') || '/') === (catalogBase || '/');

function listingSnapshotKey(url: URL): string | undefined {
  if (url.origin !== location.origin || !listingPath(url)) return;
  for (const key of url.searchParams.keys()) {
    if (!listingParameters.has(key)) return;
  }
  return (catalogBase || '/') + url.search;
}

function rememberListing(url: URL, page: Document, html: string): void {
  const key = listingSnapshotKey(url);
  if (!key || !page.querySelector('main.catalog-home') || page.body.hasAttribute('data-catalog-busy')) return;
  // Keep the default listing and a couple of recent searches in this tab only.
  listingSnapshots.delete(key);
  if (listingSnapshots.size >= 3) {
    const oldestSearch = [...listingSnapshots.keys()].find(item => item !== (catalogBase || '/'));
    if (oldestSearch) listingSnapshots.delete(oldestSearch);
  }
  listingSnapshots.set(key, { html, expires: performance.now() + 60_000, cookies: document.cookie });
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) listingSnapshots.clear();
});
document.addEventListener('submit', event => {
  if (event.target instanceof HTMLFormElement && event.target.method === 'post') listingSnapshots.clear();
}, { capture: true });

function readPage(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

async function loadPageStyles(next: Document): Promise<() => void> {
  const desired = [...next.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][data-page-style]')]
    .map(link => link.getAttribute('href'))
    .filter((href): href is string => Boolean(href));
  const desiredSet = new Set(desired);
  const existing = [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][data-page-style]')];
  const existingHrefs = new Set(existing.map(link => link.getAttribute('href') ?? ''));

  const pending: Promise<void>[] = [];
  for (const href of desired) {
    if (existingHrefs.has(href)) continue;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.setAttribute('data-page-style', '');
    pending.push(new Promise<void>(resolve => {
      link.addEventListener('load', () => resolve(), { once: true });
      link.addEventListener('error', () => resolve(), { once: true });
    }));
    document.head.append(link);
  }
  if (pending.length) await Promise.all(pending);

  return () => {
    for (const link of existing) {
      const href = link.getAttribute('href') ?? '';
      if (!desiredSet.has(href)) link.remove();
    }
  };
}

// Library tabs in bar order; a detail key ends with its tab ("<id>-packages").
const TAB_ORDER = ['overview', 'health', 'features', 'community', 'issues', 'packages', 'addons', 'forks', 'edit', 'manage'];
const tabIndex = (detail: HTMLElement): number => {
  const tab = (detail.dataset.detailContent ?? '').split('-').pop() ?? '';
  return TAB_ORDER.indexOf(['pulls', 'commits', 'stars', 'changes'].includes(tab) ? 'issues' : tab);
};

/** Same library, another tab: keep the header and slide the new content in. */
function switchLibraryTab(currentDetail: HTMLElement, nextDetail: HTMLElement): void {
  const from = tabIndex(currentDetail);
  const to = tabIndex(nextDetail);
  if (!reducedMotion()) {
    nextDetail.style.setProperty('--tab-shift', from < 0 || to < 0 || from === to ? '0px' : to > from ? '18px' : '-18px');
    nextDetail.classList.add('catalog-tab-in');
    nextDetail.addEventListener('animationend', () => nextDetail.classList.remove('catalog-tab-in'), { once: true });
  }
  currentDetail.replaceWith(nextDetail);
}

function rememberActivityTab(page: Document): void {
  const tab = page.querySelector<HTMLElement>('[data-detail-content]')?.dataset.detailContent?.split('-').pop();
  const tabs = ['issues', 'pulls', 'commits', 'stars', 'changes'];
  try {
    const key = 'catalog-activity-tab';
    if (tab && tabs.includes(tab)) localStorage.setItem(key, tab);
    const remembered = localStorage.getItem(key);
    if (!remembered || !tabs.includes(remembered)) return;

    for (const link of page.querySelectorAll<HTMLAnchorElement>('[data-catalog-destination="issues-and-pulls"]')) {
      const url = new URL(link.getAttribute('href') ?? '', location.href);
      // /library/<owner>/<repo>[/<tab>], or the /library/<id>[/<tab>] alias.
      const match = url.pathname.match(/^(.*\/library\/(?:\d+|[^/]+\/[^/]+))(?:\/[^/]+)?$/);
      if (match) {
        url.pathname = `${match[1]}/${remembered}`;
      } else {
        url.searchParams.set('tab', remembered);
      }
      link.setAttribute('href', url.pathname + url.search + url.hash);
    }
  } catch {
    // Keep the Issues link when browser storage is unavailable.
  }
}

function replacePage(next: Document): boolean {
  const currentMain = document.querySelector('main');
  const nextMain = next.querySelector('main');
  if (!currentMain || !nextMain) return false;
  rememberActivityTab(next);

  const currentDetail = currentMain.querySelector<HTMLElement>('[data-detail-content]');
  const nextDetail = nextMain.querySelector<HTMLElement>('[data-detail-content]');
  const sameDetail = Boolean(currentDetail && nextDetail && currentDetail.dataset.detailContent === nextDetail.dataset.detailContent);
  const currentLibrary = currentMain.querySelector<HTMLElement>('.library-page[data-library]');
  const nextLibrary = nextMain.querySelector<HTMLElement>('.library-page[data-library]');
  if (!sameDetail && currentDetail && nextDetail && currentLibrary && nextLibrary
    && currentLibrary.dataset.library === nextLibrary.dataset.library) {
    switchLibraryTab(currentDetail, nextDetail);
    document.title = next.title;
    updateNavbars(next);
    initializePage();
    updateTopButton(true);
    return true;
  }
  if (sameDetail && currentDetail && nextDetail) {
    if (!viewTransitions()) nextDetail.classList.add('catalog-swapped');
    currentDetail.replaceWith(nextDetail);
    currentMain.querySelector('[data-scan-status]')?.remove();
    const status = nextMain.querySelector('[data-scan-status]');
    if (status) nextDetail.before(status);
    renderIcons(nextDetail);
    loadSupportCard(nextDetail);
    renderRelativeTimes(nextDetail);
    mountNavbars(nextDetail);
    // Settings tabs carry form controls whose listeners live in initializePage.
    if (nextDetail.dataset.detailContent?.startsWith('settings') || nextDetail.querySelector('#review-list, [data-review-prompt]')) initializePage();
  } else {
    disposePage?.();
    disposePage = undefined;
    if (!viewTransitions()) nextMain.classList.add('catalog-swapped');
    currentMain.replaceWith(nextMain);
    initializePage();
  }
  document.title = next.title;
  document.body.toggleAttribute('data-catalog-busy', next.body.hasAttribute('data-catalog-busy'));
  updateNavbars(next);
  void openLatestTour();
  syncThemeControl();
  updateTopButton(true);
  return sameDetail;
}

function scheduleScanCheck(): void {
  clearTimeout(pollId);
  if (document.body.hasAttribute('data-catalog-busy')) {
    pollId = window.setTimeout(checkScan, 2500);
  }
}

async function checkScan(): Promise<void> {
  const current = location.href;
  try {
    const response = await fetch(current, {
      cache: 'no-store',
      headers: { 'X-Catalog-Background': 'scan-poll' },
    });
    if (response.ok && location.href === current && !pendingVisit) {
      const next = readPage(await response.text());
      if (!next.body.hasAttribute('data-catalog-busy') && location.href === current && !pendingVisit) {
        replacePage(next);
      }
    }
  } catch {
    // Keep the current page during a temporary network failure.
  } finally {
    scheduleScanCheck();
  }
}

function revealAnchor(hash: string): boolean {
  const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (!target) return false;
  const panel = target.closest('details');
  if (panel) panel.open = true;
  target.scrollIntoView();
  return true;
}

async function visit(url: URL, mode: 'push' | 'pop', body?: URLSearchParams): Promise<void> {
  unlockFiltersForNavigation?.();
  pendingVisit?.abort();
  const controller = new AbortController();
  pendingVisit = controller;
  const main = document.querySelector('main');
  main?.setAttribute('aria-busy', 'true');
  try {
    const returning = mode === 'pop' || !listingPath(new URL(location.href));
    const key = !body && returning ? listingSnapshotKey(url) : undefined;
    const snapshot = key ? listingSnapshots.get(key) : undefined;
    const cached = snapshot && snapshot.expires > performance.now() && snapshot.cookies === document.cookie;
    let target = url;
    let html: string;
    if (cached) {
      html = snapshot.html;
    } else {
      const response = await fetch(url, {
        method: body ? 'POST' : 'GET', body, signal: controller.signal, cache: 'no-store',
      });
      if (!response.ok) throw new Error('Shelf request failed.');
      target = new URL(response.url);
      html = await response.text();
    }
    if (controller.signal.aborted) return;
    const next = readPage(html);
    if (!next.querySelector('main') || !next.querySelector('.catalog-floating-navigation')) {
      throw new Error('Shelf response was incomplete.');
    }
    if (!cached && !body) rememberListing(target, next, html);
    const cleanupStyles = await loadPageStyles(next);
    if (controller.signal.aborted) return;
    // Changing a filter, preset, sort or page of the list keeps your place instead of jumping to the top.
    const keepPosition = keepsPosition() && listingPath(new URL(location.href)) && listingPath(url) ? scrollY : null;
    if (mode === 'push') {
      scrollHistory.set(location.href, scrollY);
      target = new URL(target);
      target.hash = url.hash;
      if (target.href !== location.href) history.pushState({ catalogVisit: true }, '', target);
    }
    const swap = (): void => {
      const sameDetail = replacePage(next);
      cleanupStyles();
      if (mode === 'pop') scrollTo(0, scrollHistory.get(location.href) ?? 0);
      else if (!revealAnchor(location.hash) && !body) {
        if (keepPosition !== null) {
          scrollTo(0, keepPosition);
          const announcement = document.querySelector<HTMLElement>('[data-catalog-announcement]');
          const summary = document.querySelector('#results > p')?.textContent?.trim();
          if (announcement && summary) announcement.textContent = summary;
        } else if (!sameDetail) {
          scrollTo(0, 0);
          const heading = document.querySelector<HTMLElement>('main h1');
          heading?.setAttribute('tabindex', '-1');
          heading?.focus({ preventScroll: true });
        } else {
          const detail = document.querySelector<HTMLElement>('[data-detail-content]');
          if (detail && detail.getBoundingClientRect().top < 0) detail.scrollIntoView({ block: 'start' });
        }
      }
    };
    const here = document.querySelector<HTMLElement>('.library-page[data-library]')?.dataset.library;
    const sameLibrary = here !== undefined && here === next.querySelector<HTMLElement>('.library-page[data-library]')?.dataset.library;
    // A direction left over from a navigation that's still finishing must not leak into this one.
    delete document.documentElement.dataset.navDirection;
    if (sameLibrary || cached) swap();
    else {
      const currentNavbar = floatingNav?.querySelector<HTMLElement>('.site-navbar');
      const from = currentNavbar && tabPosition(navbarSources.get(currentNavbar) ?? currentNavbar);
      const nextNavbar = next.querySelector('.catalog-floating-navigation .site-navbar');
      const to = nextNavbar && tabPosition(nextNavbar);
      if (from && to && from[0] === to[0] && from[1] !== to[1]) {
        document.documentElement.dataset.navDirection = to[1] > from[1] ? 'forward' : 'back';
      }
      await smoothly(swap);
    }
  } catch {
    if (!controller.signal.aborted) {
      if (!body) location.assign(url);
      else {
        const notice = document.createElement('p');
        notice.className = 'status';
        notice.setAttribute('role', 'alert');
        notice.textContent = 'Could not start the GitHub refresh. Try again in a moment.';
        main?.prepend(notice);
      }
    }
  } finally {
    if (pendingVisit === controller) {
      pendingVisit = undefined;
      main?.removeAttribute('aria-busy');
      scheduleScanCheck();
    }
  }
}

document.addEventListener('click', event => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const widgetBtn = target.closest<HTMLButtonElement>('[data-widget-embed]');
  if (widgetBtn) {
    const guildId = widgetBtn.dataset.widgetEmbed;
    const host = widgetBtn.closest<HTMLElement>('.support-widget-box')?.querySelector<HTMLElement>('[data-widget-frame]');
    if (guildId && host) {
      const dark = document.documentElement.dataset.theme === 'dark'
        || (!document.documentElement.dataset.theme && colorScheme.matches);
      const iframe = document.createElement('iframe');
      iframe.src = `https://discord.com/widget?id=${encodeURIComponent(guildId)}&theme=${dark ? 'dark' : 'light'}`;
      iframe.title = 'Discord server widget';
      iframe.width = '100%';
      iframe.height = '420';
      iframe.setAttribute('allowtransparency', 'true');
      iframe.setAttribute('sandbox', 'allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts');
      host.replaceChildren(iframe);
      host.hidden = false;
      widgetBtn.remove();
    }
    return;
  }
  const mediaTrigger = target.closest<HTMLElement>('[data-media-view]');
  if (mediaTrigger) {
    event.preventDefault();
    event.stopPropagation();
    const lightbox = document.querySelector<HTMLDialogElement>('[data-media-lightbox]');
    if (lightbox && !lightbox.open) {
      const group = mediaTrigger.dataset.mediaGroup;
      const items = group
        ? [...document.querySelectorAll<HTMLElement>(`[data-media-view][data-media-group="${CSS.escape(group)}"]`)]
        : [mediaTrigger];
      let index = Math.max(0, items.indexOf(mediaTrigger));
      let scale = 1;
      let panX = 0;
      let panY = 0;
      let dragPointer: number | null = null;
      let dragStartX = 0;
      let dragStartY = 0;
      let originX = 0;
      let originY = 0;
      const stage = lightbox.querySelector<HTMLElement>('[data-lightbox-stage]');
      const img = lightbox.querySelector<HTMLImageElement>('[data-lightbox-img]');
      const caption = lightbox.querySelector<HTMLElement>('[data-lightbox-caption]');
      const count = lightbox.querySelector<HTMLElement>('[data-lightbox-count]');
      const openLink = lightbox.querySelector<HTMLAnchorElement>('[data-lightbox-open]');
      const prevBtn = lightbox.querySelector<HTMLButtonElement>('[data-lightbox-step="-1"]');
      const nextBtn = lightbox.querySelector<HTMLButtonElement>('[data-lightbox-step="1"]');
      const zoomOutBtn = lightbox.querySelector<HTMLButtonElement>('[data-lightbox-zoom="out"]');
      const zoomInBtn = lightbox.querySelector<HTMLButtonElement>('[data-lightbox-zoom="in"]');
      const scaleBtn = lightbox.querySelector<HTMLButtonElement>('[data-lightbox-zoom="reset"]');
      const resetBtn = lightbox.querySelector<HTMLButtonElement>('[data-lightbox-zoom="reset-btn"]');

      const applyTransform = (animate = false) => {
        if (scale <= 1) {
          panX = 0;
          panY = 0;
        } else if (stage && img) {
          const maxX = Math.max(0, (img.offsetWidth * scale - stage.clientWidth) / 2 + 40);
          const maxY = Math.max(0, (img.offsetHeight * scale - stage.clientHeight) / 2 + 40);
          panX = Math.min(maxX, Math.max(-maxX, panX));
          panY = Math.min(maxY, Math.max(-maxY, panY));
        }
        if (img) {
          img.dataset.animate = animate ? '1' : '';
          img.style.transform = scale === 1 && panX === 0 && panY === 0
            ? ''
            : `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`;
          img.dataset.zoomed = scale > 1 ? '1' : '';
        }
        if (scaleBtn) scaleBtn.textContent = `${Math.round(scale * 100)}%`;
        if (zoomOutBtn) zoomOutBtn.disabled = scale <= 1;
        if (zoomInBtn) zoomInBtn.disabled = scale >= 4;
        if (resetBtn) resetBtn.disabled = scale === 1 && panX === 0 && panY === 0;
      };

      const setZoom = (nextScale: number, animate = false) => {
        scale = Math.min(4, Math.max(1, Math.round(nextScale * 4) / 4));
        applyTransform(animate);
      };

      const resetView = (animate = false) => {
        scale = 1;
        panX = 0;
        panY = 0;
        applyTransform(animate);
      };

      // Preload sibling gallery images so Prev/Next switches are instant.
      const preloaded = items.map(el => {
        const pre = new Image();
        pre.decoding = 'async';
        pre.src = el.dataset.mediaSrc || '';
        return pre;
      });
      void preloaded;

      let loadSeq = 0;
      const show = (nextIndex: number) => {
        index = (nextIndex + items.length) % items.length;
        const current = items[index];
        const src = current.dataset.mediaSrc || '';
        const alt = current.dataset.mediaAlt || '';
        const text = current.dataset.mediaCaption || alt;
        if (caption) caption.textContent = text;
        if (openLink) openLink.href = src;
        const multi = items.length > 1;
        if (count) {
          count.textContent = `${index + 1} / ${items.length}`;
          count.hidden = !multi;
        }
        if (prevBtn) prevBtn.hidden = !multi;
        if (nextBtn) nextBtn.hidden = !multi;
        resetView(false);
        if (img) {
          const seq = ++loadSeq;
          img.alt = alt;
          if (img.getAttribute('src') !== src) {
            img.dataset.loading = '1';
            const done = () => {
              if (seq === loadSeq) img.dataset.loading = '';
            };
            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });
            img.src = src;
            if (img.complete && img.naturalWidth > 0) done();
          }
        }
      };

      const onClick = (ev: MouseEvent) => {
        const stepEl = ev.target instanceof Element ? ev.target.closest<HTMLElement>('[data-lightbox-step]') : null;
        if (stepEl) {
          ev.preventDefault();
          ev.stopPropagation();
          show(index + Number(stepEl.dataset.lightboxStep || 0));
          return;
        }
        const zoomEl = ev.target instanceof Element ? ev.target.closest<HTMLElement>('[data-lightbox-zoom]') : null;
        if (!zoomEl) return;
        ev.preventDefault();
        ev.stopPropagation();
        const action = zoomEl.dataset.lightboxZoom;
        if (action === 'in') setZoom(scale + 0.5, true);
        else if (action === 'out') setZoom(scale - 0.5, true);
        else resetView(true);
      };

      const onKey = (ev: KeyboardEvent) => {
        if (ev.key === '+' || ev.key === '=') {
          ev.preventDefault();
          setZoom(scale + 0.5, true);
        } else if (ev.key === '-' || ev.key === '_') {
          ev.preventDefault();
          setZoom(scale - 0.5, true);
        } else if (ev.key === '0') {
          ev.preventDefault();
          resetView(true);
        } else if (items.length > 1 && ev.key === 'ArrowLeft') {
          ev.preventDefault();
          show(index - 1);
        } else if (items.length > 1 && ev.key === 'ArrowRight') {
          ev.preventDefault();
          show(index + 1);
        }
      };

      const onWheel = (ev: WheelEvent) => {
        ev.preventDefault();
        setZoom(scale + (ev.deltaY < 0 ? 0.25 : -0.25), false);
      };

      const onDblClick = () => {
        if (scale > 1) resetView(true);
        else setZoom(2, true);
      };

      const onPointerDown = (ev: PointerEvent) => {
        if (scale <= 1 || ev.button !== 0 || !img) return;
        dragPointer = ev.pointerId;
        dragStartX = ev.clientX;
        dragStartY = ev.clientY;
        originX = panX;
        originY = panY;
        img.dataset.dragging = '1';
        img.setPointerCapture(ev.pointerId);
      };

      const onPointerMove = (ev: PointerEvent) => {
        if (dragPointer !== ev.pointerId) return;
        panX = originX + (ev.clientX - dragStartX);
        panY = originY + (ev.clientY - dragStartY);
        applyTransform(false);
      };

      const onPointerUp = (ev: PointerEvent) => {
        if (dragPointer !== ev.pointerId) return;
        dragPointer = null;
        if (img) {
          img.dataset.dragging = '';
          if (img.hasPointerCapture(ev.pointerId)) img.releasePointerCapture(ev.pointerId);
        }
      };

      lightbox.addEventListener('click', onClick);
      lightbox.addEventListener('keydown', onKey);
      stage?.addEventListener('wheel', onWheel, { passive: false });
      img?.addEventListener('dblclick', onDblClick);
      img?.addEventListener('pointerdown', onPointerDown);
      img?.addEventListener('pointermove', onPointerMove);
      img?.addEventListener('pointerup', onPointerUp);
      img?.addEventListener('pointercancel', onPointerUp);
      lightbox.addEventListener('close', () => {
        lightbox.removeEventListener('click', onClick);
        lightbox.removeEventListener('keydown', onKey);
        stage?.removeEventListener('wheel', onWheel);
        img?.removeEventListener('dblclick', onDblClick);
        img?.removeEventListener('pointerdown', onPointerDown);
        img?.removeEventListener('pointermove', onPointerMove);
        img?.removeEventListener('pointerup', onPointerUp);
        img?.removeEventListener('pointercancel', onPointerUp);
      }, { once: true });
      show(index);
      lightbox.showModal();
    }
    return;
  }
  const featureLink = target.closest<HTMLAnchorElement>('[data-feature-sheet-open]');
  if (featureLink && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
    event.preventDefault();
    openFeatureSheet(featureLink);
    return;
  }
  const opener = target.closest<HTMLElement>('[data-dialog-open]');
  if (opener) {
    const id = opener.dataset.dialogOpen;
    const dialog = id ? document.getElementById(id) : null;
    if (dialog instanceof HTMLDialogElement) {
      dialog.addEventListener('close', () => {
        for (const video of dialog.querySelectorAll('video')) video.pause();
      }, { once: true });
      dialog.showModal();
    }
    return;
  }
  const closer = target.closest('[data-dialog-close]');
  if (closer) {
    const dialog = closer.closest('dialog');
    if (dialog instanceof HTMLDialogElement) dialog.close();
    return;
  }
  if (target instanceof HTMLDialogElement && (target.classList.contains('feature-dialog') || target.classList.contains('media-lightbox'))) {
    target.close();
  }
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const trigger = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>('[data-media-view]') : null;
  if (!trigger || trigger.tagName === 'BUTTON' || trigger.tagName === 'A') return;
  event.preventDefault();
  trigger.click();
});

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!link || link.target || link.hasAttribute('download')) return;
  const url = new URL(link.href);
  if (
    url.origin !== location.origin
    || !isCatalogRoute(url.pathname)
    || (url.pathname === location.pathname && url.search === location.search && url.hash)
  ) return;
  event.preventDefault();
  if (url.href !== location.href) void visit(url, 'push');
});

document.addEventListener('change', event => {
  const select = event.target;
  if (select instanceof HTMLSelectElement && select.hasAttribute('data-submit-on-change')) {
    select.form?.requestSubmit();
  }
});

let favoriteNoticeTimer = 0;

function showFavoriteNotice(message: string, showLink = false): void {
  const notice = document.querySelector<HTMLElement>('[data-favorite-notice]');
  if (!notice) return;
  clearTimeout(favoriteNoticeTimer);
  notice.textContent = message;
  if (showLink && notice.dataset.favoritesUrl) {
    const link = document.createElement('a');
    link.href = notice.dataset.favoritesUrl;
    link.textContent = 'See all Favorites';
    notice.append(' ', link);
  }
  const dismiss = (): void => {
    if (notice.matches(':focus-within, :hover')) {
      favoriteNoticeTimer = window.setTimeout(dismiss, 1000);
    } else notice.textContent = '';
  };
  favoriteNoticeTimer = window.setTimeout(dismiss, showLink ? 5500 : 3200);
}

document.addEventListener('submit', async event => {
  const form = event.target;
  const button = event.submitter;
  if (!(form instanceof HTMLFormElement) || !form.matches('.favorite-form') || !(button instanceof HTMLButtonElement)) return;
  event.preventDefault();
  const fields = new URLSearchParams();
  for (const [key, value] of new FormData(form, button)) {
    if (typeof value === 'string') fields.set(key, value);
  }
  fields.set('response', 'json');
  const action = form.getAttribute('action');
  if (!action) return;
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('.favorite-toggle')]
    .filter(candidate => candidate.form?.getAttribute('action') === action);
  buttons.forEach(candidate => { candidate.disabled = true; });
  try {
    const response = await fetch(action, { method: 'POST', body: fields });
    const result = await response.json() as { saved?: boolean; sign_in?: string };
    if (response.status === 401 && result.sign_in) {
      location.assign(result.sign_in);
      return;
    }
    if (!response.ok || typeof result.saved !== 'boolean') throw new Error('Favorite update failed');
    listingSnapshots.clear();

    const saved = result.saved;
    const label = saved ? 'Remove from favorites' : 'Add to favorites';
    for (const candidate of buttons) {
      candidate.value = saved ? 'remove' : 'save';
      candidate.toggleAttribute('data-favorited', saved);
      candidate.title = label;
      candidate.setAttribute('aria-label', `${label}: ${candidate.form?.dataset.favoriteName}`);
      const text = candidate.querySelector('[data-favorite-label]');
      if (text) text.textContent = label;
      if (!reducedMotion()) {
        candidate.querySelector('svg')?.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }],
          { duration: 230, easing: 'ease-out' },
        );
      }
    }
    if (!saved && fields.get('return_to') === 'favorites') {
      const card = form.closest('.library-card');
      const grid = card?.parentElement;
      card?.remove();
      const empty = document.querySelector<HTMLElement>('[data-favorites-empty]');
      if (empty && !grid?.querySelector('.library-card')) empty.hidden = false;
    }
    showFavoriteNotice(saved ? 'Added to favorites' : 'Removed from favorites', true);
  } catch {
    showFavoriteNotice('Could not update favorites. Try again.');
  } finally {
    buttons.forEach(candidate => { candidate.disabled = false; });
  }
});

document.addEventListener('submit', event => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const action = event.submitter instanceof HTMLButtonElement ? event.submitter.value : '';
  const scan = form.method === 'post' && ['discover', 'refresh-all', 'refresh-features', 'refresh'].includes(action);
  if (form.id !== 'catalog-query' && !form.hasAttribute('data-catalog-quick-filter') && !scan) return;
  event.preventDefault();
  if (scan && (pendingVisit || document.body.hasAttribute('data-catalog-busy'))) return;
  const fields = new URLSearchParams();
  for (const [key, value] of new FormData(form, event.submitter)) {
    if (typeof value === 'string') fields.append(key, value);
  }
  const url = new URL(form.getAttribute('action') || location.href, location.href);
  if (!scan) url.search = fields.toString();
  void visit(url, 'push', scan ? fields : undefined);
});

window.addEventListener('popstate', () => void visit(new URL(location.href), 'pop'));
const initialPage = new URL(location.href);
if (listingSnapshotKey(initialPage)) rememberListing(initialPage, document, document.documentElement.outerHTML);
rememberActivityTab(document);
initializePage();
scheduleScanCheck();


// Card hearts: a health summary in a popover, opened by tap or click, or by hovering with a mouse.
function placeHealthPeek(button: HTMLElement, panel: HTMLElement): void {
  const box = button.getBoundingClientRect();
  const width = panel.offsetWidth;
  const left = Math.min(Math.max(8, box.left + box.width / 2 - width / 2), innerWidth - width - 8);
  const below = box.bottom + 12 + panel.offsetHeight <= innerHeight;
  panel.style.left = `${left}px`;
  panel.style.top = `${below ? box.bottom + 12 : Math.max(8, box.top - 12 - panel.offsetHeight)}px`;
  // The arrow points at the heart that opened it.
  panel.style.setProperty('--peek-arrow-x', `${Math.min(Math.max(16, box.left + box.width / 2 - left), width - 16)}px`);
  panel.dataset.side = below ? 'below' : 'above';
}
function closeHealthPeeks(except?: EventTarget | null): void {
  for (const panel of document.querySelectorAll<HTMLElement>('.health-peek:popover-open')) {
    if (except instanceof Node && (panel.contains(except) || document.querySelector(`[popovertarget="${panel.id}"]`)?.contains(except))) continue;
    panel.hidePopover();
  }
}
// Close on a tap or click anywhere else, on scroll and on resize (popover light dismiss isn't reliable on every phone).
document.addEventListener('pointerdown', event => closeHealthPeeks(event.target), true);
addEventListener('scroll', () => closeHealthPeeks(), { passive: true, capture: true });
addEventListener('resize', () => closeHealthPeeks());
document.addEventListener('toggle', event => {
  const panel = event.target as HTMLElement;
  if (!(panel instanceof HTMLElement) || !panel.classList.contains('health-peek') || !panel.matches(':popover-open')) return;
  const button = document.querySelector<HTMLElement>(`[popovertarget="${panel.id}"]`);
  if (button) placeHealthPeek(button, panel);
}, true);
const hoverable = matchMedia('(hover: hover) and (pointer: fine)');
let peekTimer = 0;
document.addEventListener('pointerover', event => {
  if (!hoverable.matches) return;
  const button = (event.target as Element).closest<HTMLElement>('[data-health-peek]');
  if (!button) return;
  clearTimeout(peekTimer);
  peekTimer = window.setTimeout(() => {
    const panel = document.getElementById(button.getAttribute('popovertarget') ?? '');
    if (panel && !panel.matches(':popover-open')) panel.showPopover();
  }, 250);
});
document.addEventListener('pointerout', event => {
  if (!hoverable.matches) return;
  const from = (event.target as Element).closest('[data-health-peek], .health-peek');
  const to = (event.relatedTarget as Element | null)?.closest('[data-health-peek], .health-peek');
  if (!from || to) return;
  clearTimeout(peekTimer);
  peekTimer = window.setTimeout(() => {
    for (const panel of document.querySelectorAll<HTMLElement>('.health-peek:popover-open')) {
      if (!panel.matches(':hover')) panel.hidePopover();
    }
  }, 200);
});


// The What's new tour on the catalog home: shown until the newest entry has been seen.
function showWhatsNewTour(root: ParentNode = document): void {
  const tour = root.querySelector<HTMLDialogElement>('[data-whats-new-tour]');
  if (!tour || tour.dataset.bound) return;
  tour.dataset.bound = '1';
  const latest = tour.dataset.latest ?? '';
  const slides = tour.querySelector<HTMLElement>('[data-tour-slides]')!;
  const count = tour.querySelector<HTMLElement>('[data-tour-count]')!;
  const back = tour.querySelector<HTMLButtonElement>('[data-tour-step="-1"]')!;
  const next = tour.querySelector<HTMLButtonElement>('[data-tour-step="1"]')!;
  const total = slides.children.length;
  // The slide number is kept here; scrolling (a swipe) only updates it once it settles.
  let index = 0;
  let moving = 0;
  let returnFocus: HTMLElement | null = null;
  const fromScroll = (): number => Math.min(total - 1, Math.max(0, Math.round(slides.scrollLeft / Math.max(1, slides.clientWidth))));
  const sync = (): void => {
    for (const [position, slide] of Array.from(slides.children).entries()) {
      if (!(slide instanceof HTMLElement)) continue;
      if (position !== index && slide.contains(document.activeElement)) slides.focus({ preventScroll: true });
      slide.inert = position !== index;
    }
    count.textContent = `${index + 1} of ${total}`;
    back.disabled = index === 0;
    next.textContent = index === total - 1 ? next.dataset.doneLabel! : next.dataset.nextLabel!;
  };
  const close = (): void => {
    saveChoice('catalog-whats-new-seen', latest, '');
    tour.close();
    document.documentElement.removeAttribute('data-tour-showing');
    if (returnFocus?.isConnected && returnFocus !== document.body) returnFocus.focus({ preventScroll: true });
  };
  const go = (step: number): void => {
    const target = index + step;
    if (target >= total) return close();
    index = Math.max(0, target);
    sync();
    moving = Date.now();
    slides.scrollTo({ left: index * slides.clientWidth, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  let settle = 0;
  slides.addEventListener('scroll', () => {
    clearTimeout(settle);
    settle = window.setTimeout(() => {
      // Ignore the button's own smooth scroll; follow the user's swipes.
      if (Date.now() - moving < 700) return;
      index = fromScroll();
      tour.querySelector('[data-tour-hint]')?.setAttribute('data-swiped', '');
      sync();
    }, 120);
  }, { passive: true });
  back.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  for (const control of tour.querySelectorAll('[data-tour-close], [data-tour-done]')) control.addEventListener('click', close);
  tour.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return;
    event.preventDefault();
    go(event.key === 'ArrowRight' ? 1 : -1);
  });
  tour.addEventListener('cancel', event => { event.preventDefault(); close(); });
  const open = (): void => {
    if (tour.open || typeof tour.showModal !== 'function') return;
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    renderIcons(tour);
    tour.showModal();
    document.documentElement.setAttribute('data-tour-showing', '');
    index = 0;
    slides.scrollTo({ left: 0 });
    sync();
    tour.querySelector<HTMLButtonElement>('.wn-tour__x')?.focus({ preventScroll: true });
  };
  tour.addEventListener('tour:open', open);
}
let tourRequest: Promise<void> | undefined;
async function openLatestTour(manual = false): Promise<void> {
  const source = document.querySelector<HTMLElement>('[data-tour-source]');
  if (!source || (!manual && !source.hasAttribute('data-autoshow'))) return;
  if (!manual) {
    if ('saveData' in document.documentElement.dataset || document.documentElement.dataset.motion === 'off') return;
    try {
      if (localStorage.getItem('catalog-whats-new-seen') === source.dataset.latest) return;
    } catch { return; }
  }
  if (tourRequest) return tourRequest;
  tourRequest = (async () => {
    try {
      let tour = document.querySelector<HTMLElement>('[data-whats-new-tour]');
      const style = source.dataset.tourStyle;
      if (!style) return;
      const stylePromise = new Promise<void>((resolve, reject) => {
        if ([...document.styleSheets].some(sheet => sheet.href === new URL(style, location.href).href)) {
          resolve();
          return;
        }
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = style;
        link.addEventListener('load', () => resolve(), { once: true });
        link.addEventListener('error', () => { link.remove(); reject(); }, { once: true });
        document.head.append(link);
      });
      if (tour?.dataset.latest !== source.dataset.latest) {
        const url = source.dataset.tourSource;
        if (!url) return;
        const [response] = await Promise.all([fetch(url), stylePromise]);
        if (!response.ok || !source.isConnected) return;
        const template = document.createElement('template');
        template.innerHTML = await response.text();
        const incoming = template.content.querySelector<HTMLElement>('[data-whats-new-tour]');
        if (!incoming || !source.isConnected) return;
        tour?.remove();
        document.body.append(incoming);
        tour = incoming;
      } else {
        await stylePromise;
      }
      if (!source.isConnected) return;
      showWhatsNewTour();
      tour?.dispatchEvent(new Event('tour:open'));
    } catch { /* The updates page remains available. */ }
  })();
  try { await tourRequest; } finally { tourRequest = undefined; }
}

void openLatestTour();
document.addEventListener('click', event => {
  if (event.target instanceof Element && event.target.closest('[data-tour-open]')) void openLatestTour(true);
});
