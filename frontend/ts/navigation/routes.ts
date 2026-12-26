/** Which addresses Shelf opens in place, and what identifies a list of libraries. */
import { base } from '../core/base.js';

const trimmed = ({ pathname }: URL): string => pathname.replace(/\/+$/, '') || '/';

export function opensInPlace(url: URL): boolean {
  if (url.origin !== location.origin) return false;
  const path = trimmed(url);
  return (path === base || path.startsWith(`${base}/`))
    && !/^\/(auth|assets)\//.test(path.slice(base.length)) && path !== `${base}/summary.json`;
}

/** Pages that must be fresh every time. */
export const isPersonal = (url: URL): boolean => /^\/(settings|admin|auth)(\/|$)/.test(trimmed(url).slice(base.length));

export const isListing = (url: URL): boolean => trimmed(url) === (base || '/');

/** `/library/owner/name`, whichever of its tabs `url` is. */
export const libraryPath = (url: URL): string | undefined =>
  new RegExp(`^${base}/library/[^/]+/[^/]+`).exec(url.pathname)?.[0];

const LISTING_PARAMETERS = new Set([
  'q', 'language', 'sort', 'direction', 'kind', 'fork', 'status', 'license', 'feature', 'resources', 'activity',
  'custom_activity', 'min_stars', 'parent', 'dependency', 'upstream', 'health', 'min_health', 'view', 'group',
  'group_view', 'p', 'size', 'preview', 'tabsearch', 'within', 'browse',
]);

/** The same for every address of one list. `undefined` when it isn't a list, or not only that. */
export function listingKey(url: URL): string | undefined {
  if (url.origin !== location.origin || !isListing(url)) return undefined;
  return [...url.searchParams.keys()].every(key => LISTING_PARAMETERS.has(key)) ? base + url.search : undefined;
}
