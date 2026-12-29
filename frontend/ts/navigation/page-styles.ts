/** Loads the next page's stylesheets without restyling the page that is still there. */

const PAGE_STYLES = 'link[rel="stylesheet"][data-page-style]';
const WAITING = 'not all';
const loading = new WeakMap<HTMLLinkElement, Promise<void>>();
const hrefOf = (link: Element): string => link.getAttribute('href') ?? '';

/** The rules every page has, which come after a page's own. */
const sharedStyles = (): Element | null => document.head.querySelector('[data-after-page-styles]');

function addStylesheet(href: string, before: Element | null, attributes: Record<string, string> = {}): HTMLLinkElement {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  for (const [name, value] of Object.entries(attributes)) link.setAttribute(name, value);
  link.href = href;
  loading.set(link, new Promise((resolve, reject) => {
    link.onload = () => resolve();
    link.onerror = () => {
      link.remove();
      reject(new Error('A stylesheet failed to load.'));
    };
  }));
  document.head.insertBefore(link, before);
  return link;
}

/** For something that is added to the page later, such as the What's new tour. */
export async function loadStylesheet(href: string, before: Element | null = sharedStyles()): Promise<void> {
  const present = [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].find(link => hrefOf(link) === href);
  // One that is on its way is waited for too.
  await loading.get(present ?? addStylesheet(href, before));
}

/** `loaded` settles when the styles are there. `apply` switches to them, together with the page. */
export function preparePageStyles(next: Document): { loaded: Promise<unknown>; apply(): void } {
  const wanted = [...next.head.querySelectorAll(PAGE_STYLES)].map(hrefOf);
  const present = new Map([...document.head.querySelectorAll<HTMLLinkElement>(PAGE_STYLES)].map(link => [hrefOf(link), link]));
  // The order decides which rule wins, so new ones go where a full page load has them.
  let before = sharedStyles();
  const links = [...wanted].reverse().map(href => {
    const kept = present.get(href);
    // One that was kept from an earlier page can stand on the wrong side of the others.
    const inPlace = kept && (!before || kept.compareDocumentPosition(before) & Node.DOCUMENT_POSITION_FOLLOWING);
    // Browsers fetch stylesheets that don't match last, unless they are told otherwise.
    const link = inPlace ? kept : addStylesheet(href, before, { media: WAITING, fetchpriority: 'high', 'data-page-style': '' });
    before = link;
    return link;
  });
  return {
    loaded: Promise.all(links.map(link => loading.get(link))),
    apply() {
      for (const link of document.head.querySelectorAll<HTMLLinkElement>(PAGE_STYLES)) {
        // The others stay for the next time: fetching and reading them again takes longer than the page itself.
        const media = links.includes(link) ? 'all' : WAITING;
        if ((link.media || 'all') !== media) link.media = media;
      }
    },
  };
}

/** Gets the stylesheets of the pages that most people open next, once this page has nothing left to do. */
export function fetchStylesAhead(): void {
  const { nextStyles, saveData } = document.documentElement.dataset;
  if (!nextStyles || saveData !== undefined) return;
  const present = new Set([...document.head.querySelectorAll(PAGE_STYLES)].map(hrefOf));
  for (const href of nextStyles.split(' ')) {
    if (present.has(href)) continue;
    loading.get(addStylesheet(href, sharedStyles(), { media: WAITING, fetchpriority: 'low', 'data-page-style': '' }))!
      .catch(() => { /* The page that needs it asks again. */ });
  }
}
