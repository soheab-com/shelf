/**
 * The life of a page. Shelf swaps pages in place, so a feature can't set itself up once at load.
 * It registers here instead, and runs for every page that is shown.
 */

/** `signal` aborts when the page is left, which removes the listeners that were added with it. */
type PageSetup = (signal: AbortSignal) => void;
type ContentSetup = (root: ParentNode) => void;
/** Runs just before a page change is pictured. What it returns runs once the next page is there. */
type PageLeaver = (to: URL) => (() => void) | undefined;

const contentSetups: ContentSetup[] = [];
const pageSetups: PageSetup[] = [];
const layoutSetups: PageSetup[] = [];
const leavers: PageLeaver[] = [];
let current: AbortController | undefined;

/**
 * Finishes markup wherever it turns up: a whole page, a tab's panel or refreshed search results.
 * It can see the same element more than once.
 */
export function onContent(setup: ContentSetup): void { contentSetups.push(setup); }

export function onPage(setup: PageSetup): void { pageSetups.push(setup); }

/** For features that measure the page. They run last, so the browser lays the new page out once. */
export function onPageLayout(setup: PageSetup): void { layoutSetups.push(setup); }

/** For something on this page that moves on into the next one. */
export function onPageLeave(leaver: PageLeaver): void { leavers.push(leaver); }

export function beforeLeaving(to: URL): () => void {
  const arrivals = leavers.map(leaver => leaver(to)).filter(arrive => arrive !== undefined);
  return () => arrivals.forEach(arrive => arrive());
}

/** One broken feature shouldn't take the rest of the page down with it. */
function run<T>(setups: ((argument: T) => void)[], argument: T): void {
  for (const setup of setups) {
    try { setup(argument); } catch (error) { console.error(error); }
  }
}

export function prepareContent(root: ParentNode): void { run(contentSetups, root); }

export function leavePage(): void {
  current?.abort();
  current = undefined;
}

export function showPage(): void {
  leavePage();
  current = new AbortController();
  prepareContent(document);
  run(pageSetups, current.signal);
  run(layoutSetups, current.signal);
}

export const pageSignal = (): AbortSignal | undefined => current?.signal;
