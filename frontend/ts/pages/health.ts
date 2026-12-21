/** A library's Health: checks for a newer score, and counts who looked at the library. */
import { revealContent } from '../core/motion.js';
import { onPage, prepareContent } from '../core/page.js';
import { startProgress } from '../core/progress.js';
import { signalOff } from '../core/signals.js';
import { forgetPages } from '../navigation/pages.js';
import { readPage, sameBuild } from '../navigation/visit.js';

const scoreOf = (page: HTMLElement): string => page.querySelector('.health-hero .health-gauge strong')?.textContent ?? '';

/** Reads the latest saved assessment. This doesn't ask for a new scan of the repository. */
async function check(button: HTMLButtonElement): Promise<void> {
  const page = button.closest('.library-page')?.querySelector<HTMLElement>('.health-page');
  if (!page) return;
  const result = page.querySelector<HTMLElement>('[data-health-result]')!;
  button.disabled = true;
  result.textContent = 'Checking Shelf…';
  const finishProgress = startProgress();
  try {
    const url = new URL(location.href);
    url.searchParams.set('health_check', '1');
    const response = await fetch(url, { cache: 'no-store', headers: { 'X-Shelf-Health': 'check' } });
    if (!response.ok) throw new Error('The health check failed.');
    const incoming = readPage(await response.text());
    if (!sameBuild(incoming)) {
      location.reload();
      return;
    }
    const next = incoming.querySelector<HTMLElement>('.health-page');
    if (!next || !page.isConnected) return;
    forgetPages();
    const message = scoreOf(page) === scoreOf(next) ? 'Checked just now' : 'Updated score';
    prepareContent(next);
    page.replaceWith(next);
    revealContent(next);
    next.querySelector('[data-health-result]')!.textContent = `${message} · ${scoreOf(next)}/100`;
    // The button in the library's header stays; the one in this panel was replaced.
    const again = button.isConnected ? button : next.querySelector<HTMLButtonElement>('[data-health-check]');
    if (again) again.disabled = false;
    again?.focus({ preventScroll: true });
  } catch {
    result.textContent = 'Could not check for updates. Try again.';
    button.disabled = false;
  } finally {
    finishProgress();
  }
}

document.addEventListener('click', event => {
  const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-health-check]') : null;
  if (button) void check(button);
});

/** Popularity counts towards the score: once a day for each library in this tab. */
onPage(() => {
  const address = document.querySelector<HTMLElement>('[data-health-view-url]')?.dataset.healthViewUrl;
  if (!address || signalOff('views')) return;
  const key = `catalog-health-view:${address}`;
  const today = new Date().toISOString().slice(0, 10);
  try {
    if (sessionStorage.getItem(key) === today) return;
    sessionStorage.setItem(key, today);
  } catch {
    return; // It would count every time.
  }
  const forget = (): void => sessionStorage.removeItem(key);
  fetch(address, { method: 'POST', keepalive: true }).then(response => { if (!response.ok) forget(); }, forget);
});
