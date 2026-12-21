import { configureSync, savePreference } from './preferences';
import { mountLiquidGlassNavbar } from '@soheab-com/liquid-glass-navbar';
import navbarCss from '@soheab-com/liquid-glass-navbar/navbar.css';
import { animateSheet, presentSheet } from './components/snap-sheet.js';
import './health-history.js';
import { initializeRepositorySearch } from './repository-search.js';
import { comparisonQuery, initializeComparison } from './comparison.js';
import { containsProfanity } from './feedback-profanity.js';
import { initializeReviewControls } from './review-controls.js';
import { initializeReviewInvitation } from './review-invitation.js';
import { mountShelfNavbar, type ShelfNavbar } from './shelf-navbar.js';
import { renderIcons } from "./catalog-icons.js";
import { createSpring, reducedMotion, revealContent, type Spring } from './motion.js';

const navbars = new Map<HTMLElement, ShelfNavbar>();

// Older WebKit versions use gesture events for page pinch zoom.
document.addEventListener('gesturestart', event => {
  if (!document.documentElement.hasAttribute('data-catalog-touch-zoom')) event.preventDefault();
}, { passive: false });

// Safari can keep :focus-visible when a tap opens a dialog or restores focus.
const clearPointerFocus = () => document.documentElement.removeAttribute('data-pointer-focus');
document.addEventListener('pointerdown', () => {
  document.documentElement.setAttribute('data-pointer-focus', '');
}, { capture: true, passive: true });
document.addEventListener('keydown', event => {
  const target = event.target;
  const editing = target instanceof HTMLElement && (target.isContentEditable ||
    target.matches('textarea, input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=range],[type=color],[type=file])'));
  if (!editing || event.key === 'Tab') clearPointerFocus();
}, { capture: true });
document.addEventListener('click', event => {
  if (event.isTrusted && event.detail === 0) clearPointerFocus();
}, { capture: true });


let activeTransition: ViewTransition | undefined;
const viewTransitions = (): boolean => typeof document.startViewTransition === 'function' && !reducedMotion();

async function smoothly(update: () => void): Promise<void> {
  activeTransition?.skipTransition();
  if (!viewTransitions()) {
    update();
    return;
  }
  const transition = document.startViewTransition(update);
  activeTransition = transition;
  const clear = () => {
    if (activeTransition !== transition) return;
    activeTransition = undefined;
  };
  void transition.finished.then(clear, clear);
  await transition.updateCallbackDone;
}

const progress = document.querySelector<HTMLElement>('[data-page-progress]');
let progressUsers = 0;
let progressTimer: number | undefined;
let progressShownAt = 0;

function startProgress(): () => void {
  if (!progress) return () => {};
  if (++progressUsers === 1) {
    clearTimeout(progressTimer);
    if (!progress.hasAttribute('data-visible')) {
      progressTimer = window.setTimeout(() => {
        progressShownAt = performance.now();
        progress.setAttribute('data-visible', '');
      }, 130);
    }
  }
  let finished = false;
  return () => {
    if (finished) return;
    finished = true;
    if (--progressUsers !== 0) return;
    clearTimeout(progressTimer);
    if (!progress.hasAttribute('data-visible')) return;
    progressTimer = window.setTimeout(() => {
      progress.removeAttribute('data-visible');
    }, Math.max(0, 170 - (performance.now() - progressShownAt)));
  };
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
function springSegmented(signal: AbortSignal, root: ParentNode = document): void {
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
    group.addEventListener('change', place, { signal });
    const observer = new ResizeObserver(() => { placed = false; place(); });
    observer.observe(group);
    signal.addEventListener('abort', () => {
      observer.disconnect();
      x.stop();
      width.stop();
      thumb.remove();
      delete group.dataset.sprung;
    }, { once: true });
    place();
  }
}
const colorScheme = matchMedia('(prefers-color-scheme: dark)');
const floatingNav = document.querySelector<HTMLElement>('.catalog-floating-navigation');

const designSwitchKeys = ['catalog-glass-soft-blur', 'catalog-glass-flat-panels', 'catalog-material-neutral-surfaces', 'catalog-material-compact-header', 'catalog-section-navbar-bottom', 'catalog-touch-zoom'];
const appearanceKeys = new Set([...designSwitchKeys, 'discord-libraries-mode', 'discord-libraries-accent', 'catalog-style', 'catalog-style-gradient', 'catalog-glass', 'catalog-material', 'catalog-custom', 'catalog-font', 'catalog-font-size', 'catalog-corners', 'catalog-borders', 'catalog-shadow', 'catalog-color-accents', 'catalog-start-tab', 'catalog-navbar-position', 'catalog-navbar-sticky', 'catalog-remember-scroll', 'catalog-news-teaser']);
const pendingAppearance = new Map<string, string | null>();
function choiceValue(key: string): string | null {
  if (pendingAppearance.has(key)) return pendingAppearance.get(key) ?? null;
  try { return window.shelfChoice(key); } catch { return null; }
}
function updateAppearanceApply(): void {
  const selection = document.querySelector<HTMLElement>('[data-appearance-selection]');
  if (selection) {
    const checkedLabel = (name: string): string => {
      const input = document.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
      return input?.closest('label')?.textContent?.trim() ?? '';
    };
    selection.textContent = [checkedLabel('catalog-style'), checkedLabel('catalog-corners'), checkedLabel('catalog-borders'), document.querySelector<HTMLSelectElement>('#catalog-shadow')?.selectedOptions[0]?.textContent?.trim()].filter(Boolean).join(' · ');
  }
  const button = document.querySelector<HTMLButtonElement>('[data-appearance-apply]');
  if (button) button.disabled = pendingAppearance.size === 0;
  const bar = document.querySelector<HTMLElement>('[data-appearance-save-bar]');
  if (bar) bar.hidden = pendingAppearance.size === 0;
}

type Mode = 'device' | 'light' | 'dark';
const modes: Mode[] = ['device', 'light', 'dark'];

function stored<T extends string>(key: string, choices: T[], fallback: T): T {
  try {
    const value = choiceValue(key) as T | null;
    return value && choices.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}
const currentMode = (): Mode => stored('discord-libraries-mode', modes, 'device');

// Options that Settings no longer offers: drop what older versions saved so nothing sticks.
try {
  for (const key of ['discord-libraries-palette', 'catalog-keep-position']) localStorage.removeItem(key);
} catch { /* Nothing saved to clear. */ }

/** Mirrors the inline script in the page head, which applies the same choice before first paint. */
function applyTheme(): void {
  const mode = currentMode();
  const root = document.documentElement;
  if (mode === 'device') {
    if ('theme' in root.dataset) delete root.dataset.theme;
  } else if (root.dataset.theme !== mode) {
    root.dataset.theme = mode;
  }
  if ('palette' in root.dataset) delete root.dataset.palette;
  applyAccent();
}

/** The accent swatches Settings offers ('' is the default). Anything else saved earlier is ignored. */
const ACCENTS = ['#5865f2', '#3ba55d', '#eb459e', '#ed4245', '#00a8fc', '#9b84ff'];
function currentAccent(): string {
  try {
    const value = (choiceValue('discord-libraries-accent') ?? '').toLowerCase();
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
  setAccent(document.documentElement.dataset.style === 'material' ? '' : currentAccent());
}

type NavbarEdge = 'top' | 'bottom' | 'left' | 'right';
const desktopQuery = matchMedia('(min-width: 900px)');
const materialRail = matchMedia('(min-width: 840px)');
function defaultNavbarPosition(): NavbarEdge {
  const style = document.documentElement.dataset.style;
  if (style === 'material') return materialRail.matches ? 'left' : 'bottom';
  if (!desktopQuery.matches || style === 'glass') return 'bottom';
  return style === 'discord' ? 'left' : 'top';
}
const currentNavbarPosition = (): NavbarEdge =>
  stored('catalog-navbar-position', ['top', 'bottom', 'left', 'right'], defaultNavbarPosition());

function applyNavbarPosition(position: NavbarEdge): void {
  if (position === 'bottom') delete document.documentElement.dataset.navbarPosition;
  else document.documentElement.dataset.navbarPosition = position;
  requestAnimationFrame(refreshSectionOverflow);
  for (const [element, navbar] of navbars) {
    if (useGlassBar(element) === Boolean(navbar.setTransparency)) continue;
    const source = navbarSources.get(element);
    if (!source) continue;
    navbar.destroy();
    navbars.delete(element);
    element.replaceWith(source.cloneNode(true));
  }
  if (floatingNav) mountNavbars(floatingNav);
}

function syncCatalogView(): void {
  const controls = document.querySelector<HTMLElement>('[data-catalog-view-controls]');
  if (!controls) return;
  const { catalogResultView = 'cards', catalogGridColumns = 'auto' } = document.documentElement.dataset;
  controls.querySelector<HTMLSelectElement>('#catalog-result-view')!.value = catalogResultView;
  controls.querySelector<HTMLSelectElement>('#catalog-grid-columns')!.value = catalogGridColumns;
  controls.querySelector<HTMLElement>('[data-catalog-column-control]')!.hidden =
    catalogResultView === 'list' || catalogResultView === 'strips';
  controls.hidden = false;
}

const healthSignalOff = (name: string): boolean =>
  document.cookie.split(';').some(cookie => cookie.trim() === `catalog-health-${name}=off`);

function recordTheme(url: string | undefined, theme: string): void {
  if (url && !healthSignalOff('views')) {
    void fetch(url, {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theme }),
    }).catch(() => { /* Theme preferences are saved locally even when offline. */ });
  }
}

