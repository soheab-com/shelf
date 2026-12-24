/** Going to the other version of Shelf: books cover the page while it loads. The next page lets them part. */
declare global {
  interface Window { shelfArrival?: Promise<void> }
}

/** Long enough to see the books land and be leafed past once. */
const AT_LEAST = 2400;
const AT_MOST = 6000;
const wait = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));

let busy = false;

function isCalm(): boolean {
  const { motion, motionAll } = document.documentElement.dataset;
  return matchMedia('(prefers-reduced-motion: reduce)').matches || motion === 'off' || motionAll === 'off';
}

/** Fetches the page and what it is drawn with, so it is there at once when the books part. */
async function fetchAhead(url: string): Promise<void> {
  try {
    const page = new DOMParser().parseFromString(await (await fetch(url, { cache: 'no-cache' })).text(), 'text/html');
    const files = [...page.querySelectorAll('link[rel="stylesheet"], script[src]')]
      .map(element => element.getAttribute('href') ?? element.getAttribute('src')!);
    await Promise.all(files.map(async file => (await fetch(file)).blob()));
  } catch { /* The browser loads it itself. */ }
}

/** `choose` tells Shelf which version they want. When that fails, the books go away and the error is passed on. */
export async function switchVersion(to: 'new' | 'current', url: string, choose: () => Promise<void>): Promise<void> {
  if (busy) return;
  busy = true;
  const go = (): void => { if (url === location.href) location.reload(); else location.assign(url); };
  const cover = document.querySelector<HTMLElement>('[data-switching]');
  try {
    if (!cover?.showPopover || isCalm()) {
      await choose();
      go();
      return;
    }
    cover.dataset.to = to;
    cover.dataset.phase = 'leave';
    cover.showPopover();
    const announcement = document.querySelector('[data-catalog-announcement]');
    if (announcement) announcement.textContent = to === 'new' ? 'Opening the new Shelf' : 'Back to the current Shelf';
    // A tap goes on as soon as it can.
    const seen = Promise.race([wait(AT_LEAST), new Promise(resolve => cover.addEventListener('click', resolve, { once: true }))]);
    try {
      await choose();
    } catch (error) {
      cover.dataset.phase = 'cancel';
      await wait(200);
      cover.hidePopover();
      throw error;
    }
    await Promise.all([seen, Promise.race([fetchAhead(url), wait(AT_MOST)])]);
    cover.dataset.ready = '';
    await wait(260);
    try { sessionStorage.setItem('shelf-switching', `${to} ${Date.now()}`); } catch { /* The next page is just there. */ }
    go();
  } finally {
    busy = false;
  }
}
