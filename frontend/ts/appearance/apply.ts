/** Draws the visitor's choices on <html>. Used by the head script and again whenever a choice changes. */
import { palette, textOn } from './colors.js';
import { ROOT_CHOICES } from './root-choices.js';

/** Reads a saved choice. `null` means the default. */
export type ReadChoice = (key: string) => string | null;

const EDGES = ['top', 'bottom', 'left', 'right'] as const;
export type NavbarEdge = (typeof EDGES)[number];

/** The swatches Settings offers ('' is the design's own). Anything else saved earlier is ignored. */
const ACCENTS = ['#5865f2', '#3ba55d', '#eb459e', '#ed4245', '#00a8fc', '#9b84ff'];
const PALETTES = ['iris', 'lagoon', 'berry', 'citrus', 'ocean', 'forest', 'crimson', 'amber', 'slate', 'custom'];
const CUSTOM = '#6045ba';
/** Discord's themes that are light. The others are dark, whatever the color mode is. */
const LIGHT_THEMES = 'mint-apple citrus-sherbert retro-raincloud hanami sunrise cotton-candy lofi-vibes desert-khaki'.split(' ');
const TINT = 45;

/** The defaults of the choices that aren't a plain attribute. */
export const FALLBACKS: Record<string, string> = {
  'discord-libraries-accent': '', 'catalog-material': PALETTES[0], 'catalog-custom': CUSTOM, 'catalog-glass': String(TINT),
  'catalog-navbar-position': '', 'catalog-start-tab': 'home', 'catalog-remember-scroll': 'on',
  'catalog-remember-tabs': 'on',
  // Stays in the browser: another device can be faster.
  'catalog-motion-auto': 'on',
};

const root = document.documentElement;

/** When `core/frame-rate.ts` last found this device too slow. After a month it gets another chance. */
export const SLOW_KEY = 'shelf-slow-device';
const MONTH = 30 * 24 * 60 * 60 * 1000;

function slowDevice(): boolean {
  if ((navigator.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2) return true;
  try { return Date.now() - Number(localStorage.getItem(SLOW_KEY)) < MONTH; } catch { return false; }
}

export const wantsMotionToAdapt = (read: ReadChoice): boolean => read('catalog-motion-auto') !== 'off';

function setAttribute(name: string, value: string | undefined): void {
  if (value === undefined) root.removeAttribute(`data-${name}`);
  else if (root.getAttribute(`data-${name}`) !== value) root.setAttribute(`data-${name}`, value);
}

function setProperty(name: string, value: string | undefined): void {
  if (value === undefined) root.style.removeProperty(name);
  else if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value);
}

export const accentOf = (read: ReadChoice): string => {
  const accent = (read('discord-libraries-accent') ?? '').toLowerCase();
  return ACCENTS.includes(accent) ? accent : '';
};

export const paletteOf = (read: ReadChoice): string => {
  const color = read('catalog-material') ?? '';
  return PALETTES.includes(color) ? color : PALETTES[0];
};

export const customColorOf = (read: ReadChoice): string => {
  const color = read('catalog-custom') ?? '';
  return /^#[0-9a-f]{6}$/i.test(color) ? color : CUSTOM;
};

export function tintOf(read: ReadChoice): number {
  const tint = read('catalog-glass') ?? '';
  // Early versions saved two names instead of a percentage.
  if (tint === 'clear') return 0;
  if (tint === 'opaque') return 100;
  return /^(100|\d{1,2})$/.test(tint) ? Number(tint) : TINT;
}

export function navbarPositionOf(read: ReadChoice): NavbarEdge {
  // Discord has one layout: a phone shows its lists or a channel, and no bar under it.
  if (root.dataset.style === 'server') return 'left';
  const position = EDGES.find(edge => edge === read('catalog-navbar-position'));
  if (position) return position;
  const { style } = root.dataset;
  if (style === 'material') return matchMedia('(min-width: 840px)').matches ? 'left' : 'bottom';
  if (style === 'glass' || !matchMedia('(min-width: 900px)').matches) return 'bottom';
  return style === 'discord' ? 'left' : 'top';
}

export function applyNavbarPosition(read: ReadChoice): void {
  const position = navbarPositionOf(read);
  setAttribute('navbar-position', position === 'bottom' ? undefined : position);
}

export function applyAppearance(read: ReadChoice): void {
  for (const [key, [attribute, , ...others]] of ROOT_CHOICES) {
    setAttribute(attribute, others.find(value => value === read(key)));
  }
  const { style, discordTheme } = root.dataset;
  if (discordTheme && (style === 'discord' || style === 'server')) setAttribute('theme', LIGHT_THEMES.includes(discordTheme) ? 'light' : 'dark');
  // A message has one shape. What was chosen for the cards of other designs stays saved.
  if (style === 'server') for (const name of ['catalog-result-view', 'catalog-grid-columns', 'card-banner-placement', 'catalog-section-navbar-bottom']) setAttribute(name, undefined);
  applyNavbarPosition(read);
  setAttribute('motion', wantsMotionToAdapt(read) && slowDevice() ? 'off' : undefined);

  // Material takes its accent from its palette.
  const accent = root.dataset.style === 'material' ? '' : accentOf(read);
  setProperty('--accent', accent || undefined);
  setProperty('--on-accent', accent ? textOn(accent) : undefined);

  const color = paletteOf(read);
  setAttribute('material', color);
  for (const [name, value] of Object.entries(palette(customColorOf(read)))) {
    setProperty(name, color === 'custom' ? value : undefined);
  }
  setProperty('--tint', `${tintOf(read)}%`);
}