function syncDesignControls(): void {
  const root = document.documentElement;
  for (const input of document.querySelectorAll<HTMLInputElement>('[data-design-switch]')) {
    input.checked = root.hasAttribute('data-' + input.name);
  }
  const style = root.dataset.style ?? 'default';
  for (const select of document.querySelectorAll<HTMLSelectElement>('[data-quick-style]')) {
    select.value = style;
    if (select.selectedIndex < 0) select.value = '';
  }
  for (const options of document.querySelectorAll<HTMLElement>('[data-quick-options]')) {
    options.hidden = options.dataset.quickOptions !== style;
  }
  const slider = document.querySelector<HTMLInputElement>('#glass-tint');
  if (!slider) return;
  slider.value = root.style.getPropertyValue('--tint').replace('%', '') || '45';
  document.querySelector<HTMLOutputElement>('#glass-percent')!.value = slider.value + '%';
  for (const radio of document.querySelectorAll<HTMLInputElement>('[name=catalog-material]')) {
    radio.checked = radio.value === (root.dataset.material ?? 'iris');
  }
  document.querySelector<HTMLInputElement>('[name=catalog-custom]')!.value = choiceValue('catalog-custom') || '#6045ba';
}

document.addEventListener('input', event => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  const root = document.documentElement;
  if (input.name === 'catalog-font-size' && input.type === 'range') {
    const size = textSizes(input)[input.valueAsNumber]?.[0] ?? 'default';
    saveChoice(input.name, size, 'default');
    if (size === 'default') delete root.dataset.catalogFontSize;
    else root.dataset.catalogFontSize = size;
    for (const navbar of navbars.values()) navbar.sync();
    syncTextSize(size);
    return;
  }
  if (input.matches('[data-design-switch]') && designSwitchKeys.includes(input.name)) {
    root.toggleAttribute('data-' + input.name, input.checked);
    if (input.name === 'catalog-section-navbar-bottom') refreshSectionOverflow();
    saveChoice(input.name, input.checked ? 'on' : '', '');
    syncDesignControls();
  }
  if (input.name === 'catalog-glass') {
    root.style.setProperty('--tint', input.value + '%');
    for (const navbar of navbars.values()) navbar.setTransparency?.(100 - input.valueAsNumber);
    document.querySelector<HTMLOutputElement>('#glass-percent')!.value = input.value + '%';
    saveChoice(input.name, input.value, '45');
  }
  if (input.name === 'catalog-material' || input.name === 'catalog-custom') {
    const color = input.name === 'catalog-custom' ? 'custom' : input.value;
    if (color === 'custom') saveChoice(input.name, input.value, '#6045ba');
    saveChoice('catalog-material', color, 'iris');
    document.dispatchEvent(new CustomEvent('shelf-design', { detail: [
      color, choiceValue('catalog-custom') || '#6045ba', document.querySelector<HTMLInputElement>('#glass-tint')!.value,
    ] }));
    syncDesignControls();
  }
});

function textSizes(input: HTMLInputElement): [string, string][] {
  const picker = input.closest<HTMLElement>('[data-text-sizes]');
  const values = picker?.dataset.textSizes?.split(' ') ?? [];
  const labels = picker?.dataset.textSizeLabels?.split('|') ?? [];
  return values.map((value, index) => [value, labels[index] ?? value]);
}

function syncTextSize(size: string): void {
  for (const input of document.querySelectorAll<HTMLInputElement>('input[type=range][name="catalog-font-size"]')) {
    const sizes = textSizes(input);
    const index = Math.max(0, sizes.findIndex(([value]) => value === size));
    const label = sizes[index]?.[1] ?? 'Default';
    input.value = String(index);
    input.setAttribute('aria-valuetext', label);
    const picker = input.closest<HTMLElement>('[data-text-sizes]');
    const output = picker?.querySelector<HTMLOutputElement>('[data-text-size-label]');
    if (output) output.value = label;
    const sample = picker?.querySelector<HTMLElement>('[data-sample-size]');
    if (sample) sample.dataset.sampleSize = sizes[index]?.[0] ?? 'default';
  }
}

function syncThemeControl(): void {
  syncCatalogView();
  const { catalogFont = 'default', catalogFontSize = 'default' } = document.documentElement.dataset;
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-font"]')) {
    radio.checked = radio.value === catalogFont;
  }
  syncTextSize(catalogFontSize);
  const accent = currentAccent();
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-accent"]')) radio.checked = radio.value.toLowerCase() === accent;
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-mode"]')) radio.checked = radio.value === currentMode();
  const style = document.documentElement.dataset.style ?? 'default';
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-style"]')) radio.checked = radio.value === style;
  syncDesignControls();
  const gradient = document.querySelector<HTMLInputElement>('input[name="catalog-style-gradient"]');
  if (gradient) gradient.checked = document.documentElement.hasAttribute('data-style-gradient');
  const navbarSticky = document.querySelector<HTMLInputElement>('input[name="catalog-navbar-sticky"]');
  if (navbarSticky) navbarSticky.checked = document.documentElement.dataset.navbarSticky !== 'off';
  const position = currentNavbarPosition();
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-navbar-position"]')) {
    radio.checked = radio.value === position;
  }
  const corners = document.documentElement.dataset.corners ?? 'default';
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-corners"]')) {
    radio.checked = radio.value === corners;
  }
  const borders = document.documentElement.dataset.borders ?? 'subtle';
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-borders"]')) {
    radio.checked = radio.value === borders;
  }
  const startTab = document.querySelector<HTMLSelectElement>('#catalog-start-tab');
  if (startTab) startTab.value = stored('catalog-start-tab', Array.from(startTab.options, option => option.value), 'home');
  const shadow = document.querySelector<HTMLSelectElement>('#catalog-shadow');
  if (shadow) shadow.value = document.documentElement.dataset.shadow ?? 'default';
  const colorAccents = document.querySelector<HTMLInputElement>('input[name="catalog-color-accents"]');
  if (colorAccents) colorAccents.checked = document.documentElement.dataset.colorAccents !== 'off';
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const timestamp = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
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
    time.title = timestamp.format(date);
  }
}

function saveChoice(key: string, value: string, fallback: string): void {
  if (document.querySelector('.appearance-page') && appearanceKeys.has(key)) {
    const next = value === fallback ? null : value;
    let saved: string | null = null;
    try { saved = window.shelfChoice(key); } catch { /* Storage is unavailable. */ }
    if (saved === next) pendingAppearance.delete(key);
    else pendingAppearance.set(key, next);
    updateAppearanceApply();
    return;
  }
  try {
    savePreference(key, value === fallback ? null : value);
  } catch { /* The choice still applies to this page. */ }
}

colorScheme.addEventListener('change', applyTheme);
// Changing a filter, tab or sort keeps your place in the list.
const keepsPosition = (): boolean => true;

