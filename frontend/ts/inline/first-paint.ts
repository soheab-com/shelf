/**
 * Runs in the page's head, so the visitor's choices are there before anything is drawn.
 * The build inlines it into the base template; keep it small.
 */
import { applyAppearance } from '../appearance/apply.js';
import { drawDesign } from '../appearance/drawings.js';

window.shelfChoice = key => {
  const account = window.shelfPreferences;
  if (account?.values && account.keys.includes(key)) return account.values[key] ?? null;
  try { return localStorage.getItem(key); } catch { return null; }
};

const { dataset } = document.documentElement;
if ((navigator.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2) dataset.motion = 'off';
if (navigator.connection?.saveData) dataset.saveData = '';
applyAppearance(window.shelfChoice);
window.shelfDraw = drawDesign;
drawDesign();

// Without this the font is only fetched once every stylesheet is in, and the text is drawn twice.
// A name that isn't one of Shelf's own fonts, like "system", loads nothing.
const font = dataset.catalogFont?.replaceAll('-', ' ') ?? { material: 'Roboto Flex', classic: 'Inter', glass: 'system', discord: 'Figtree', burgundy: 'Cabin' }[dataset.style ?? ''] ?? 'DM Sans';
void document.fonts?.load(`1rem "${font}"`);
if (dataset.style === 'burgundy' && !dataset.catalogFont) void document.fonts?.load('1rem "Young Serif"');

// The Glass design has its own navigation bar. Fetch it along with the main script.
if (dataset.style === 'glass' && dataset.glassNavbar && !dataset.navbarPosition?.match(/left|right/)) {
  const preload = document.createElement('link');
  preload.rel = 'modulepreload';
  preload.href = dataset.glassNavbar;
  document.head.append(preload);
}
