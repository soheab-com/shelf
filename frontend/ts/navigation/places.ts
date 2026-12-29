/**
 * Each tab of the bar goes back to the page you last had open in it, like the tabs of an app: Libraries returns to the
 * library you were reading. The tab you are in always goes to its own first page. It lasts as long as this browser tab.
 */
import { pointOut } from '../components/tips.js';
import { choiceValue } from '../core/choices.js';
import { onPageLeave } from '../core/page.js';
import { isListing } from './routes.js';

interface Place {
  /** Without the domain. */
  href: string;
  /** The picture the bar shows for it, and its name, when it is a library. */
  picture?: string;
  name?: string;
}
interface Memory {
  places: Record<string, Place>;
  /** The tab that was tapped to go back to its page, until that page is there. */
  returning?: string;
}

const STORAGE_KEY = 'shelf-tab-places';
export const CHOICE = 'catalog-remember-tabs';
const CURRENT = '[aria-current="page"], [aria-current="location"], [data-navbar-active="true"]';
/** Home is one page. */
const WITHOUT = new Set(['all', 'catalog']);
/** What an address says about something that just happened. Coming back later, it isn't true any more. */
const PASSING = ['refresh', 'refresh_error', 'submitted', 'suggestion_error', 'sent', 'done', 'failed', 'surprise', 'feedback_result'];

const enabled = (): boolean => choiceValue(CHOICE) !== 'off';
const keyOf = (link: HTMLElement | null | undefined): string | undefined => {
  const key = link?.dataset.catalogDestination;
  return key && !WITHOUT.has(key) ? key : undefined;
};

function load(): Memory {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Memory | null;
    if (saved?.places) return saved;
  } catch { /* It starts empty. */ }
  return { places: {} };
}
const memory = load();
function save(): void {
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memory)); } catch { /* It lasts until the page is loaded again. */ }
}

/** The tab the shown page belongs to, and what the bar shows for it. */
let tab: string | undefined;
let shows: Omit<Place, 'href'> = {};
let returned = false;

function keepPlace(): void {
  if (!tab || !enabled()) return;
  const url = new URL(location.href);
  for (const name of PASSING) url.searchParams.delete(name);
  memory.places[tab] = { href: url.pathname + url.search, ...shows };
  save();
}

/** For when something else was chosen for `key` than what its tab goes back to: from now on it opens its first page. */
export function forgetPlace(key: string): void {
  if (key === tab || !memory.places[key]) return;
  delete memory.places[key];
  save();
  for (const link of document.querySelectorAll<HTMLAnchorElement>(`a[data-catalog-destination="${CSS.escape(key)}"][data-tab-place]`)) {
    link.search = '';
    link.removeAttribute('data-tab-place');
  }
}

/** Call with the server's bar of a page that is shown. */
export function enterPage(nav: HTMLElement): void {
  const link = nav.querySelector<HTMLElement>(`[data-catalog-destination]:is(${CURRENT})`);
  tab = keyOf(link);
  shows = {
    picture: link?.querySelector<HTMLImageElement>('.navbar-library-avatar')?.getAttribute('src') ?? undefined,
    name: link?.getAttribute('aria-label')?.split(', current repository ')[1],
  };
  returned = Boolean(tab && memory.returning === tab);
  // The page that was remembered is gone, or belongs to another tab by now.
  if (memory.returning && memory.returning !== tab) delete memory.places[memory.returning];
  delete memory.returning;
  save();
  keepPlace();
}

/** Points the other tabs at the pages that were open in them. */
export function pointTabs(nav: HTMLElement): void {
  if (!enabled()) return;
  for (const link of nav.querySelectorAll<HTMLAnchorElement>('a[data-catalog-destination]')) {
    const place = memory.places[keyOf(link) ?? ''];
    if (!place || link.matches(CURRENT)) continue;
    // As a Discord server, a library is in the server list already and has no bar to tap a second time on.
    if (place.name && document.documentElement.dataset.style === 'server') continue;
    const there = new URL(place.href, location.href);
    // From one list to another, the filters come along instead.
    if (there.href === link.href || (isListing(there) && isListing(new URL(location.href)))) continue;
    link.setAttribute('href', place.href);
    link.setAttribute('data-tab-place', '');
    if (place.name) link.setAttribute('aria-label', `${link.querySelector('[data-navbar-label]')?.firstChild?.textContent?.trim()}, back to ${place.name}`);
    const icon = link.querySelector<HTMLElement>('[data-navbar-icon]');
    if (!place.picture || !icon) continue;
    const picture = new Image();
    picture.className = 'navbar-library-avatar';
    picture.alt = '';
    picture.referrerPolicy = 'no-referrer';
    picture.src = place.picture;
    // In More, nobody would see where it leads. But with several of these, there isn't always room for all.
    link.dataset.navbarOverflow = 'last';
    icon.removeAttribute('data-icon');
    icon.replaceChildren(picture);
  }
}

/** How often someone was told that a second tap starts over. They know it once they did it. */
const HINTED = 'shelf-tab-hint';
const TIMES = 3;
const hinted = (): number => { try { return Number(localStorage.getItem(HINTED)); } catch { return TIMES; } };
const setHinted = (times: number): void => { try { localStorage.setItem(HINTED, String(times)); } catch { /* It isn't said at all then. */ } };

/** After a tab went back to its page: how to get to its first page instead. */
export function hintReturn(bar: HTMLElement, signal: AbortSignal): void {
  if (!returned || hinted() >= TIMES) return;
  // The page is still being scrolled back to where it was.
  const timer = setTimeout(() => {
    const link = [...bar.querySelectorAll<HTMLElement>(`[data-catalog-destination="${CSS.escape(tab!)}"]`)].find(each => each.checkVisibility());
    const label = link?.querySelector('[data-navbar-label]')?.firstChild?.textContent?.trim();
    if (link && label && pointOut(link, `You’re back ${shows.name ? `at ${shows.name}` : 'where you were'}. Tap ${label} again to start over.`)) setHinted(hinted() + 1);
  }, 700);
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
}

/** Call for every link that opens a page. Says whether it is a tab that goes back to its page. */
export function followsPlace(link: HTMLElement): boolean {
  const returns = link.hasAttribute('data-tab-place');
  if (!returns && tab && link.closest('[data-navbar-section]') && keyOf(link) === tab) setHinted(TIMES);
  memory.returning = returns ? keyOf(link) : undefined;
  save();
  return returns;
}

export function forgetPlaces(): void {
  memory.places = {};
  delete memory.returning;
  save();
}

// Filters and tabs change the address without another page.
onPageLeave(() => { keepPlace(); return undefined; });
addEventListener('pagehide', keepPlace);