const sideNavbar = (): boolean => ['left', 'right'].includes(document.documentElement.dataset.navbarPosition ?? '');
let topShown = false;
function updateTopButton(force = false): void {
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
function changeStyle(style: string, url?: string): void {
  const previous = choiceValue('catalog-style') ?? 'default';
  saveChoice('catalog-style', style, 'default');
  if (url && style !== previous && (choiceValue('catalog-style') ?? 'default') === style) recordTheme(url, style);
  void smoothly(() => {
    if (style !== 'default') document.documentElement.dataset.style = style;
    else delete document.documentElement.dataset.style;
    applyAccent();
    applyNavbarPosition(currentNavbarPosition());
    for (const [element, navbar] of navbars) {
      applyPhoneCaps(element);
      navbar.setOverflow(!sideNavbar());
      navbar.sync();
    }
    syncThemeControl();
  });
}

document.addEventListener('change', event => {
  const target = event.target;
  if (target instanceof HTMLSelectElement && target.matches('[data-quick-style]')) {
    changeStyle(target.value, target.dataset.themeUrl);
    return;
  }
  if (target instanceof HTMLSelectElement && ['catalog-result-view', 'catalog-grid-columns'].includes(target.name)) {
    const isView = target.name === 'catalog-result-view';
    const fallback = isView ? 'cards' : 'auto';
    const setting = isView ? 'catalogResultView' : 'catalogGridColumns';
    const root = document.documentElement;
    saveChoice(target.name, target.value, fallback);
    if (target.value === fallback) delete root.dataset[setting];
    else root.dataset[setting] = target.value;
    syncCatalogView();
    return;
  }
  if (target instanceof HTMLSelectElement && target.name === 'catalog-start-tab') {
    saveChoice('catalog-start-tab', target.value, 'home');
    return;
  }
  if (target instanceof HTMLSelectElement && target.name === 'catalog-shadow') {
    saveChoice('catalog-shadow', target.value, 'default');
    if (['off', 'soft', 'strong'].includes(target.value)) document.documentElement.dataset.shadow = target.value;
    else delete document.documentElement.dataset.shadow;
    return;
  }
  if (target instanceof HTMLInputElement && target.checked && target.name === 'catalog-font') {
    const root = document.documentElement;
    saveChoice(target.name, target.value, 'default');
    if (target.value === 'default') delete root.dataset.catalogFont;
    else root.dataset.catalogFont = target.value;
    for (const navbar of navbars.values()) navbar.sync();
    syncThemeControl();
    return;
  }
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
  if (target instanceof HTMLInputElement && target.name === 'catalog-color-accents') {
    saveChoice('catalog-color-accents', target.checked ? 'on' : 'off', 'on');
    if (target.checked) delete document.documentElement.dataset.colorAccents;
    else document.documentElement.dataset.colorAccents = 'off';
    return;
  }
  if (target instanceof HTMLInputElement && target.name === 'catalog-navbar-sticky') {
    saveChoice('catalog-navbar-sticky', target.checked ? 'on' : 'off', 'on');
    if (target.checked) delete document.documentElement.dataset.navbarSticky;
    else document.documentElement.dataset.navbarSticky = 'off';
    return;
  }
  if (!(target instanceof HTMLInputElement) || target.type !== 'radio') return;
  if (target.name === 'catalog-navbar-position') {
    const pos = target.value as NavbarEdge;
    saveChoice('catalog-navbar-position', pos, '');
    applyNavbarPosition(pos);
    for (const [element, navbar] of navbars) {
      applyPhoneCaps(element);
      navbar.setOverflow(!sideNavbar());
      navbar.sync();
    }
    return;
  }
  if (target.name === 'catalog-corners') {
    saveChoice('catalog-corners', target.value, 'default');
    if (['square', 'sharp', 'round', 'extra'].includes(target.value)) document.documentElement.dataset.corners = target.value;
    else delete document.documentElement.dataset.corners;
    return;
  }
  if (target.name === 'catalog-borders') {
    saveChoice('catalog-borders', target.value, 'subtle');
    if (['off', 'subtle', 'crisp', 'bold', 'accent'].includes(target.value)) document.documentElement.dataset.borders = target.value;
    else delete document.documentElement.dataset.borders;
    return;
  }
  if (target.name === 'catalog-style') return changeStyle(target.value);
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
    const opener = document.querySelector<HTMLAnchorElement>('#open-catalog-filters');
    if (opener && !opener.hidden) {
      opener.click();
      if (opener.getAttribute('aria-expanded') === 'true') opener.scrollIntoView({ block: 'center' });
    }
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
  try { order = JSON.parse(window.shelfChoice(`catalog-navbar-order-${key}`) ?? 'null'); }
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
      if (navbarPlacement(section.dataset.navbarKey ?? '', item.dataset.catalogDestination ?? '') === 'hidden') item.remove();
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

const sectionOverflow = new WeakMap<Element, () => void>();

function refreshSectionOverflow(): void {
  for (const row of document.querySelectorAll('.section-tabs__scroll')) sectionOverflow.get(row)?.();
}

window.addEventListener('resize', refreshSectionOverflow);
document.fonts.addEventListener('loadingdone', refreshSectionOverflow);

function initializeSectionTabs(root: ParentNode): void {
  for (const nav of root.querySelectorAll<HTMLElement>('.section-tabs:not([data-section-tabs-ready])')) {
    nav.dataset.sectionTabsReady = '';
    const scroll = nav.querySelector<HTMLElement>('.section-tabs__scroll')!;
    const group = scroll.querySelector<HTMLElement>('[data-navbar-key]')!;
    const key = group.dataset.navbarKey!;
    const links = [...group.querySelectorAll<HTMLAnchorElement>(':scope > a[data-catalog-destination]')];
    const identify = (link: HTMLAnchorElement) => link.dataset.catalogDestination!;
    const more = nav.querySelector<HTMLDetailsElement>('.section-tabs__more');
    const menu = more?.querySelector<HTMLElement>('.section-tabs__menu');
    if (menu && more) more.addEventListener('toggle', () => {
      if (more.open) revealContent(menu);
    });
    const overflowLinks = new Map<HTMLAnchorElement, HTMLAnchorElement>();
    let hasMenuPlacement = false;
    for (const link of orderedItems(links, key, identify)) {
      const placement = navbarPlacement(key, identify(link));
      if (placement === 'hidden') {
        link.remove();
        continue;
      }
      if (!menu || !more) {
        group.append(link);
      } else if (placement === 'more') {
        hasMenuPlacement = true;
        menu.append(link);
      } else {
        group.append(link);
        const copy = link.cloneNode(true) as HTMLAnchorElement;
        overflowLinks.set(link, copy);
        menu.append(copy);
      }
    }
    if (more && menu) {
      const summary = more.querySelector('summary')!;
      const RANK: Record<string, number> = { high: 0, medium: 1, low: 2 };
      // Every page of the section shows the same leading tabs. The current tab gets no special
      // place: when it lands in More, More takes its name instead.
      const fit = (): void => {
        const tabs = [...overflowLinks.keys()];
        for (const tab of tabs) tab.hidden = false;
        const gap = parseFloat(getComputedStyle(nav).columnGap) || 0;
        const fullWidth = scroll.clientWidth + (more.hidden ? 0 : more.offsetWidth + gap);
        const needsMore = hasMenuPlacement || scroll.scrollWidth > fullWidth + 1;
        more.hidden = !needsMore;
        if (!needsMore) {
          more.open = false;
          return;
        }
        const tabGap = parseFloat(getComputedStyle(group).columnGap) || 0;
        const scrollStyle = getComputedStyle(scroll);
        let available = scroll.clientWidth - parseFloat(scrollStyle.paddingLeft) - parseFloat(scrollStyle.paddingRight) + tabGap;
        const ranked = tabs.map((tab, order) => ({
          tab, order, width: tab.getBoundingClientRect().width + tabGap,
          rank: navbarPlacement(key, identify(tab)) === 'bar' ? -1 : RANK[tab.dataset.navbarPriority ?? ''] ?? 0,
        })).sort((a, b) => a.rank - b.rank || a.order - b.order);
        let full = false;
        for (const { tab, width } of ranked) {
          full ||= width > available + .5;
          tab.hidden = full;
          if (!full) available -= width;
        }
      };
      const syncOverflow = (): void => {
        const focused = document.activeElement;
        summary.textContent = 'More';
        summary.removeAttribute('data-current');
        fit();
        const copies = new Set(overflowLinks.values());
        // The current tab is in More either because it didn't fit or because it was placed there.
        const placed = [...overflowLinks.keys()].find(tab => tab.hidden && tab.hasAttribute('aria-current'))
          ?? [...menu.querySelectorAll<HTMLAnchorElement>(':scope > a[aria-current]')].find(link => !copies.has(link));
        if (placed && !more.hidden) {
          summary.textContent = placed.querySelector('[data-navbar-label]')?.textContent?.trim() || 'More';
          summary.setAttribute('data-current', '');
          fit();
        }
        for (const [tab, copy] of overflowLinks) {
          copy.hidden = !tab.hidden;
          if (focused === tab && tab.hidden) summary.focus({ preventScroll: true });
          if (focused === copy && copy.hidden) tab.focus({ preventScroll: true });
        }
      };
      sectionOverflow.set(scroll, syncOverflow);
      syncOverflow();
    }
    nav.hidden = !group.childElementCount && (!more || more.hidden);
    const active = group.querySelector<HTMLElement>('[aria-current]');
    if (active) {
      const viewport = scroll.getBoundingClientRect();
      const bounds = active.getBoundingClientRect();
      if (bounds.left < viewport.left) scroll.scrollBy({ left: bounds.left - viewport.left - 4 });
      else if (bounds.right > viewport.right) scroll.scrollBy({ left: bounds.right - viewport.right + 4 });
    }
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
        navbar.update(replacement);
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
materialRail.addEventListener('change', () => {
  if (document.documentElement.dataset.style === 'material') refreshNavbarLayout();
});
phone.addEventListener('change', refreshNavbarLayout);
function refreshNavbarLayout(): void {
  const pos = currentNavbarPosition();
  applyNavbarPosition(pos);
  syncThemeControl();
  for (const [element, navbar] of navbars) {
    applyPhoneCaps(element);
    navbar.setOverflow(!sideNavbar());
    navbar.sync();
  }
}

function useGlassBar(element: HTMLElement): boolean {
  return document.documentElement.dataset.style === 'glass' && !sideNavbar()
    && element.parentElement === floatingNav;
}

function mountGlassBar(element: HTMLElement): ShelfNavbar {
  if (!document.getElementById('glass-navbar-css')) {
    const style = document.createElement('style');
    style.id = 'glass-navbar-css';
    style.textContent = navbarCss;
    document.head.append(style);
  }
  // One continuous lens across Shelf's independently reorderable groups.
  let pinned = 0, total = 0;
  function flatten(bar: HTMLElement): void {
    bar.classList.remove('shelf-nav');
    bar.classList.add('shelf-nav--ready');
    const items = bar.querySelectorAll('a,button');
    // The glass lens only recognizes aria-current="page".
    for (const item of items) {
      if (item.getAttribute('aria-current') === 'location') item.setAttribute('aria-current', 'page');
    }
    total = items.length;
    pinned = bar.querySelectorAll('[data-navbar-overflow="never"]').length;
    bar.replaceChildren(...items);
  }
  flatten(element);
  const primary = element.classList.contains('site-navbar');
  const navbar = mountLiquidGlassNavbar(element, {
    layout: 'row', equalWidth: true, equalWidthOverflow: 'truncate',
    contrast: { glow: false, halo: false },
    transparency: 100 - parseFloat(document.documentElement.style.getPropertyValue('--tint') || '45'),
    colors: { selected: 'var(--accent)', unselected: 'var(--text)' },
    overflow: { maxVisible: width => {
      const slots = Math.floor((width - 20) / (primary ? 60 : 70));
      return Math.max(1, slots - pinned - Number(total > slots));
    } },
  });
  return {
    sync: () => navbar.sync(),
    // The glass bar moves its own selection on tap.
    select() {},
    update(next) { flatten(next); navbar.update(next); },
    setTransparency: value => navbar.setTransparency(value),
    setOverflow() { navbar.sync(); },
    setItemHidden(item, hidden) {
      if (item instanceof HTMLAnchorElement || item instanceof HTMLButtonElement) navbar.setItemHidden(item, hidden);
    },
    destroy: () => navbar.destroy(),
  };
}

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
    let navbar: ShelfNavbar;
    if (useGlassBar(element)) {
      navbar = mountGlassBar(element);
    } else if (element.hasAttribute('data-settings-nav')) {
      navbar = mountShelfNavbar(element, { overflow: false });
    } else {
      applyPhoneCaps(element);
      navbar = mountShelfNavbar(element, {
        overflow: !sideNavbar(),
      });
    }
    navbars.set(element, navbar);
  }
  updateTopButton(true);
}

if (floatingNav) {
  let stableNavHeight = 0;
  new ResizeObserver(() => {
    const h = floatingNav.offsetHeight;
    if (h <= 0) return;
    if (h !== stableNavHeight) {
      const first = stableNavHeight === 0;
      stableNavHeight = h;
      const space = h + 18;
      const defaultSpace = 76;
      if (!first || Math.abs(space - defaultSpace) > 4) {
        document.documentElement.style.setProperty('--catalog-navigation-space', `${space}px`);
      }
    }
  }).observe(floatingNav);
}

let pageListeners: AbortController | undefined;
async function featureSheets(): Promise<typeof import('./feature-sheet.js')> {
  const url = document.querySelector<HTMLElement>('[data-feature-sheet]')?.dataset.featureSheet;
  if (!url) throw new Error('Feature sheet module unavailable');
  return import(url);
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

let filtersExpanded: boolean | undefined;

function initializeHomeRecommendations(): void {
  const tagline = document.querySelector<HTMLElement>('[data-home-tagline]');
  const pills = document.querySelector('[data-home-pills]');
  if (!tagline || !pills || tagline.dataset.homeTopicSelected) return;
  const topics = Array.from(document.querySelectorAll<HTMLTemplateElement>('template[data-home-topic]'));
  if (!topics.length) return;

  const key = 'shelf-home-topic';
  let previous: string | null = null;
  try { previous = sessionStorage.getItem(key); } catch { /* Storage is optional. */ }
  const choices = topics.length > 1 ? topics.filter(topic => topic.dataset.homeTopic !== previous) : topics;
  const topic = choices[Math.floor(Math.random() * choices.length)];
  if (!topic?.dataset.homeTopic) return;

  const pick = <T>(items: T[]): T | undefined => items[Math.floor(Math.random() * items.length)];
  const links = (source: HTMLTemplateElement): HTMLAnchorElement[] =>
    Array.from(source.content.querySelectorAll<HTMLAnchorElement>('a[href]'));
  const selected: HTMLAnchorElement[] = [];
  const related = pick(links(topic));
  if (related) selected.push(related);

  const otherTopics = topics.filter(source => source !== topic);
  const repositoryKey = 'shelf-home-repository';
  let suggestedPair: string[] = [];
  try {
    const pool: Array<{ repo: string; href: string; packages: boolean }> = JSON.parse(
      document.querySelector('[data-home-repositories]')?.textContent ?? '[]'
    );
    let lastRepository: string | null = null;
    try { lastRepository = sessionStorage.getItem(repositoryKey); } catch { /* Optional storage. */ }
    const repository = pick(pool.length > 1 ? pool.filter(row => row.repo !== lastRepository) : pool);
    if (repository) {
      const other = pick(pool.filter(row => row.repo !== repository.repo));
      if (other) suggestedPair = [repository.repo, other.repo];
      const tabs = [
        ['', 'book-open', ''],
        ['commits', 'git-commit', 'Commits'],
        ['health', 'heart-pulse', 'Health'],
        ['issues', 'activity', 'Issues'],
      ];
      if (repository.packages) tabs.push(['packages', 'package', 'Packages']);
      const [tab, icon, label] = pick(tabs) ?? tabs[0];
      const link = document.createElement('a');
      link.className = 'shelf-home__pill';
      link.href = repository.href + (tab ? `/${tab}` : '');
      link.dataset.repositoryPill = '';
      const image = document.createElement('span');
      image.dataset.icon = icon;
      image.setAttribute('aria-hidden', 'true');
      link.append(image, repository.repo + (label ? ` · ${label}` : ''));
      selected.push(link);
      try { sessionStorage.setItem(repositoryKey, repository.repo); } catch { /* Optional storage. */ }
    }
  } catch { /* The other discovery links work if the repository pool is unavailable. */ }

  while (selected.length < 3) {
    const candidates = otherTopics
      .filter(source => !selected.some(link => source.content.contains(link)))
      .flatMap(links)
      .filter(link => !selected.some(existing => existing.getAttribute('href') === link.getAttribute('href')));
    const suggestion = pick(candidates);
    if (!suggestion) break;
    selected.push(suggestion);
  }

  for (let index = selected.length - 1; index > 0; index--) {
    const next = Math.floor(Math.random() * (index + 1));
    [selected[index], selected[next]] = [selected[next], selected[index]];
  }

  tagline.textContent = topic.dataset.homeTopic;
  tagline.dataset.homeTopicSelected = 'true';
  pills.replaceChildren(...selected.map(link => {
    const pill = link.cloneNode(true) as HTMLAnchorElement;
    if (pill.hasAttribute('data-home-compare-pill') && suggestedPair.length === 2) {
      const url = new URL(pill.getAttribute('href') ?? '', location.href);
      url.search = comparisonQuery(suggestedPair);
      pill.href = url.href;
    }
    return pill;
  }));
  renderIcons(pills);
  try { sessionStorage.setItem(key, topic.dataset.homeTopic); } catch { /* Storage is optional. */ }
}

function appearanceTabs(signal: AbortSignal): void {
  const tabs = document.querySelector<HTMLElement>('.appearance-page [role=tablist]');
  if (!tabs) return;
  const buttons = [...tabs.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const preview = document.querySelector<HTMLDetailsElement>('.appearance-preview');
  if (preview) preview.open = matchMedia('(min-width: 1000px)').matches;
  const activate = (tab: HTMLButtonElement, animate: boolean) => {
    for (const button of buttons) {
      const current = button === tab;
      button.setAttribute('aria-selected', String(current));
      button.tabIndex = current ? 0 : -1;
      const panel = document.getElementById(button.getAttribute('aria-controls')!)!;
      panel.hidden = !current;
      if (current && animate) revealContent(panel);
    }
  };
  tabs.hidden = false;
  activate(buttons.find(button => button.getAttribute('aria-controls') === location.hash.slice(1)) ?? buttons[0], false);
  for (const [i, button] of buttons.entries()) {
    button.addEventListener('click', () => activate(button, button.tabIndex !== 0), { signal });
    button.addEventListener('keydown', e => {
      const next = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: buttons.length - 1 } as Record<string, number>)[e.key];
      if (next === undefined) return;
      e.preventDefault();
      const target = buttons[(next + buttons.length) % buttons.length];
      target.focus();
      activate(target, true);
    }, { signal });
  }
}

function initializePage(): void {
  pageListeners?.abort();
  const listeners = new AbortController();
  pageListeners = listeners;
  initializeHomeRecommendations();
  initializeComparison(listeners.signal);
  const homeSearch = document.querySelector<HTMLInputElement>('[data-open-repository]');
  if (homeSearch) {
    initializeRepositorySearch(homeSearch, listeners.signal, match => {
      void visit(new URL(match.href, location.href), 'push');
    });
  }
  const sharingPicker = document.querySelector<HTMLElement>('[data-sharing-picker]');
  const sharingSearch = sharingPicker?.querySelector<HTMLInputElement>('input');
  const sharingNative = document.querySelector<HTMLElement>('[data-sharing-native]');
  const sharingSelect = sharingNative?.querySelector<HTMLSelectElement>('select');
  if (sharingPicker && sharingSearch && sharingNative && sharingSelect) {
    sharingPicker.hidden = false;
    sharingNative.hidden = true;
    sharingSearch.addEventListener('focus', () => sharingSearch.select(), { signal: listeners.signal });
    initializeRepositorySearch(sharingSearch, listeners.signal, match => {
      const id = String(match.id);
      if (!Array.from(sharingSelect.options).some(option => option.value === id)) return;
      sharingSearch.value = match.repo;
      sharingSelect.value = id;
      sharingSelect.form?.requestSubmit();
    });
  }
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
  // On a swap the outgoing floating navbar is still connected. Its replacement
  // is hydrated by updateBar, so leave the existing icons and lens alone.
  const content = navbars.size ? document.querySelector('main') ?? document : document;
  const actions = content.querySelector<HTMLTemplateElement>('template[data-material-actions]');
  const header = content.querySelector<HTMLElement>('main > :is(.material-only-header,.site-header:not(.gf-head)), .settings-workspace__body > .site-header');
  if (actions && header) {
    header.classList.add('material-header');
    if (actions.content.querySelector('.material-back')) header.prepend(actions.content);
    else header.append(actions.content);
    actions.remove();
  }
  if (header?.classList.contains('material-header')) {
    const main = header.closest('main');
    const syncHeaderHeight = () => main?.style.setProperty('--section-header-height', `${header.offsetHeight}px`);
    syncHeaderHeight();
    const observer = new ResizeObserver(syncHeaderHeight);
    observer.observe(header);
    listeners.signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  }
  header?.querySelector('.material-refresh')?.addEventListener('click', () => location.reload(), { signal: listeners.signal });
  initializeSectionTabs(content);
  content.addEventListener('keydown', event => {
    if (!(event instanceof KeyboardEvent) || event.key !== 'Escape' || !(event.target instanceof Element)) return;
    const more = event.target.closest<HTMLDetailsElement>('.section-tabs__more[open]');
    if (!more) return;
    event.preventDefault();
    more.open = false;
    more.querySelector('summary')?.focus();
  }, { signal: listeners.signal });
  renderIcons(content);
  loadSupportCard(content);
  if (content.querySelector('[data-feature-sheet]')) {
    const { signal } = listeners;
    void featureSheets().then(module => {
      if (!signal.aborted) module.initializeFeatureSheet(signal, renderIcons);
    }).catch(console.error);
  }
  mountNavbars(document);
  document.querySelector<HTMLButtonElement>('.shelf-home__updates')?.removeAttribute('hidden');
  configureSync(listeners.signal);
  configureNavbarOrder(listeners.signal);
  syncThemeControl();
  renderRelativeTimes();
  document.querySelector('.appearance-page')?.addEventListener('change', () => {
    queueMicrotask(updateAppearanceApply);
  }, { signal: listeners.signal });
  const applyAppearance = document.querySelector<HTMLButtonElement>('[data-appearance-apply]');
  updateAppearanceApply();
  applyAppearance?.addEventListener('click', () => {
    try {
      for (const [key, value] of pendingAppearance) {
        savePreference(key, value);
      }
      const theme = pendingAppearance.get('catalog-style');
      pendingAppearance.clear();
      if (theme !== undefined) recordTheme(applyAppearance.dataset.themeUrl, theme ?? 'default');
      updateAppearanceApply();
      const status = document.querySelector<HTMLElement>('[data-appearance-status]');
      if (status) {
        status.textContent = 'Changes applied';
        status.hidden = false;
        window.setTimeout(() => { status.hidden = true; }, 3000);
      }
    } catch {
      const status = document.querySelector<HTMLElement>('[data-appearance-status]');
      if (status) {
        status.textContent = 'Settings could not be saved in this browser.';
        status.hidden = false;
      }
    }
  }, { signal: listeners.signal });
  const resetAppearance = document.querySelector<HTMLButtonElement>('[data-appearance-reset]');
  resetAppearance?.addEventListener('click', () => {
    for (const key of [
      'discord-libraries-mode',
      'discord-libraries-accent',
      'catalog-style',
      'catalog-style-gradient',
      ...designSwitchKeys,
      'catalog-glass',
      'catalog-material',
      'catalog-custom',
      'catalog-font',
      'catalog-font-size',
      'catalog-corners',
      'catalog-borders',
      'catalog-shadow',
      'catalog-start-tab',
      'catalog-color-accents',
      'catalog-navbar-position',
      'catalog-navbar-sticky',
    ]) {
      saveChoice(key, '', '');
    }
    const root = document.documentElement;
    delete root.dataset.theme;
    delete root.dataset.catalogFont;
    delete root.dataset.catalogFontSize;
    delete root.dataset.style;
    document.dispatchEvent(new CustomEvent('shelf-design', { detail: ['iris', '#6045ba', 45] }));
    delete root.dataset.corners;
    delete root.dataset.borders;
    delete root.dataset.shadow;
    delete root.dataset.colorAccents;
    root.removeAttribute('data-style-gradient');
    for (const key of designSwitchKeys) root.removeAttribute('data-' + key);
    delete root.dataset.navbarSticky;
    applyNavbarPosition(defaultNavbarPosition());
    applyTheme();
    for (const [element, navbar] of navbars) {
      applyPhoneCaps(element);
      navbar.setOverflow(!sideNavbar());
      navbar.sync();
    }
    syncThemeControl();
    springSwitches();
    for (const group of document.querySelectorAll('.appearance-page .segmented')) group.dispatchEvent(new Event('change'));
    updateAppearanceApply();
  }, { signal: listeners.signal });
  appearanceTabs(listeners.signal);
  springSwitches();
  springSegmented(listeners.signal);
  const panel = document.getElementById('catalog-filters');
  const opener = document.getElementById('open-catalog-filters');

  if (panel && opener) {
    const options = { signal: listeners.signal };
    const sidebar = matchMedia('(min-width: 1100px)');
    let closeFilters: (() => void) | undefined;
    const setOpen = (open: boolean): void => {
      if (closeFilters) {
        if (!open) closeFilters();
        return;
      }
      panel.hidden = !open;
      if (open && phone.matches) {
        panel.scrollTop = 0;
        closeFilters = presentSheet(panel, 'Filters', listeners.signal, () => {
          closeFilters = undefined;
          setOpen(!phone.matches && (filtersExpanded ?? sidebar.matches));
          panel.querySelector('form')?.reset();
          if (score && slider) slider.value = score.value || '0';
          panel.querySelector('select[name="activity"]')?.dispatchEvent(new Event('change'));
        });
      }
      opener.setAttribute('aria-expanded', String(open));
    };
    panel.dataset.filterEnhanced = '';
    setOpen(location.hash === '#catalog-filters' || (!phone.matches && (filtersExpanded ?? sidebar.matches)));
    opener.addEventListener('click', event => {
      event.preventDefault();
      if (phone.matches) { setOpen(true); return; }
      filtersExpanded = panel.hidden === true;
      setOpen(filtersExpanded);
    }, options);
    const dismiss = (restoreFocus = false): void => {
      filtersExpanded = false;
      setOpen(false);
      if (restoreFocus) opener.focus();
    };
    document.addEventListener('click', event => {
      if (closeFilters || sidebar.matches || panel.hidden || !(event.target instanceof Node)) return;
      if (!panel.contains(event.target) && !opener.contains(event.target)) dismiss();
    }, options);
    document.addEventListener('keydown', event => {
      if (closeFilters || event.key !== 'Escape' || panel.hidden) return;
      if (!panel.contains(document.activeElement) && document.activeElement !== opener) return;
      event.preventDefault();
      dismiss(true);
    }, options);
    phone.addEventListener('change', () => {
      if (closeFilters) closeFilters();
      else setOpen(!phone.matches && (filtersExpanded ?? sidebar.matches));
    }, options);
    sidebar.addEventListener('change', () => {
      if (filtersExpanded === undefined) setOpen(sidebar.matches);
    }, options);

    const activity = panel.querySelector<HTMLSelectElement>('select[name="activity"]');
    const customWindow = panel.querySelector<HTMLElement>('[data-custom-push-window]');
    const days = customWindow?.querySelector('input');
    if (activity && customWindow && days) {
      const syncWindow = (): void => {
        const custom = activity.value === '-2';
        customWindow.hidden = !custom;
        days.disabled = !custom;
        days.required = custom;
      };
      activity.addEventListener('change', syncWindow, options);
      syncWindow();
    }

    const score = panel.querySelector<HTMLInputElement>('#catalog-min-health');
    const slider = panel.querySelector<HTMLInputElement>('#catalog-min-health-range');
    if (score && slider) {
      slider.hidden = false;
      slider.addEventListener('input', () => {
        score.value = slider.valueAsNumber === 0 ? '' : slider.value;
      }, options);
      score.addEventListener('input', () => { slider.value = score.value || '0'; }, options);
    }

    panel.querySelector('form')?.addEventListener('change', event => {
      if (closeFilters) return;
      const field = event.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement)) return;
      const form = field.form;
      if (form?.checkValidity()) form.requestSubmit();
    }, options);
  }

  const sort = document.querySelector<HTMLDetailsElement>('#catalog-sort');
  if (sort) {
    const options = { signal: listeners.signal };
    document.addEventListener('click', event => {
      if (event.target instanceof Node && !sort.contains(event.target)) sort.open = false;
    }, options);
    const sortForm = sort.querySelector('form');
    sort.querySelector('summary')?.addEventListener('click', event => {
      if (!phone.matches || !sortForm) return;
      event.preventDefault();
      sort.open = true;
      presentSheet(sortForm, 'Sort results', listeners.signal, () => { sort.open = false; sortForm.reset(); });
    }, options);
    sort.addEventListener('keydown', event => {
      if (phone.matches || event.key !== 'Escape' || !sort.open) return;
      event.preventDefault();
      sort.open = false;
      sort.querySelector('summary')?.focus();
    }, options);
  }

  const searchInput = document.querySelector<HTMLInputElement>('#catalog-search-input');
  const searchForm = searchInput?.form;
  if (searchInput && searchForm) {
    let pending: AbortController | undefined;
    let timer: number | undefined;
    let renderedQuery = searchInput.value.trim();

    const cancelSearch = (): void => {
      clearTimeout(timer);
      timer = undefined;
      pending?.abort();
      pending = undefined;
    };

    const runLiveSearch = async (query: string): Promise<void> => {
      timer = undefined;
      if (query === renderedQuery) return;

      const fields = new URLSearchParams();
      for (const [key, value] of new FormData(searchForm)) {
        if (typeof value !== 'string') continue;
        const clean = key === 'q' ? query : value;
        if (clean) fields.append(key, clean);
      }
      const url = new URL(searchForm.getAttribute('action') || location.href, location.href);
      url.search = fields.toString();

      const controller = new AbortController();
      pending = controller;
      const listing = document.querySelector<HTMLElement>('.catalog-listing');
      const finishProgress = startProgress();
      listing?.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'text/html' },
        });
        if (!response.ok || controller.signal.aborted) return;
        const html = await response.text();
        if (controller.signal.aborted) return;
        const parsed = new DOMParser().parseFromString(html, 'text/html');
        const incomingListing = parsed.querySelector<HTMLElement>('.catalog-listing');
        const currentListing = document.querySelector<HTMLElement>('.catalog-listing');
        if (!incomingListing || !currentListing) return;

        const nextListing = document.importNode(incomingListing, true);
        currentListing.replaceWith(nextListing);
        revealContent(nextListing);
        renderedQuery = query;
        const heading = document.querySelector('.catalog-title h1');
        const nextHeading = parsed.querySelector('.catalog-title h1');
        if (heading && nextHeading) heading.textContent = nextHeading.textContent;
        syncCatalogView();
        renderIcons(nextListing);

        if (document.documentElement.dataset.cardBanner !== 'off' && !('saveData' in document.documentElement.dataset)) {
          for (const template of nextListing.querySelectorAll<HTMLTemplateElement>('template[data-card-banner]')) {
            const frame = template.content.firstElementChild?.cloneNode(true);
            const image = frame instanceof HTMLElement ? frame.querySelector('img') : null;
            if (!(frame instanceof HTMLElement) || !image) continue;
            image.addEventListener('error', () => frame.remove(), { once: true });
            template.replaceWith(frame);
          }
        }
        for (const avatar of nextListing.querySelectorAll<HTMLImageElement>('.repo-avatar, .account-profile__avatar')) {
          const useFallback = (): void => {
            avatar.hidden = true;
            avatar.parentElement?.classList.remove('has-avatar');
          };
          avatar.addEventListener('error', useFallback, { once: true });
          if (avatar.complete && !avatar.naturalWidth) useFallback();
        }

        // Keep filter/sort forms and reset links in sync with the live search query.
        for (const syncForm of document.querySelectorAll<HTMLFormElement>('#catalog-query, .catalog-sort__menu')) {
          let hiddenQ = syncForm.querySelector<HTMLInputElement>('input[type="hidden"][name="q"]');
          if (query) {
            if (!hiddenQ) {
              hiddenQ = document.createElement('input');
              hiddenQ.type = 'hidden';
              hiddenQ.name = 'q';
              syncForm.prepend(hiddenQ);
            }
            hiddenQ.value = query;
          } else {
            hiddenQ?.remove();
          }
        }
        const incomingLinks = parsed.querySelector('.filter-panel__links');
        const currentLinks = document.querySelector('.filter-panel__links');
        if (incomingLinks && currentLinks) {
          currentLinks.replaceWith(document.importNode(incomingLinks, true));
        }

        const nextUrl = new URL(response.url || url.href);
        if (nextUrl.href !== location.href) {
          history.replaceState({ catalogVisit: true }, '', nextUrl);
        }
        renderedUrl = nextUrl;

        const announcement = document.querySelector<HTMLElement>('[data-catalog-announcement]');
        const summary = nextListing.querySelector('#results > p')?.textContent?.trim();
        if (announcement && summary) announcement.textContent = summary;
      } catch {
        // Explicit form submission still works if live search fails or is aborted.
      } finally {
        finishProgress();
        if (!pending || pending === controller) {
          pending = undefined;
          document.querySelector<HTMLElement>('.catalog-listing')?.removeAttribute('aria-busy');
        }
      }
    };

    const scheduleSearch = (delay: number): void => {
      cancelSearch();
      const query = searchInput.value.trim();
      if (delay) timer = window.setTimeout(() => void runLiveSearch(query), delay);
      else void runLiveSearch(query);
    };

    const options = { signal: listeners.signal };
    listeners.signal.addEventListener('abort', cancelSearch, { once: true });
    searchInput.addEventListener('input', event => {
      if (!(event instanceof InputEvent && event.isComposing)) scheduleSearch(160);
    }, options);
    searchInput.addEventListener('search', () => {
      scheduleSearch(0);
    }, options);
    searchForm.addEventListener('submit', () => {
      cancelSearch();
    }, options);
  }

  // Appearance switches are applied by the head script before first paint.
  for (const toggle of document.querySelectorAll<HTMLInputElement>('input[data-health-setting], input[data-card-setting]')) {
    const setting = toggle.dataset.healthSetting ? `health-${toggle.dataset.healthSetting}` : `card-${toggle.dataset.cardSetting}`;
    const key = `catalog-${setting}`;
    const attribute = `data-${setting}`;
    const defaultValue = toggle.dataset.healthDefault ?? toggle.dataset.cardDefault ?? 'on';
    try { toggle.checked = (window.shelfChoice(key) ?? defaultValue) === 'on'; } catch { /* Use the markup default. */ }
    toggle.addEventListener('change', () => {
      const value = toggle.checked ? 'on' : 'off';
      saveChoice(key, value, defaultValue);
      // The score gauge is on by default but styled through its attribute, so it always keeps one.
      if (value === defaultValue && setting !== 'health-score') document.documentElement.removeAttribute(attribute);
      else document.documentElement.setAttribute(attribute, value);
      if (setting === 'card-banner') showBanners();
    }, { signal: listeners.signal });
  }
  const root = document.documentElement;
  const newsTeaserShow = document.querySelector<HTMLInputElement>('#catalog-news-teaser-show');
  if (newsTeaserShow) {
    try { newsTeaserShow.checked = window.shelfChoice('catalog-news-teaser') !== 'off'; } catch { /* Use markup default. */ }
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
  const rememberScroll = document.querySelector<HTMLInputElement>('#catalog-remember-scroll');
  if (rememberScroll) {
    rememberScroll.checked = scrollRestoreEnabled();
    rememberScroll.addEventListener('change', () => {
      saveChoice('catalog-remember-scroll', rememberScroll.checked ? 'on' : 'off', 'on');
      if (!rememberScroll.checked) try { sessionStorage.removeItem(reloadPositionKey); } catch { /* Nothing saved. */ }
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
  const bannerPlacement = document.querySelector<HTMLSelectElement>('#catalog-banner-placement');
  if (bannerPlacement) {
    bannerPlacement.value = root.dataset.cardBannerPlacement ?? 'top-right';
    bannerPlacement.addEventListener('change', () => {
      const value = bannerPlacement.value;
      saveChoice('catalog-card-banner-placement', value, 'top-right');
      if (value === 'background' || value === 'above') root.dataset.cardBannerPlacement = value;
      else delete root.dataset.cardBannerPlacement;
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

  for (const banner of document.querySelectorAll<HTMLImageElement>('.banner-frame--page > .library-banner, .catalog-sharing__discord .gallery--banner')) {
    const hideBanner = (): void => { (banner.closest('.banner-frame--page') ?? banner).remove(); };
    banner.addEventListener('error', hideBanner, { once: true, signal: listeners.signal });
    if (banner.complete && !banner.naturalWidth) hideBanner();
  }

  for (const avatar of document.querySelectorAll<HTMLImageElement>('.repo-avatar, .account-profile__avatar')) {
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
function updateBar(selector: string, next: Document): void {
  if (!floatingNav) return;
  const current = floatingNav.querySelector<HTMLElement>(selector);
  const replacement = next.querySelector<HTMLElement>(`.catalog-floating-navigation ${selector}`);
  const instance = current ? navbars.get(current) : undefined;
  const sameShape = current && replacement && instance
    && current.hasAttribute('data-navbar-rows') === replacement.hasAttribute('data-navbar-rows')
    && current.dataset.navbarMoreLabel === replacement.dataset.navbarMoreLabel
    && current.hasAttribute('data-library-nav') === replacement.hasAttribute('data-library-nav')
    && current.hasAttribute('data-navbar-collapsible') === replacement.hasAttribute('data-navbar-collapsible');
  if (sameShape) {
    current.setAttribute('aria-label', replacement.getAttribute('aria-label') ?? '');
    renderIcons(replacement);
    navbarSources.set(current, replacement.cloneNode(true) as HTMLElement);
    applyNavbarOrder(replacement);
    applyPhoneCaps(replacement);
    // The incoming markup always has Top visible; carry over the live state so the update doesn't
    // briefly show it (which also pushes Filters into More and back).
    const top = replacement.querySelector<HTMLElement>('[data-scroll-top]');
    if (top) top.hidden = !topShown;
    instance.update(replacement);
    return;
  }
  if (current) {
    instance?.destroy();
    navbars.delete(current);
    current.remove();
  }
  if (replacement) {
    floatingNav.append(replacement);
    renderIcons(replacement);
    mountNavbars(floatingNav);
  }
}

function updateNavbars(next: Document): void {
  updateBar('[data-catalog-navbar]', next);
}

let pendingVisit: AbortController | undefined;
let pollId: number | undefined;
type PagePosition = { top: number; card?: { href: string; offset: number } };
const scrollHistory = new Map<string, PagePosition>();
let renderedUrl = new URL(location.href);
const catalogBase = (document.body.dataset.catalogBase ?? '/discord/libraries').replace(/\/+$/, '');
const isCatalogRoute = (pathname: string): boolean => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean !== catalogBase && !clean.startsWith(`${catalogBase}/`)) return false;
  const authRoute = clean.startsWith(`${catalogBase}/auth/`);
  return !authRoute && !clean.startsWith(`${catalogBase}/assets/`) && clean !== `${catalogBase}/summary.json`;
};

const listingParameters = new Set([
  'q', 'language', 'sort', 'direction', 'kind', 'fork', 'status', 'license', 'feature',
  'resources', 'activity', 'custom_activity', 'min_stars', 'parent', 'dependency',
  'upstream', 'health', 'min_health', 'view', 'group', 'group_view', 'p', 'size',
  'preview', 'tabsearch', 'within', 'browse',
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

function rememberPagePosition(url: URL, top: number): void {
  const listingKey = listingSnapshotKey(url);
  const position: PagePosition = { top };
  if (listingKey && top > 0) {
    for (const link of document.querySelectorAll<HTMLAnchorElement>('.library-card .card-title')) {
      const bounds = link.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < innerHeight) {
        position.card = { href: link.href, offset: bounds.top };
        break;
      }
    }
  }
  scrollHistory.set(listingKey ?? url.href, position);
}

function restorePagePosition(position: PagePosition): void {
  const card = position.card;
  const link = card && Array.from(document.querySelectorAll<HTMLAnchorElement>('.library-card .card-title'))
    .find(item => item.href === card.href);
  if (!card || !link) {
    scrollTo({ top: position.top, behavior: 'instant' });
    return;
  }
  const align = (): void => {
    const delta = link.getBoundingClientRect().top - card.offset;
    if (Math.abs(delta) >= 1) scrollTo({ top: scrollY + delta, behavior: 'instant' });
  };
  align();
  // The compact mobile controls and banners may finish laying out on the first frame.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (link.isConnected) align();
  }));
}

function readPage(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

// A tab can outlive a deployment. Only swap markup if its shared assets
// still match the running app. Page-specific styles are loaded separately.
function sameBuild(next: Document): boolean {
  const assets = (doc: Document) => [...doc.head.querySelectorAll(
    'script[type="module"][src*="/discord-library-catalog."], link[rel="stylesheet"]:is([href*="/base."], [href*="/ui."], [href*="/designs."])',
  )].map(el => el.getAttribute('src') ?? el.getAttribute('href')).join('|');
  return document.body.dataset.syncVersion === next.body.dataset.syncVersion &&
    document.body.dataset.activityVersion === next.body.dataset.activityVersion && assets(document) === assets(next);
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
    pending.push(new Promise<void>((resolve, reject) => {
      link.addEventListener('load', () => resolve(), { once: true });
      link.addEventListener('error', () => {
        link.remove();
        reject(new Error('Page stylesheet failed to load'));
      }, { once: true });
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

function rememberActivityTab(page: Document): void {
  const tab = page.querySelector<HTMLElement>('[data-detail-content]')?.dataset.detailContent?.split('-').pop();
  const tabs = ['issues', 'pulls', 'commits', 'stars', 'changes'];
  try {
    const key = 'catalog-activity-tab';
    if (tab && tabs.includes(tab)) savePreference(key, tab);
    const remembered = window.shelfChoice(key);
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
  const footer = next.querySelector('.site-footer');
  if (footer) {
    document.querySelector('.site-footer')?.replaceWith(footer);
    renderRelativeTimes(footer);
  }

  const currentDetail = currentMain.querySelector<HTMLElement>('[data-detail-content]');
  const nextDetail = nextMain.querySelector<HTMLElement>('[data-detail-content]');
  const sameDetail = Boolean(currentDetail && nextDetail && currentDetail.dataset.detailContent === nextDetail.dataset.detailContent);
  const currentLibrary = currentMain.querySelector<HTMLElement>('.library-page[data-library]');
  const nextLibrary = nextMain.querySelector<HTMLElement>('.library-page[data-library]');
  if (!sameDetail && currentDetail && nextDetail && currentLibrary && nextLibrary
    && currentLibrary.dataset.library === nextLibrary.dataset.library) {
    const currentHeader = currentLibrary.querySelector<HTMLElement>('[data-library-header]');
    const nextHeader = nextLibrary.querySelector<HTMLElement>('[data-library-header]');
    if (currentHeader && nextHeader) {
      currentHeader.replaceWith(nextHeader);
      renderIcons(nextHeader);
    }
    const nextSections = nextLibrary.querySelector('.repository-sections');
    if (nextSections) currentLibrary.querySelector('.repository-sections')?.replaceWith(nextSections);
    currentDetail.replaceWith(nextDetail);
    document.title = next.title;
    updateNavbars(next);
    initializePage();
    updateTopButton(true);
    return true;
  }
  if (sameDetail && currentDetail && nextDetail) {
    currentDetail.replaceWith(nextDetail);
    currentMain.querySelector('[data-scan-status]')?.remove();
    const status = nextMain.querySelector('[data-scan-status]');
    if (status) nextDetail.before(status);
    // Settings tabs carry form controls whose listeners live in initializePage.
    if (nextDetail.dataset.detailContent?.startsWith('settings') || nextDetail.querySelector('#review-list, [data-review-prompt]')) {
      initializePage();
    } else {
      initializeSectionTabs(nextDetail);
      renderIcons(nextDetail);
      loadSupportCard(nextDetail);
      renderRelativeTimes(nextDetail);
      mountNavbars(nextDetail);
    }
  } else {
    pageListeners?.abort();
    pageListeners = undefined;
    currentMain.replaceWith(nextMain);
    initializePage();
  }
  document.title = next.title;
  document.body.toggleAttribute('data-catalog-busy', next.body.hasAttribute('data-catalog-busy'));
  updateNavbars(next);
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
  target.scrollIntoView({ behavior: 'instant' });
  return true;
}

let swapContent: HTMLElement | null = null;
function markSwapContent(clear = false): void {
  swapContent?.style.removeProperty('view-transition-name');
  swapContent = clear ? null : document.querySelector<HTMLElement>('main [data-detail-content], main .catalog-listing')
    ?? document.querySelector<HTMLElement>('main');
  swapContent?.style.setProperty('view-transition-name', 'page-content');
}

async function visit(url: URL, mode: 'push' | 'pop', body?: URLSearchParams, preserveFilterFocus = false): Promise<void> {
  const outgoingScroll = scrollY;
  rememberPagePosition(renderedUrl, outgoingScroll);
  pendingVisit?.abort();
  activeTransition?.skipTransition();
  const finishProgress = startProgress();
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
    if (!sameBuild(next)) {
      if (mode === 'pop') location.replace(target);
      else location.assign(target);
      return;
    }
    if (!cached && !body) rememberListing(target, next, html);
    const cleanupStyles = await loadPageStyles(next);
    if (controller.signal.aborted) return;
    // Changing a filter, preset, sort or page of the list keeps your place instead of jumping to the top.
    const keepPosition = keepsPosition() && listingPath(renderedUrl) && listingPath(url) ? outgoingScroll : null;
    if (mode === 'push') {
      target = new URL(target);
      target.hash = url.hash;
    }
    const swap = (): void => {
      if (controller.signal.aborted) return;
      if (mode === 'push' && target.href !== location.href) history.pushState({ catalogVisit: true }, '', target);
      const focused = document.activeElement;
      const sectionLabel = document.documentElement.hasAttribute('data-pointer-focus')
        ? null
        : focused?.closest('.section-tabs')?.getAttribute('aria-label');
      const control = preserveFilterFocus &&
        (focused instanceof HTMLInputElement || focused instanceof HTMLSelectElement) &&
        focused.form?.id === 'catalog-query'
        ? focused.id ? `#${CSS.escape(focused.id)}` : `[name="${CSS.escape(focused.name)}"]`
        : '';
      const sameDetail = replacePage(next);
      cleanupStyles();
      renderedUrl = new URL(location.href);
      const listingKey = listingSnapshotKey(renderedUrl);
      const savedPosition = scrollHistory.get(listingKey ?? renderedUrl.href);
      if (mode === 'pop') {
        if (savedPosition) restorePagePosition(savedPosition);
        else if (!revealAnchor(location.hash)) scrollTo({ top: 0, behavior: 'instant' });
      } else if (!revealAnchor(location.hash) && !body) {
        if (keepPosition !== null) {
          scrollTo({ top: keepPosition, behavior: 'instant' });
          const announcement = document.querySelector<HTMLElement>('[data-catalog-announcement]');
          const summary = document.querySelector('#results > p')?.textContent?.trim();
          if (announcement && summary) announcement.textContent = summary;
        } else if (!sameDetail) {
          if (listingKey && savedPosition?.top) {
            restorePagePosition(savedPosition);
          } else {
            scrollTo({ top: 0, behavior: 'instant' });
            const heading = document.querySelector<HTMLElement>('main h1');
            heading?.setAttribute('tabindex', '-1');
            heading?.focus({ preventScroll: true });
          }
        } else {
          const detail = document.querySelector<HTMLElement>('[data-detail-content]');
          if (detail && detail.getBoundingClientRect().top < 0) detail.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      }
      if (sectionLabel) {
        const nav = [...document.querySelectorAll<HTMLElement>('.section-tabs')]
          .find(section => section.getAttribute('aria-label') === sectionLabel);
        nav?.querySelector<HTMLElement>('a[aria-current]')?.focus({ preventScroll: true });
      }
      if (control) document.querySelector<HTMLElement>(`#catalog-query ${control}`)?.focus({ preventScroll: true });
    };
    if (viewTransitions()) {
      // Cross-fade only the part that changes; the bars, header and search stay as they are.
      markSwapContent();
      document.documentElement.classList.add('page-swap');
      const done = smoothly(() => { swap(); markSwapContent(); });
      void activeTransition?.finished.finally(() => {
        document.documentElement.classList.remove('page-swap');
        markSwapContent(true);
      });
      await done;
    } else swap();
    if (!controller.signal.aborted && !document.documentElement.classList.contains('page-swap')) {
      const detail = document.querySelector('main [data-detail-content]');
      const listing = document.querySelector('main .catalog-listing');
      if (detail) revealContent(detail);
      else if (listing) {
        // Search, filters and view controls stay put; only the results fade in.
        listing.querySelectorAll(':scope > :not(.catalog-toolbar, template, [hidden])').forEach(revealContent);
      } else {
        // Leave app bars stationary even on pages without a detail panel.
        document.querySelectorAll('main > :not(header, nav, template, dialog, script, [hidden])').forEach(revealContent);
      }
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
    finishProgress();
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

      const preloaded = new Set<string>();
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
        if (multi) {
          preloaded.add(src);
          for (const step of [-1, 1]) {
            const neighbor = items[(index + step + items.length) % items.length].dataset.mediaSrc;
            if (!neighbor || preloaded.has(neighbor)) continue;
            preloaded.add(neighbor);
            const pre = new Image();
            pre.decoding = 'async';
            pre.src = neighbor;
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
    const finishProgress = startProgress();
    void featureSheets().then(module => {
      if (featureLink.isConnected) return module.openFeatureSheet(featureLink, renderIcons);
    }).catch(() => {
      if (featureLink.isConnected) location.assign(featureLink.href);
    }).finally(finishProgress);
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
  if (url.href === location.href) return;
  // Answer the tap right away; the page follows when it arrives.
  for (const [element, navbar] of navbars) {
    if (element.contains(link)) navbar.select(link);
  }
  void visit(url, 'push');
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
      renderIcons(candidate);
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
      const releases = document.querySelector('[data-favorite-releases]');
      const repositoryId = new URL(action, location.href).pathname.split('/').filter(Boolean).at(-1);
      if (releases && repositoryId) {
        releases.querySelector(`[data-favorite-release="${CSS.escape(repositoryId)}"]`)?.remove();
        if (!releases.querySelector('[data-favorite-release]')) releases.remove();
      }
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
  if (!scan) url.search = form.hasAttribute('data-compare-form')
    ? comparisonQuery((fields.get('repos') ?? '').split(',').map(repo => repo.trim()).filter(Boolean))
    : fields.toString();
  void visit(url, 'push', scan ? fields : undefined, form.id === 'catalog-query');
});

history.scrollRestoration = 'manual';

// Reloads keep your place: the position (anchored to the card in view on listings) is saved per tab
// as you leave or hide the page, and restored once the reloaded page has laid out.
const reloadPositionKey = 'shelf-reload-position';
function scrollRestoreEnabled(): boolean {
  try { return window.shelfChoice('catalog-remember-scroll') !== 'off'; } catch { return true; }
}
function saveReloadPosition(): void {
  if (!scrollRestoreEnabled()) return;
  try {
    rememberPagePosition(new URL(location.href), scrollY);
    const position = scrollHistory.get(listingSnapshotKey(new URL(location.href)) ?? location.href);
    sessionStorage.setItem(reloadPositionKey, JSON.stringify({ href: location.href, position }));
  } catch { /* Storage may be unavailable; reloads then start at the top. */ }
}
addEventListener('pagehide', saveReloadPosition);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveReloadPosition(); });

function restoreAfterReload(): void {
  const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (!scrollRestoreEnabled() || (entry && entry.type !== 'reload' && entry.type !== 'back_forward')) return;
  let saved: { href: string; position?: PagePosition } | undefined;
  try { saved = JSON.parse(sessionStorage.getItem(reloadPositionKey) ?? 'null') ?? undefined; } catch { return; }
  if (!saved?.position || saved.href !== location.href || location.hash) return;
  const position = saved.position;
  restorePagePosition(position);
  // Late images and fonts can shift the page; align once more when everything has loaded.
  if (document.readyState !== 'complete') addEventListener('load', () => restorePagePosition(position), { once: true });
}
window.addEventListener('beforeunload', event => {
  if (!pendingAppearance.size) return;
  event.preventDefault();
  event.returnValue = '';
});
document.addEventListener('click', event => {
  if (!pendingAppearance.size || !document.querySelector('.appearance-page')) return;
  const anchor = (event.target instanceof Element) ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
  const destination = new URL(anchor.href, location.href);
  if (destination.origin === location.origin && destination.pathname === location.pathname && destination.search === location.search) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (confirm('You have unsaved appearance changes. Leave without applying them?')) {
    pendingAppearance.clear();
    location.assign(destination.href);
  }
}, true);
window.addEventListener('popstate', () => {
  if (pendingAppearance.size && document.querySelector('.appearance-page')) {
    if (!confirm('You have unsaved appearance changes. Leave without applying them?')) {
      history.pushState({ catalogVisit: true }, '', renderedUrl);
      return;
    }
    pendingAppearance.clear();
    location.reload();
    return;
  }
  void visit(new URL(location.href), 'pop');
});
// Coming back to Shelf after a while shows fresh data in place and keeps the scroll position.
// Pages with unsaved input, open dialogs or settings stay as they are.
const STALE_AFTER = 30_000;
let hiddenAt = 0;
function refreshIfStale(): void {
  if (!hiddenAt || Date.now() - hiddenAt < STALE_AFTER) return;
  hiddenAt = 0;
  const active = document.activeElement;
  if (pendingVisit || pendingAppearance.size || document.querySelector('dialog[open]')
    || document.querySelector('[data-detail-content^="settings"], .appearance-page')
    || (active instanceof HTMLElement && active.matches('input:not([type=button],[type=submit]), textarea, select, [contenteditable]'))) return;
  void visit(new URL(location.href), 'pop');
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt ||= Date.now();
  else refreshIfStale();
});
addEventListener('pageshow', event => { if (event.persisted) refreshIfStale(); });

const initialPage = new URL(location.href);
if (listingSnapshotKey(initialPage)) rememberListing(initialPage, document, document.documentElement.outerHTML);
rememberActivityTab(document);
initializePage();
scheduleScanCheck();
restoreAfterReload();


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


// Open the What's new tour on request.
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
  let dismiss: (() => void) | undefined;
  const grip = tour.querySelector<HTMLElement>('.sheet-grip')!;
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
  tour.addEventListener('close', () => {
    clearTimeout(settle);
    dismiss = undefined;
    saveChoice('catalog-whats-new-seen', latest, '');
  });
  const go = (step: number): void => {
    const target = index + step;
    if (target >= total) return dismiss?.();
    index = Math.max(0, target);
    sync();
    clearTimeout(settle);
    slides.scrollTo({ left: index * slides.clientWidth, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  let settle = 0;
  slides.addEventListener('scroll', () => {
    clearTimeout(settle);
    settle = window.setTimeout(() => {
      if (!tour.open || index === fromScroll()) return;
      index = fromScroll();
      tour.querySelector('[data-tour-hint]')?.setAttribute('data-swiped', '');
      sync();
    }, 120);
  }, { passive: true });
  back.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  tour.querySelector('[data-tour-close]')?.addEventListener('click', () => dismiss?.());
  // Release the modal before navigating so focus can move to the destination.
  for (const link of tour.querySelectorAll('[data-tour-done]')) link.addEventListener('click', () => tour.close());
  tour.addEventListener('keydown', event => {
    if (event.target instanceof HTMLSelectElement) return;
    if (event.altKey || event.ctrlKey || event.metaKey || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return;
    event.preventDefault();
    go(event.key === 'ArrowRight' ? 1 : -1);
  });
  const open = (): void => {
    if (tour.open || !pageListeners || typeof tour.showModal !== 'function') return;
    renderIcons(tour);
    syncDesignControls();
    index = 0;
    sync();
    tour.showModal();
    dismiss = animateSheet(tour, grip, slides, pageListeners.signal, {
      initial: 'full',
      scrollTop: () => slides.children[fromScroll()]?.scrollTop ?? 0,
    });
    slides.scrollTo({ left: 0, behavior: 'instant' });
    for (const slide of slides.children) slide.scrollTop = 0;
    tour.querySelector('[data-tour-hint]')?.removeAttribute('data-swiped');
    tour.querySelector<HTMLButtonElement>('.wn-tour__x')?.focus({ preventScroll: true });
  };
  tour.addEventListener('tour:open', open);
}
let tourRequest: Promise<void> | undefined;
async function openLatestTour(): Promise<void> {
  const source = document.querySelector<HTMLElement>('[data-tour-source]');
  if (!source) return;
  if (tourRequest) return tourRequest;
  const finishProgress = startProgress();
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
        renderIcons(incoming);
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
  try { await tourRequest; } finally {
    finishProgress();
    tourRequest = undefined;
  }
}

document.addEventListener('click', event => {
  if (event.target instanceof Element && event.target.closest('[data-tour-open]')) void openLatestTour();
});

// Read the latest saved assessment without submitting a repository refresh request.
document.addEventListener('click', async event => {
  if (!(event.target instanceof Element)) return;
  if (event.target.closest('.health-change')) document.querySelector<HTMLDetailsElement>('details.health-history')?.setAttribute('open', '');
  if (event.target.closest('.health-facts a[href="#health-outlook"]')) {
    document.querySelector<HTMLDetailsElement>('#health-outlook')?.setAttribute('open', '');
    return;
  }
  const button = event.target.closest<HTMLButtonElement>('[data-health-check]');
  const page = button?.closest('.library-page')?.querySelector<HTMLElement>('.health-page');
  if (!button || !page || button.disabled) return;
  const headerButton = !page.contains(button);
  const result = page.querySelector<HTMLElement>('[data-health-result]')!;
  button.disabled = true;
  result.textContent = 'Checking Shelf…';
  const finishProgress = startProgress();
  try {
    const url = new URL(location.href);
    url.searchParams.set('health_check', '1');
    const response = await fetch(url, { cache: 'no-store', headers: { 'X-Shelf-Health': 'check' } });
    if (!response.ok) throw new Error();
    const incoming = readPage(await response.text());
    const next = incoming.querySelector<HTMLElement>('.health-page');
    if (!next || !page.isConnected) throw new Error();
    const libraryStyle = (doc: Document) => doc.head.querySelector('link[data-page-style][href*="/library."]')?.getAttribute('href');
    if (!sameBuild(incoming) || libraryStyle(incoming) !== libraryStyle(document)) {
      location.reload();
      return;
    }
    const score = (el: HTMLElement) => el.querySelector('.health-hero .health-gauge strong')?.textContent;
    const message = score(page) === score(next) ? 'Checked just now' : 'Updated score';
    renderIcons(next);
    renderRelativeTimes(next);
    page.replaceWith(next);
    revealContent(next);
    if (headerButton && button.isConnected) {
      button.disabled = false;
      button.focus({ preventScroll: true });
    } else {
      next.querySelector<HTMLButtonElement>('[data-health-check]')?.focus({ preventScroll: true });
    }
    next.querySelector('[data-health-result]')!.textContent = `${message} · ${score(next)}/100`;
  } catch {
    result.textContent = 'Could not check for updates. Try again.';
    button.disabled = false;
  } finally {
    finishProgress();
  }
});
