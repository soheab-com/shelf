/** Now and then asks how the site, or a library, is working out. */
import { base, plainClick } from '../core/base.js';
import { onPage } from '../core/page.js';

type Moment = 'shown' | 'opened' | 'dismissed' | 'opted_out' | 'closed' | 'repository_clicked' | 'embeds_clicked';

const DAYS_BETWEEN = 3;
const CHANCE = .5;
const FIRST_LOOK = 10_000;
const LAST_SHOWN = 'catalog-review-last-shown';

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function remember(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* It may ask again. */ }
}
const askedLately = (): boolean => Date.now() - Number(read(LAST_SHOWN)) < DAYS_BETWEEN * 86_400_000;

function record(event: Moment, kind = 'site', library = ''): void {
  navigator.sendBeacon(`${base}/review/events`, new URLSearchParams({ event, kind, library }));
}

/** Not over a dialog, not while someone is typing and not in a tab in the background. */
const isBusy = (): boolean => document.hidden || Boolean(document.querySelector('dialog:modal'))
  || Boolean(document.activeElement?.matches('input, textarea, select, [contenteditable="true"]'));

document.addEventListener('click', event => {
  if (event.target instanceof Element && event.target.closest('[data-review-embeds]')) record('embeds_clicked');
});

onPage(signal => {
  const prompt = document.querySelector<HTMLElement>('[data-review-prompt]');
  if (!prompt || window.top !== window.self) return;
  const options = { signal };
  const invite = prompt.querySelector<HTMLElement>('.site-review-invite')!;
  const opener = invite.querySelector<HTMLAnchorElement>('[data-review-open]')!;
  const dialog = prompt.querySelector('dialog');
  const kind = prompt.dataset.reviewPrompt!;
  const log = (event: Moment): void => record(event, kind, prompt.dataset.reviewLibrary);
  const optOut = `catalog-review-${kind}-off`;
  /** The owner can ask for it with `?review-preview=`. */
  const preview = prompt.hasAttribute('data-review-preview-enabled')
    && (kind === 'repository' ? ['repository'] : ['card', 'split'])
      .includes(new URLSearchParams(location.search).get('review-preview') ?? '');
  let focusBefore: HTMLElement | null = null;

  function dismiss(): void {
    if (invite.contains(document.activeElement)) focusBefore?.focus({ preventScroll: true });
    invite.hidden = true;
  }
  invite.querySelector('[data-review-dismiss]')!.addEventListener('click', () => {
    log('dismissed');
    dismiss();
  }, options);
  invite.querySelector('[data-review-opt-out]')!.addEventListener('click', () => {
    remember(optOut, '1');
    log('opted_out');
    dismiss();
  }, options);
  // Answered in another tab.
  addEventListener('storage', event => { if (event.key === optOut && event.newValue) dismiss(); }, options);

  opener.addEventListener('click', event => {
    if (!dialog) log('repository_clicked');
    else if (plainClick(event)) {
      event.preventDefault();
      dialog.showModal();
      log('opened');
    }
  }, options);
  dialog?.querySelector('[data-review-close]')!.addEventListener('click', () => dialog.close(), options);
  dialog?.addEventListener('close', () => {
    log('closed');
    if (!invite.hidden) opener.focus({ preventScroll: true });
  }, options);

  const unwanted = (): boolean => Boolean(read(optOut))
    || (kind === 'site' && /(?:^|; )catalog-site-reviewed=1/.test(document.cookie))
    || (kind === 'repository' && document.documentElement.dataset.catalogReviews === 'off')
    || (!preview && askedLately());
  if (unwanted() || (!preview && Math.random() >= CHANCE)) return;

  let timer = 0;
  function show(): void {
    if (unwanted()) return;
    if (isBusy()) {
      timer = window.setTimeout(show, 4000);
      return;
    }
    focusBefore = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    invite.hidden = false;
    log('shown');
    prompt!.querySelector('[data-review-announcement]')!.textContent = opener.textContent;
    if (!preview) remember(LAST_SHOWN, String(Date.now()));
  }
  timer = window.setTimeout(show, preview ? 250 : FIRST_LOOK);
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
});
