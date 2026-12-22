/**
 * What two pages share keeps its place in a page change. A library's avatar, name and banner travel from its
 * card into its page and back, and the tabs glide to where they are next. The view transition does the moving;
 * this only says which elements are the same thing.
 */
import { base } from '../core/base.js';
import { reducedMotion } from '../core/motion.js';

const NAMES = ['avatar', 'name', 'banner'] as const;
type Part = typeof NAMES[number];
type Parts = Partial<Record<Part, HTMLElement>>;

const inView = (element: HTMLElement): boolean => {
  const { top, bottom, width } = element.getBoundingClientRect();
  return width > 0 && bottom > 0 && top < innerHeight;
};

function find(owner: Element, selectors: Record<Part, string>): Parts {
  const parts: Parts = {};
  for (const part of NAMES) {
    const element = owner.querySelector<HTMLElement>(selectors[part]);
    if (element && inView(element)) parts[part] = element;
  }
  return parts;
}

/** The library's parts as they are on the screen now: in its own page's header, or in a card that links to it. */
function partsOf(path: string): Parts {
  const header = document.querySelector('main .library-page [data-library-header]');
  if (header) return find(header, { avatar: '.language-tile', name: '.cover-name h1', banner: '.cover-banner__art' });
  // A book from Home's shelf is out of the page by now: the others are about to fall.
  for (const link of document.querySelectorAll<HTMLAnchorElement>('main a[href], .falling-books a[href]')) {
    if (link.pathname !== path) continue;
    const card = link.closest('.library-card') ?? link;
    const parts = find(card, { avatar: '.language-tile, .book > img', name: 'h3', banner: '.banner-frame' });
    if (parts.avatar) return parts;
  }
  return {};
}

/** `/library/owner/name`, whichever of its tabs `url` is. */
const libraryPath = (url: URL): string | undefined =>
  new RegExp(`^${base}/library/[^/]+/[^/]+`).exec(url.pathname)?.[0];

/** The tabs under a page's title, when they're on the screen. */
function tabs(): HTMLElement | undefined {
  const nav = document.querySelector<HTMLElement>('main .section-tabs:not(.section-tabs--activity, [hidden])');
  return nav && inView(nav) ? nav : undefined;
}

/** Names the shared parts around a page change. Call `before`, change the page, call `after`, and `clear` at the end. */
export function sharedParts(from: URL, to: URL): { before(): void; after(): void; clear(): void } {
  // The library that is opened or left. Between the tabs of one library, that is the same one.
  const opened = libraryPath(to), left = libraryPath(from);
  const path = reducedMotion('shared') || (opened && left && opened !== left) ? undefined : opened ?? left;
  let named: HTMLElement[] = [];
  let shown: Parts = {};
  let tabsLabel: string | null | undefined;
  const clear = (): void => {
    for (const element of named) element.style.removeProperty('view-transition-name');
    named = [];
  };
  const name = (element: HTMLElement | undefined, as: string): void => {
    if (!element) return;
    element.style.setProperty('view-transition-name', as);
    named.push(element);
  };
  return {
    before() {
      if (path) shown = partsOf(path);
      for (const part of NAMES) name(shown[part], `library-${part}`);
      const nav = tabs();
      name(nav, 'section-tabs');
      tabsLabel = nav?.getAttribute('aria-label');
    },
    after() {
      clear();
      const parts = path ? partsOf(path) : {};
      for (const part of NAMES) if (shown[part]) name(parts[part], `library-${part}`);
      const nav = tabs();
      if (tabsLabel && nav?.getAttribute('aria-label') === tabsLabel) name(nav, 'section-tabs');
    },
    clear,
  };
}
