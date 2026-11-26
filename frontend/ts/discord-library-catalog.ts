import { mountLiquidGlassNavbar, type LiquidGlassNavbar } from '@soheab-com/liquid-glass-navbar';
import navbarCss from '@soheab-com/liquid-glass-navbar/navbar.css' with { type: 'text' };
import { BottomSheet } from './components/bottom-sheet.js';
import { renderIcons } from "./catalog-icons.js";
import { createSpring, reducedMotion, type Spring } from './motion.js';

const stylesheet = document.createElement('style');
stylesheet.dataset.liquidGlassNavbar = '';
stylesheet.textContent = navbarCss;
document.head.append(stylesheet);

const navbars = new Map<HTMLElement, LiquidGlassNavbar>();

/** Page swaps and theme changes cross-fade through the View Transitions API where the browser has it. */
const viewTransitions = (): boolean => 'startViewTransition' in document && !reducedMotion();
async function smoothly(update: () => void): Promise<void> {
  if (!viewTransitions()) { update(); return; }
  const transition = document.startViewTransition(update);
  await transition.updateCallbackDone.catch(() => undefined);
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
type Palette = 'default' | 'discord' | 'blurple' | 'nord' | 'solarized' | 'rose-pine' | 'midnight';
const modes: Mode[] = ['device', 'light', 'dark'];
const palettes: Palette[] = ['default', 'discord', 'blurple', 'nord', 'solarized', 'rose-pine', 'midnight'];
const navbarThemes: Record<string, [string | undefined, { selected: string; unselected: string } | undefined]> = {
  'default-dark': ['#1a2438', { selected: '#e2eaff', unselected: '#bdc9dd' }],
  'default-light': [undefined, undefined],
  'discord-dark': ['#2b2d31', { selected: '#ffffff', unselected: '#b5bac1' }],
  'discord-light': ['#ffffff', { selected: '#060607', unselected: '#4e5058' }],
};

function stored<T extends string>(key: string, choices: T[], fallback: T): T {
  try {
    const value = localStorage.getItem(key) as T | null;
    return value && choices.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}
const currentMode = (): Mode => stored('discord-libraries-mode', modes, 'device');
const currentPalette = (): Palette => stored('discord-libraries-palette', palettes, 'default');
const isDark = (): boolean => currentMode() === 'dark' || (currentMode() === 'device' && colorScheme.matches);

type Font = 'theme' | 'discord' | 'system' | 'rounded' | 'humanist' | 'geometric' | 'serif' | 'mono';
const fonts: Font[] = ['theme', 'discord', 'system', 'rounded', 'humanist', 'geometric', 'serif', 'mono'];
/** The font each theme uses when the font setting is "Match theme". */
const themeFonts: Record<Palette, Exclude<Font, 'theme'>> = {
  default: 'discord', discord: 'discord', blurple: 'discord', nord: 'humanist', solarized: 'mono', 'rose-pine': 'rounded', midnight: 'geometric',
};
const currentFont = (): Font => stored('catalog-font', fonts, 'theme');

function applyFont(): void {
  const font = currentFont();
  document.documentElement.dataset.catalogFont = font === 'theme' ? themeFonts[currentPalette()] : font;
}

type Corners = 'theme' | 'sharp' | 'default' | 'round' | 'extra';
/** Each theme's own corners, used while Corners is "Match theme". */
const themeCorners: Record<Palette, Exclude<Corners, 'theme'>> = {
  default: 'default', discord: 'default', blurple: 'extra', nord: 'sharp', solarized: 'sharp', 'rose-pine': 'round', midnight: 'round',
};
const currentCorners = (): Corners => stored('catalog-corners', ['theme', 'sharp', 'default', 'round', 'extra'], 'theme');
function applyCorners(): void {
  const choice = currentCorners();
  const corners = choice === 'theme' ? themeCorners[currentPalette()] : choice;
  if (corners === 'default') delete document.documentElement.dataset.corners;
  else document.documentElement.dataset.corners = corners;
}

/** Mirrors the inline script in the page head, which applies the same choice before first paint. */
function applyTheme(): void {
  const mode = currentMode();
  const palette = currentPalette();
  const root = document.documentElement;
  if (palette === 'default' && mode === 'device') delete root.dataset.theme;
  else root.dataset.theme = palette === 'default' ? mode : `${palette}-${isDark() ? 'dark' : 'light'}`;
  if (palette === 'default') delete root.dataset.palette;
  else root.dataset.palette = palette;
  applyFont();
  applyCorners();
  applyAccent();
  navbars.forEach(themeNavbar);
}

/** Resolve a CSS colour expression (custom properties, color-mix) to a concrete colour. */
function resolveColor(expression: string): string {
  const probe = document.createElement('span');
  probe.style.color = expression;
  probe.hidden = true;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

function themeNavbar(navbar: LiquidGlassNavbar): void {
  const palette = currentPalette();
  const preset = navbarThemes[`${palette}-${isDark() ? 'dark' : 'light'}`];
  const style = getComputedStyle(document.documentElement);
  const read = (name: string): string => style.getPropertyValue(name).trim();
  const [background, colors] = preset ?? (palette === 'default' ? [undefined, undefined] : [read('--surface'), undefined]);
  navbar.setBackground(background);
  // The selected tab always takes the accent, nudged toward the text colour so it stays readable on the glass.
  navbar.setColors({
    selected: resolveColor('color-mix(in srgb, var(--accent) 78%, var(--text))'),
    unselected: colors?.unselected ?? read('--muted'),
  });
}

const ACCENT = /^#[0-9a-f]{6}$/i;
function currentAccent(): string {
  try {
    const value = localStorage.getItem('discord-libraries-accent') ?? '';
    return ACCENT.test(value) ? value.toLowerCase() : '';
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
  navbars.forEach(themeNavbar);
}

function syncThemeControl(): void {
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-corners"]')) radio.checked = radio.value === currentCorners();
  const keep = document.querySelector<HTMLInputElement>('#catalog-keep-position');
  if (keep) keep.checked = keepsPosition();
  const accent = currentAccent();
  let matched = false;
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="catalog-accent"]')) {
    radio.checked = radio.value.toLowerCase() === accent;
    matched ||= radio.checked;
  }
  const custom = document.querySelector<HTMLInputElement>('#catalog-accent-custom');
  if (custom) {
    custom.value = accent || '#5865f2';
    custom.parentElement?.style.setProperty('--swatch', accent && !matched ? accent : '');
    custom.parentElement?.classList.toggle('is-selected', Boolean(accent) && !matched);
  }
  for (const [name, value] of [['catalog-mode', currentMode()], ['catalog-palette', currentPalette()]] as const) {
    for (const radio of document.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)) radio.checked = radio.value === value;
  }
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function renderRelativeTimes(root: ParentNode = document): void {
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
// Collapse the rows above the main bar (filter strip, presets, Activity or Settings tabs).
const barsCollapsed = (): boolean => stored('catalog-bars', ['open', 'collapsed'], 'open') === 'collapsed';
function applyBars(): void {
  if (!floatingNav) return;
  const collapsed = barsCollapsed();
  const strip = floatingNav.querySelector<HTMLElement>('[data-filter-strip]');
  if (strip) strip.hidden = collapsed;
  for (const [element, navbar] of navbars) {
    if (!floatingNav.contains(element) || element.hasAttribute('data-filter-strip')) continue;
    let changed = false;
    for (const section of element.querySelectorAll<HTMLElement>('[data-navbar-row="1"]')) {
      if (section.hidden !== collapsed) { section.hidden = collapsed; changed = true; }
    }
    const toggle = element.querySelector<HTMLElement>('[data-bars-toggle]');
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.setAttribute('aria-label', collapsed ? 'Show the bars above' : 'Hide the bars above');
      const icon = toggle.querySelector<HTMLElement>('[data-icon]');
      const label = toggle.querySelector<HTMLElement>('[data-navbar-label]');
      if (icon && icon.dataset.icon !== (collapsed ? 'chevrons-up' : 'chevrons-down')) {
        icon.dataset.icon = collapsed ? 'chevrons-up' : 'chevrons-down';
        renderIcons(toggle);
      }
      if (label) label.textContent = collapsed ? 'Show' : 'Hide';
    }
    if (changed) navbar.sync();
  }
  document.body.style.setProperty('--catalog-navigation-space', `${floatingNav.offsetHeight + 28}px`);
}
document.addEventListener('click', event => {
  if (!(event.target instanceof Element) || !event.target.closest('[data-bars-toggle]')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  saveChoice('catalog-bars', barsCollapsed() ? 'open' : 'collapsed', 'open');
  void smoothly(applyBars);
}, { capture: true });
// "Remember scroll position" (Settings → Look). On unless turned off.
const keepsPosition = (): boolean => stored('catalog-keep-position', ['on', 'off'], 'on') === 'on';
document.addEventListener('change', event => {
  if (event.target instanceof HTMLInputElement && event.target.id === 'catalog-keep-position') {
    saveChoice('catalog-keep-position', event.target.checked ? 'on' : 'off', 'on');
  }
});
// "Top" appears in the bottom bar once you've scrolled a screen down.
let topShown = false;
function updateTopButton(): void {
  const show = scrollY > innerHeight * 0.9;
  if (show === topShown && document.querySelector('[data-scroll-top]')?.hasAttribute('hidden') !== show) return;
  topShown = show;
  for (const [element, navbar] of navbars) {
    const button = element.querySelector<HTMLElement>('[data-scroll-top]');
    if (!button || button.hidden === !show) continue;
    button.hidden = !show;
    navbar.sync();
  }
}
addEventListener('scroll', () => requestAnimationFrame(updateTopButton), { passive: true });
document.addEventListener('click', event => {
  if (!(event.target instanceof Element) || !event.target.closest('[data-scroll-top]')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}, { capture: true });
// The search hint follows the "Only this tab" toggle.
document.addEventListener('change', event => {
  const toggle = event.target;
  if (!(toggle instanceof HTMLInputElement) || toggle.name !== 'within') return;
  const input = document.querySelector<HTMLInputElement>('#catalog-search-input');
  if (input) input.placeholder = toggle.checked ? input.dataset.tabPlaceholder ?? input.placeholder : 'Search everything…';
});
// Preview a custom accent while the colour picker is open; it's saved on change.
document.addEventListener('input', event => {
  if (event.target instanceof HTMLInputElement && event.target.id === 'catalog-accent-custom') {
    setAccent(event.target.value);
    navbars.forEach(themeNavbar);
  }
});
document.addEventListener('change', event => {
  const target = event.target;
  if (target instanceof HTMLInputElement && (target.name === 'catalog-accent' || target.id === 'catalog-accent-custom')) {
    saveChoice('discord-libraries-accent', target.value, '');
    applyAccent();
    syncThemeControl();
    return;
  }
  if (!(target instanceof HTMLInputElement) || target.type !== 'radio') return;
  if (target.name === 'catalog-corners') {
    saveChoice('catalog-corners', target.value, 'theme');
    void smoothly(applyCorners);
    return;
  }
  if (target.name === 'catalog-mode') saveChoice('discord-libraries-mode', target.value, 'device');
  else if (target.name === 'catalog-palette') saveChoice('discord-libraries-palette', target.value, 'default');
  else return;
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
    input?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    input?.focus({ preventScroll: true });
  } else if (action === 'filters') {
    const opener = document.querySelector<HTMLButtonElement>('#open-catalog-filters');
    if (opener && !opener.hidden) opener.click();
    else document.querySelector('#catalog-filters')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
}, { capture: true });

function mountNavbars(root: ParentNode): void {
  for (const [element, navbar] of navbars) {
    if (!element.isConnected) {
      navbar.destroy();
      navbars.delete(element);
    }
  }
  for (const element of root.querySelectorAll<HTMLElement>('[data-catalog-navbar]')) {
    if (navbars.has(element)) continue;
    if (element.hasAttribute('data-settings-nav')) {
      const tabs = mountLiquidGlassNavbar(element, { layout: 'row', magnify: true, animations: true });
      navbars.set(element, tabs);
      themeNavbar(tabs);
      continue;
    }
    if (element.hasAttribute('data-filter-strip')) {
      const strip = mountLiquidGlassNavbar(element, {
        layout: 'row', overflow: { maxVisible: matchMedia('(min-width: 900px)').matches ? 9 : 4 },
        magnify: true, animations: true, scrollCompact: { threshold: 24 },
      });
      navbars.set(element, strip);
      themeNavbar(strip);
      continue;
    }
    const rows = element.hasAttribute('data-navbar-rows');
    const navbar = mountLiquidGlassNavbar(element, {
      layout: rows ? 'rows' : 'row',
      ...(rows ? { maxRows: 2 } : {}),
      overflow: { maxVisible: matchMedia('(min-width: 900px)').matches ? 16 : element.hasAttribute('data-library-nav') ? (rows ? 7 : 5) : rows ? 8 : 3 },
      magnify: true, animations: true,
      scrollCompact: { threshold: 24 },
    });
    navbars.set(element, navbar);
    if (rows) {
      // Two-row bars measure the lens before the second row settles; measure again once layout is final.
      // The bar's resize handler re-measures without animating; public sync() glides from the stale spot.
      const remeasure = (): void => { dispatchEvent(new Event('resize')); };
      // The rows glide into place over about half a second after mounting.
      for (const delay of [120, 700]) setTimeout(remeasure, delay);
      void document.fonts.ready.then(remeasure);
    }
    themeNavbar(navbar);
  }
}

if (floatingNav) {
  new ResizeObserver(() => {
    document.body.style.setProperty('--catalog-navigation-space', `${floatingNav.offsetHeight + 28}px`);
  }).observe(floatingNav);
}

let disposePage: (() => void) | undefined;
function initializePage(): void {
  disposePage?.();
  const listeners = new AbortController();
  let filterSheet: BottomSheet | undefined;
  disposePage = () => {
    listeners.abort();
    filterSheet?.destroy();
  };
  renderIcons();
  mountNavbars(document);
  applyBars();
  syncThemeControl();
  renderRelativeTimes();
  springSwitches();
  springSegmented();
  const panel = document.getElementById('catalog-filters');
  const opener = document.getElementById('open-catalog-filters');
  const close = document.getElementById('close-catalog-filters');
  const handle = document.getElementById('catalog-filter-handle');
  const backdrop = document.getElementById('catalog-filter-backdrop');

  if (panel && opener instanceof HTMLButtonElement && close instanceof HTMLButtonElement
      && handle instanceof HTMLButtonElement && backdrop instanceof HTMLButtonElement) {
    const breakpoint = '(max-width: 720px)';
    const media = matchMedia(breakpoint);
    panel.hidden = media.matches;
    handle.hidden = false;
    const sheet = new BottomSheet(panel, {
      breakpoint,
      handle,
      backdrop,
      labelledBy: 'catalog-filter-title',
      initialFocus: close,
      snapPoints: [0.42, 0.66, 0.92, 1],
      initialSnap: 0.42,
    });

    filterSheet = sheet;
    const updateLayout = (): void => {
      opener.hidden = !media.matches;
      close.hidden = !media.matches;
      if (media.matches) {
        void sheet.close({ animate: false });
      } else {
        sheet.open();
      }
    };
    updateLayout();
    media.addEventListener('change', updateLayout, { signal: listeners.signal });
    opener.addEventListener('click', () => {
      sheet.setSnap(0.42, { notify: false });
      sheet.open();
      sheet.animateEntrance();
    });
    close.addEventListener('click', () => void sheet.dismiss());
  }

  interface CatalogSuggestion {
    name: string;
    repo: string;
    lang: string;
    href: string;
    stars: number;
  }

  const searchInput = document.querySelector<HTMLInputElement>('#catalog-search-input');
  const suggestions = document.getElementById('catalog-suggestions');
  const index = document.getElementById('catalog-search-index');

  if (searchInput && suggestions && index) {
    const entries: CatalogSuggestion[] = JSON.parse(index.textContent ?? '[]');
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

    const update = (): void => {
      const value = searchInput.value.trim().toLowerCase();
      if (value.length < 2) return hide();
      const terms = value.split(/\s+/);
      const matches = entries.flatMap(entry => {
        const name = entry.name.toLowerCase();
        const repo = entry.repo.toLowerCase();
        const haystack = `${name} ${repo} ${entry.lang.toLowerCase()}`;
        if (!terms.every(term => haystack.includes(term))) return [];
        return [{ entry, score: name === value ? 4 : name.startsWith(value) ? 3 : repo.startsWith(value) ? 2 : 1 }];
      }).sort((a, b) => b.score - a.score || b.entry.stars - a.entry.stars).slice(0, 7);
      if (!matches.length) return hide();

      suggestions.replaceChildren();
      links = matches.map(({ entry }, i) => {
        const option = document.createElement('li');
        option.id = `catalog-option-${i}`;
        option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', 'false');
        const link = document.createElement('a');
        link.href = entry.href;
        link.className = 'button';
        link.tabIndex = -1;
        const icon = document.createElement('span');
        icon.dataset.languageIcon = entry.lang;
        const text = document.createElement('span');
        const title = document.createElement('strong');
        title.textContent = entry.name;
        const repo = document.createElement('small');
        repo.textContent = entry.repo;
        text.append(title, repo);
        link.append(icon, text);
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

    searchInput.addEventListener('input', update);
    searchInput.addEventListener('focus', update);
    searchInput.addEventListener('blur', hide);
    suggestions.addEventListener('mousedown', event => event.preventDefault());
    searchInput.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !suggestions.hidden) {
        event.preventDefault();
        hide();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (suggestions.hidden) update();
        if (suggestions.hidden || !links.length) return;
        event.preventDefault();
        select(event.key === 'ArrowDown' ? active + 1 : active < 0 ? links.length - 1 : active - 1);
      } else if (event.key === 'Enter' && !suggestions.hidden && active >= 0) {
        event.preventDefault();
        links[active].click();
        hide();
      }
    });
    suggestions.addEventListener('click', hide);
  }

  const fontSelect = document.querySelector<HTMLSelectElement>('#catalog-font');
  const artworkToggle = document.querySelector<HTMLInputElement>('#catalog-artwork');
  let savedArtwork: string | null = null;
  try {
    savedArtwork = localStorage.getItem('catalog-artwork');
  } catch { /* Preferences still work for this page. */ }
  document.documentElement.dataset.catalogArtwork = savedArtwork === 'off' ? 'off' : 'on';
  applyFont();

  if (fontSelect && artworkToggle) {
    fontSelect.value = currentFont();
    artworkToggle.checked = savedArtwork !== 'off';
    const apply = (): void => {
      saveChoice('catalog-font', fontSelect.value, 'theme');
      saveChoice('catalog-artwork', artworkToggle.checked ? 'on' : 'off', 'on');
      document.documentElement.dataset.catalogArtwork = artworkToggle.checked ? 'on' : 'off';
      applyFont();
    };
    fontSelect.addEventListener('change', apply);
    springSwitches();
    artworkToggle.addEventListener('change', apply);
  }

  for (const avatar of document.querySelectorAll<HTMLImageElement>('.repo-avatar')) {
    const useFallback = (): void => {
      avatar.hidden = true;
      avatar.parentElement?.classList.remove('has-avatar');
    };
    avatar.addEventListener('error', useFallback, { once: true });
    if (avatar.complete && !avatar.naturalWidth) useFallback();
  }

  const additionForm = document.querySelector<HTMLDetailsElement>('#suggest-library');
  if (additionForm) {
    const revealSuggestion = (): void => {
      if (location.hash === '#suggest-library-repository') additionForm.open = true;
    };
    revealSuggestion();
    window.addEventListener('hashchange', revealSuggestion, { signal: listeners.signal });
    document.querySelector('[data-open-suggestion]')?.addEventListener('click', () => {
      additionForm.open = true;
    }, { signal: listeners.signal });
  }
}

/** The filter strip keeps its bar when only the selection changes, and swaps when the preset does. */
function updateStrip(next: Document): void {
  if (!floatingNav) return;
  const current = floatingNav.querySelector<HTMLElement>('[data-filter-strip]');
  const replacement = next.querySelector<HTMLElement>('.catalog-floating-navigation [data-filter-strip]');
  const instance = current ? navbars.get(current) : undefined;
  const hrefsOf = (nav: HTMLElement, extra: readonly Element[] = []): string[] =>
    [...new Set([...nav.querySelectorAll('a'), ...extra].map(link => link.getAttribute('data-catalog-destination') ?? ''))].sort();
  if (current && replacement && instance
      && hrefsOf(current, instance.overflowItems).join() === hrefsOf(replacement).join()) {
    const selected = replacement.querySelector('a[aria-current]')?.getAttribute('data-catalog-destination');
    const links = [...new Set([...current.querySelectorAll<HTMLAnchorElement>('a'), ...instance.overflowItems.filter((item): item is HTMLAnchorElement => item instanceof HTMLAnchorElement)])];
    for (const link of links) {
      const next = replacement.querySelector<HTMLAnchorElement>(`a[data-catalog-destination="${CSS.escape(link.dataset.catalogDestination ?? '')}"]`);
      if (next) link.href = next.href;
      link.toggleAttribute('aria-current', link.dataset.catalogDestination === selected);
      if (link.dataset.catalogDestination === selected) link.setAttribute('aria-current', 'page');
    }
    instance.sync();
    return;
  }
  if (current) {
    instance?.destroy();
    navbars.delete(current);
    current.remove();
  }
  if (replacement) {
    floatingNav.prepend(replacement);
    renderIcons(replacement);
    mountNavbars(floatingNav);
  }
}

function updateNavbars(next: Document): void {
  if (!floatingNav) return;
  updateStrip(next);
  const current = floatingNav.querySelector<HTMLElement>('[data-catalog-navbar]:not([data-filter-strip])');
  const replacement = next.querySelector<HTMLElement>('.catalog-floating-navigation [data-catalog-navbar]:not([data-filter-strip])');
  const instance = current ? navbars.get(current) : undefined;
  const currentLinks = current
    ? [...current.querySelectorAll<HTMLAnchorElement>('a[data-catalog-destination]'),
        ...(instance?.overflowItems.filter((item): item is HTMLAnchorElement => item instanceof HTMLAnchorElement) ?? [])]
    : [];
  const nextLinks = replacement?.querySelectorAll<HTMLAnchorElement>('a[data-catalog-destination]') ?? [];
  const byDestination = new Map(currentLinks.map(link => [link.dataset.catalogDestination, link]));
  if (current && replacement && byDestination.size === nextLinks.length
      && Array.from(nextLinks).every(link => byDestination.get(link.dataset.catalogDestination)?.getAttribute('href') === link.getAttribute('href'))) {
    for (const link of nextLinks) {
      const previous = byDestination.get(link.dataset.catalogDestination);
      if (!previous) continue;
      if (link.hasAttribute('aria-current')) previous.setAttribute('aria-current', 'page');
      else previous.removeAttribute('aria-current');
    }
    instance?.sync();
    return;
  }
  if (current) {
    instance?.destroy();
    navbars.delete(current);
    if (replacement) current.replaceWith(replacement);
    else current.remove();
  } else if (replacement) floatingNav.append(replacement);
  renderIcons(floatingNav);
  mountNavbars(floatingNav);
}

let pendingVisit: AbortController | undefined;
let pollId: number | undefined;
const scrollHistory = new Map<string, number>();
const catalogPath = location.pathname;

function readPage(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

function replacePage(next: Document): boolean {
  const currentMain = document.querySelector('main');
  const nextMain = next.querySelector('main');
  if (!currentMain || !nextMain) return false;

  const currentDetail = currentMain.querySelector<HTMLElement>('[data-detail-content]');
  const nextDetail = nextMain.querySelector<HTMLElement>('[data-detail-content]');
  const sameDetail = Boolean(currentDetail && nextDetail && currentDetail.dataset.detailContent === nextDetail.dataset.detailContent);
  if (sameDetail && currentDetail && nextDetail) {
    if (!viewTransitions()) nextDetail.classList.add('catalog-swapped');
    currentDetail.replaceWith(nextDetail);
    currentMain.querySelector('[data-scan-status]')?.remove();
    const status = nextMain.querySelector('[data-scan-status]');
    if (status) nextDetail.before(status);
    renderIcons(nextDetail);
    renderRelativeTimes(nextDetail);
    mountNavbars(nextDetail);
    // Settings tabs carry form controls whose listeners live in initializePage.
    if (nextDetail.dataset.detailContent === 'settings') initializePage();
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
  applyBars();
  syncThemeControl();
  topShown = !topShown;
  updateTopButton();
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
    const response = await fetch(current, { cache: 'no-store' });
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
  pendingVisit?.abort();
  const controller = new AbortController();
  pendingVisit = controller;
  const main = document.querySelector('main');
  main?.setAttribute('aria-busy', 'true');
  try {
    const response = await fetch(url, {
      method: body ? 'POST' : 'GET', body, signal: controller.signal, cache: 'no-store',
    });
    if (!response.ok) throw new Error('Catalog request failed.');
    const next = readPage(await response.text());
    if (controller.signal.aborted) return;
    if (!next.querySelector('main') || !next.querySelector('.catalog-floating-navigation')) {
      throw new Error('Catalog response was incomplete.');
    }
    const listPage = (href: string): boolean => {
      const params = new URL(href).searchParams;
      return !params.has('library') && !params.has('settings') && !params.has('admin') && !params.has('review');
    };
    // Changing a filter, preset, sort or page of the list keeps your place instead of jumping to the top.
    const keepPosition = keepsPosition() && listPage(location.href) && listPage(url.href) ? scrollY : null;
    if (mode === 'push') {
      scrollHistory.set(location.href, scrollY);
      const target = new URL(response.url);
      target.hash = url.hash;
      if (target.href !== location.href) history.pushState({ catalogVisit: true }, '', target);
    }
    const swap = (): void => {
      const sameDetail = replacePage(next);
      if (mode === 'pop') scrollTo(0, scrollHistory.get(location.href) ?? 0);
      else if (!revealAnchor(location.hash) && !body) {
        if (keepPosition !== null) {
          scrollTo(0, keepPosition);
        } else if (!sameDetail) {
          scrollTo(0, 0);
          const heading = document.querySelector<HTMLElement>('main h1');
          heading?.setAttribute('tabindex', '-1');
          heading?.focus({ preventScroll: true });
        } else if (scrollY > 0) {
          document.querySelector('[data-detail-content]')?.scrollIntoView({ block: 'start' });
        }
      }
    };
    await smoothly(swap);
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
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!link || link.target || link.hasAttribute('download')) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.pathname !== catalogPath || (url.search === location.search && url.hash)) return;
  event.preventDefault();
  if (url.href !== location.href) void visit(url, 'push');
});

document.addEventListener('submit', event => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const action = event.submitter instanceof HTMLButtonElement ? event.submitter.value : '';
  const scan = form.method === 'post' && ['discover', 'refresh-all', 'refresh'].includes(action);
  if (form.id !== 'catalog-query' && !scan) return;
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
initializePage();
scheduleScanCheck();
