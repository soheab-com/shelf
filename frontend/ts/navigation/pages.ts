/** Gets pages: from memory when going back, from a press that is already on its way, or from the server. */
import { isListing, isPersonal } from './routes.js';

export interface LoadedPage {
  /** Where the server ended up, after redirects. */
  url: URL;
  html: string;
}

async function request(url: URL, signal: AbortSignal, body?: URLSearchParams, cache: RequestCache = 'no-store'): Promise<LoadedPage> {
  const response = await fetch(url, { method: body ? 'POST' : 'GET', body, signal, cache });
  if (!response.ok) throw new Error('Shelf request failed.');
  return { url: new URL(response.url), html: await response.text() };
}

// Pages seen in the last minute, in this tab only.
const KEEP_FOR = 60_000;
const KEEP = 6;
type Recall = (signal: AbortSignal) => LoadedPage | Promise<LoadedPage>;
const seen = new Map<string, { recall: Recall; until: number; cookies: string }>();
const keyOf = (url: URL): string => url.pathname + url.search;

function remember(url: URL, recall: Recall): void {
  if (isPersonal(url)) return;
  const key = keyOf(url);
  seen.delete(key);
  if (seen.size >= KEEP) seen.delete(seen.keys().next().value!);
  seen.set(key, { recall, until: performance.now() + KEEP_FOR, cookies: document.cookie });
}

export function rememberPage(page: LoadedPage): void { remember(page.url, () => page); }

/** The page this tab opened with. The browser still has it, so there is no copy to make. */
export function rememberFirstPage(): void {
  const url = new URL(location.href);
  remember(url, signal => request(url, signal, undefined, 'force-cache'));
}

/** Call when something on a page has changed on the server. */
export function forgetPages(): void { seen.clear(); }

function known(url: URL): Recall | undefined {
  const entry = seen.get(keyOf(url));
  return entry && entry.until > performance.now() && entry.cookies === document.cookie ? entry.recall : undefined;
}

document.addEventListener('visibilitychange', () => { if (document.hidden) forgetPages(); });
document.addEventListener('submit', event => {
  if (event.target instanceof HTMLFormElement && event.target.method === 'post') forgetPages();
}, { capture: true });

// A page can be asked for when the pointer goes down, which is about 0.1 s before the click.
interface Press { href: string; page: Promise<LoadedPage>; abort: AbortController }
let pressed: Press | undefined;

/** Returns a function to call when the press didn't become a click. */
export function pressPage(url: URL): () => void {
  pressed?.abort.abort();
  const abort = new AbortController();
  const press: Press = { href: url.href, page: request(url, abort.signal), abort };
  press.page.catch(() => { /* The click asks again. */ });
  pressed = press;
  return () => {
    if (pressed !== press) return;
    pressed = undefined;
    abort.abort();
  };
}

/** Going back, or returning to a list, shows it as it was. */
const recalled = (url: URL, back: boolean): Recall | undefined =>
  back || (isListing(url) && !isListing(new URL(location.href))) ? known(url) : undefined;
export const isAtHand = (url: URL, back: boolean): boolean => recalled(url, back) !== undefined;

export async function loadPage(url: URL, signal: AbortSignal, { back = false, body }: { back?: boolean; body?: URLSearchParams } = {}): Promise<LoadedPage> {
  if (body) return request(url, signal, body);
  const recall = recalled(url, back);
  if (recall) return recall(signal);
  const press = pressed?.href === url.href ? pressed : undefined;
  if (!press) return request(url, signal);
  pressed = undefined;
  signal.addEventListener('abort', () => press.abort.abort(), { once: true });
  return press.page.catch(() => request(url, signal));
}
