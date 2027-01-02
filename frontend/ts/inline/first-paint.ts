/**
 * Runs in the page's head, so the visitor's choices are there before anything is drawn.
 * The build inlines it into the base template; keep it small.
 */
import { applyAppearance } from '../appearance/apply.js';
import { drawDesign, redraw } from '../appearance/drawings.js';
import { ROOT_CHOICES } from '../appearance/root-choices.js';

// A shared link can bring a design: ?theme=server. `linked-style.ts` saves it once the page is there.
const address = new URL(location.href), wanted = address.searchParams.get('theme')?.toLowerCase();
if (wanted) {
  if (ROOT_CHOICES.get('catalog-style')!.slice(1).includes(wanted)) window.shelfLinkedStyle = wanted;
  address.searchParams.delete('theme');
  history.replaceState(history.state, '', address);
}

window.shelfChoice = key => {
  if (key === 'catalog-style' && window.shelfLinkedStyle) return window.shelfLinkedStyle;
  const account = window.shelfPreferences;
  if (account?.values && account.keys.includes(key)) return account.values[key] ?? null;
  try { return localStorage.getItem(key); } catch { return null; }
};

const { dataset } = document.documentElement;
if (navigator.connection?.saveData) dataset.saveData = '';
applyAppearance(window.shelfChoice);
// Before the page is drawn, or it would jump when the question leaves (reviews/support.ts).
try { if (localStorage.getItem('shelf-support-done') === dataset.supportRound) dataset.supportDone = ''; } catch { /* It is asked again. */ }
window.shelfDraw = drawDesign;
window.shelfRedraw = redraw;
drawDesign();

// Without this the font is only fetched once every stylesheet is in, and the text is drawn twice.
// A name that isn't one of Shelf's own fonts, like "system", loads nothing.
const font = dataset.catalogFont?.replaceAll('-', ' ') ?? { material: 'Roboto Flex', classic: 'Inter', glass: 'system', discord: 'Figtree', server: 'Figtree', burgundy: 'Cabin' }[dataset.style ?? ''] ?? 'DM Sans';
void document.fonts?.load(`1rem "${font}"`);
if (dataset.style === 'burgundy' && !dataset.catalogFont) void document.fonts?.load('1rem "Young Serif"');

// The Glass design has its own navigation bar. Fetch it along with the main script.
if (dataset.style === 'glass' && dataset.glassNavbar && !dataset.navbarPosition?.match(/left|right/)) {
  const preload = document.createElement('link');
  preload.rel = 'modulepreload';
  preload.href = dataset.glassNavbar;
  document.head.append(preload);
}
