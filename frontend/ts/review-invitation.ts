const gap = 3 * 86400 * 1000;

function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function remember(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
}

type ReviewEvent = 'shown' | 'opened' | 'dismissed' | 'opted_out' | 'closed' | 'repository_clicked' | 'embeds_clicked';

function logReview(event: ReviewEvent, kind: string, library = '') {
  const base = document.body.dataset.catalogBase;
  if (base === undefined) return;
  const url = `${base}/review/events`;
  const body = new URLSearchParams({ event, kind, library });
  if (!navigator.sendBeacon?.(url, body)) {
    void fetch(url, { method: 'POST', body, keepalive: true }).catch(() => undefined);
  }
}

export function initializeReviewInvitation(signal: AbortSignal) {
  for (const link of document.querySelectorAll('[data-review-embeds]')) {
    link.addEventListener('click', () => logReview('embeds_clicked', 'site'), { signal });
  }
  const root = document.querySelector<HTMLElement>('[data-review-prompt]');
  if (!root || window.top !== window.self) return;

  const invite = root.querySelector<HTMLElement>('.site-review-invite')!;
  const opener = invite.querySelector<HTMLAnchorElement>('[data-review-open]')!;
  const dialog = root.querySelector<HTMLDialogElement>('dialog');
  const kind = root.dataset.reviewPrompt ?? 'site';
  const record = (event: ReviewEvent) => logReview(event, kind, root.dataset.reviewLibrary);
  const preview = new URLSearchParams(location.search).get('review-preview');
  const forced = root.hasAttribute('data-review-preview-enabled') &&
    (kind === 'repository' ? preview === 'repository' : preview === 'card' || preview === 'split');
  const optOut = `catalog-review-${kind}-off`;
  const lastShown = 'catalog-review-last-shown';
  const unavailable = () => read(optOut) ||
    (kind === 'site' && /(?:^|; )catalog-site-reviewed=1/.test(document.cookie)) ||
    (kind === 'repository' && document.documentElement.dataset.catalogReviews === 'off');
  let previousFocus: HTMLElement | null = null;
  let timer: number | undefined;

  function dismiss() {
    if (invite.contains(document.activeElement) && previousFocus && previousFocus !== document.body) {
      previousFocus.focus({ preventScroll: true });
    }
    invite.hidden = true;
  }

  invite.querySelector('[data-review-dismiss]')?.addEventListener('click', () => {
    record('dismissed');
    dismiss();
  }, { signal });
  invite.querySelector('[data-review-opt-out]')?.addEventListener('click', () => {
    remember(optOut, '1');
    record('opted_out');
    dismiss();
  }, { signal });
  window.addEventListener('storage', (event) => {
    if (event.key === optOut && event.newValue) dismiss();
  }, { signal });

  if (dialog) {
    opener.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (typeof dialog.showModal !== 'function') return;
      event.preventDefault();
      dialog.showModal();
      record('opened');
    }, { signal });
    dialog.querySelector('[data-review-close]')?.addEventListener('click', () => dialog.close(), { signal });
    dialog.addEventListener('close', () => {
      record('closed');
      if (!invite.hidden) opener.focus({ preventScroll: true });
    }, { signal });
  } else {
    opener.addEventListener('click', () => record('repository_clicked'), { signal });
  }

  if (!invite.hidden || unavailable() || (!forced && (Date.now() - Number(read(lastShown)) < gap || Math.random() >= .5))) return;
  function show() {
    if (!root?.isConnected || unavailable() || (!forced && Date.now() - Number(read(lastShown)) < gap)) return;
    if (document.visibilityState !== 'visible' ||
        [...document.querySelectorAll('dialog:modal, [role="dialog"]:not(dialog)[aria-modal="true"]')]
          .some((modal) => modal.getClientRects().length > 0) ||
        document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')) {
      timer = window.setTimeout(show, 4000);
      return;
    }
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    invite.hidden = false;
    record('shown');
    root.querySelector('[data-review-announcement]')!.textContent = opener.textContent;
    if (!forced) remember(lastShown, String(Date.now()));
  }

  timer = window.setTimeout(show, forced ? 250 : 10000);
  signal.addEventListener('abort', () => window.clearTimeout(timer), { once: true });
}
