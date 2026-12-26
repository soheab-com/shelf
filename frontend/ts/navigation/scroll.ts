/** Keeps your place when you go back, reload or change a filter. */
import { choiceValue } from '../core/choices.js';
import { listingKey } from './routes.js';

interface Position {
  top: number;
  /** In a list: the first card in view, because what is above it can change height. */
  card?: { href: string; offset: number };
}

const positions = new Map<string, Position>();
const keyOf = (url: URL): string => listingKey(url) ?? url.href;
const titleOf = (card: Element): HTMLAnchorElement | null => card.querySelector('.card-title');
const jump = (top: number): void => scrollTo({ top, behavior: 'instant' });

/** How far below the top of the window it stands, or will stand when the page change that moves it is over. */
function topOf(element: HTMLElement): number {
  let top = -scrollY;
  for (let each: Element | null = element; each instanceof HTMLElement; each = each.offsetParent) top += each.offsetTop;
  return top;
}

export function rememberPosition(url: URL): void {
  const position: Position = { top: scrollY };
  if (scrollY > 0 && listingKey(url)) {
    for (const card of document.querySelectorAll<HTMLElement>('.library-card')) {
      const top = topOf(card);
      if (top + card.offsetHeight <= 0) continue;
      const title = titleOf(card);
      if (title && top < innerHeight) position.card = { href: title.href, offset: top };
      break;
    }
  }
  positions.set(keyOf(url), position);
}

export const positionOf = (url: URL): Position | undefined => positions.get(keyOf(url));

export function restorePosition({ top, card }: Position): void {
  const target = card && [...document.querySelectorAll<HTMLElement>('.library-card')].find(each => titleOf(each)?.href === card.href);
  if (!card || !target) {
    jump(top);
    return;
  }
  const align = (): void => {
    const delta = topOf(target) - card.offset;
    if (Math.abs(delta) >= 1) jump(scrollY + delta);
  };
  align();
  // The compact mobile controls and banners may finish laying out on the first frame.
  requestAnimationFrame(() => requestAnimationFrame(() => { if (target.isConnected) align(); }));
}

/** Finds what an address points at, and opens the panel it is in. */
export function openPanelAt(hash: string): HTMLElement | null {
  const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  const panel = target?.closest('details');
  if (panel) panel.open = true;
  return target;
}

export function revealAnchor(hash: string): boolean {
  const target = openPanelAt(hash);
  if (!target) return false;
  target.scrollIntoView({ behavior: 'instant' });
  return true;
}

// Reloads: the position is saved for this tab when the page is left or hidden, and put back once the page is there.
history.scrollRestoration = 'manual';
const STORAGE_KEY = 'shelf-reload-position';
const enabled = (): boolean => choiceValue('catalog-remember-scroll') !== 'off';

function savePosition(): void {
  if (!enabled()) return;
  const url = new URL(location.href);
  rememberPosition(url);
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ href: url.href, position: positionOf(url) }));
  } catch { /* Without storage, reloads start at the top. */ }
}
addEventListener('pagehide', savePosition);
document.addEventListener('visibilitychange', () => { if (document.hidden) savePosition(); });

export function restoreAfterReload(): void {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (!enabled() || location.hash || (entry && entry.type !== 'reload' && entry.type !== 'back_forward')) return;
  let saved: { href: string; position?: Position } | null;
  try { saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null'); } catch { return; }
  const position = saved?.href === location.href ? saved.position : undefined;
  if (!position) return;
  restorePosition(position);
  // Late images and fonts can shift the page. Align once more when everything has loaded.
  if (document.readyState !== 'complete') addEventListener('load', () => restorePosition(position), { once: true });
}
