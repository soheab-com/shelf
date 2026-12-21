import { animateSheet } from './components/snap-sheet.js';
import { reducedMotion, revealContent } from './motion.js';

const sheets = new WeakMap<HTMLDialogElement, Map<string, HTMLTemplateElement>>();
const pending = new WeakMap<HTMLDialogElement, Map<string, Promise<void>>>();

function loadSheet(dialog: HTMLDialogElement, link: HTMLAnchorElement): Promise<void> {
  const key = link.dataset.featureSheetOpen!;
  let cache = sheets.get(dialog);
  if (!cache) sheets.set(dialog, cache = new Map());
  if (cache.has(key)) return Promise.resolve();
  const id = `feature-sheet-content-${key}`;
  const inline = document.getElementById(id);
  if (inline instanceof HTMLTemplateElement) {
    cache.set(key, inline);
    return Promise.resolve();
  }
  let requests = pending.get(dialog);
  if (!requests) pending.set(dialog, requests = new Map());
  const existing = requests.get(key);
  if (existing) return existing;
  const request = fetch(link.dataset.sheetUrl ?? link.href).then(async response => {
    if (!response.ok) throw new Error('Feature details unavailable');
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    const template = page.getElementById(id);
    if (!(template instanceof HTMLTemplateElement)) throw new Error('Feature details unavailable');
    cache.set(key, template);
  }).finally(() => requests.delete(key));
  requests.set(key, request);
  return request;
}

function showFeatureSheetContent(dialog: HTMLDialogElement, link: HTMLAnchorElement,
  renderIcons: (root: ParentNode) => void): HTMLElement | null {
  const body = dialog.querySelector<HTMLElement>('[data-feature-sheet-body]');
  const title = dialog.querySelector<HTMLElement>('#feature-sheet-title');
  const template = sheets.get(dialog)?.get(link.dataset.featureSheetOpen!);
  if (!body || !title || !template) return null;

  dialog.dataset.featureSheetCurrent = link.dataset.featureSheetOpen;
  title.textContent = link.querySelector('.feature-adoption-chart__name')?.textContent ?? link.textContent?.trim() ?? '';
  history.replaceState(history.state, '', link.dataset.sheetUrl ?? link.href);
  body.replaceChildren(template.content.cloneNode(true));
  renderIcons(body);
  return body;
}

export async function openFeatureSheet(link: HTMLAnchorElement, renderIcons: (root: ParentNode) => void): Promise<void> {
  const dialog = document.querySelector<HTMLDialogElement>('[data-feature-sheet]');
  if (!dialog || dialog.open) return;
  await loadSheet(dialog, link);
  if (!dialog.isConnected || dialog.open) return;
  const body = showFeatureSheetContent(dialog, link, renderIcons);
  if (!body) return;

  dialog.showModal();
  dialog.dispatchEvent(new Event("feature-sheet-opened"));
  body.scrollTop = 0;
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    body.replaceChildren();
    if (dialog.isConnected && dialog.dataset.featureSheetListUrl) {
      history.replaceState(history.state, '', dialog.dataset.featureSheetListUrl);
    }
  }, { once: true });
}

export function initializeFeatureSheet(signal: AbortSignal, renderIcons: (root: ParentNode) => void): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-feature-sheet]');
  const grabber = dialog?.querySelector<HTMLElement>('[data-feature-sheet-grabber]');
  if (!dialog || !grabber) return;

  let closeMobile: (() => void) | undefined;
  let closeAnimation: Animation | undefined;

  const desktopSheet = matchMedia('(min-width: 900px)');
  const prevButton = dialog.querySelector<HTMLButtonElement>('[data-feature-sheet-step="-1"]');
  const nextButton = dialog.querySelector<HTMLButtonElement>('[data-feature-sheet-step="1"]');

  const dismiss = () => {
    if (closeMobile) { closeMobile(); return; }
    if (closeAnimation) return;
    if (reducedMotion()) {
      dialog.close();
      return;
    }
    dialog.dataset.closing = '';
    const exit = desktopSheet.matches
      ? [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }]
      : [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }];
    closeAnimation = dialog.animate(
      exit,
      { duration: 220, easing: 'cubic-bezier(.4, 0, .8, .25)', fill: 'both' },
    );
    closeAnimation.onfinish = () => dialog.close();
  };

  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  }, { signal });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog && !(event.target instanceof Element && event.target.closest('[data-dialog-close]'))) return;
    event.stopPropagation();
    dismiss();
  }, { signal });


  const featureLinks = [...document.querySelectorAll<HTMLAnchorElement>('.feature-card__title[data-feature-sheet-open]')];
  const body = dialog.querySelector<HTMLElement>('[data-feature-sheet-body]');
  const card = dialog.querySelector<HTMLElement>('[data-feature-sheet-page]');
  const header = card?.querySelector('header');
  const peek = dialog.querySelector<HTMLElement>('[data-feature-sheet-peek]');
  if (!body || !card || !header || !peek) return;
  let settling: Animation[] = [];
  const canSwipe = () => !closeAnimation && !settling.length && (desktopSheet.matches || dialog.hasAttribute('data-feature-sheet-full'));
  const adjacent = (direction: number) => {
    const index = featureLinks.findIndex(link => link.dataset.featureSheetOpen === dialog.dataset.featureSheetCurrent);
    return index < 0 ? undefined : featureLinks[index + direction];
  };
  const syncStepButtons = () => {
    if (prevButton) prevButton.disabled = !adjacent(-1);
    if (nextButton) nextButton.disabled = !adjacent(1);
  };
  const preload = () => {
    syncStepButtons();
    for (const direction of [-1, 1]) {
      const link = adjacent(direction);
      if (link) void loadSheet(dialog, link).catch(() => {});
    }
  };
  const display = (link: HTMLAnchorElement) => {
    if (!showFeatureSheetContent(dialog, link, renderIcons)) return false;
    body.scrollTop = 0;
    preload();
    return true;
  };
  const switchFeature = (direction: number): boolean => {
    if (!canSwipe()) return false;
    const next = adjacent(direction);
    if (!next) return false;
    const show = () => {
      if (!display(next)) return false;
      if (body.firstElementChild) revealContent(body.firstElementChild);
      return true;
    };
    if (!show()) {
      const current = dialog.dataset.featureSheetCurrent;
      void loadSheet(dialog, next).then(() => {
        if (dialog.open && dialog.dataset.featureSheetCurrent === current) show();
      }).catch(() => {});
    }
    return true;
  };
  prevButton?.addEventListener('click', () => { switchFeature(-1); }, { signal });
  nextButton?.addEventListener('click', () => { switchFeature(1); }, { signal });

  let swipe: { id: number; x: number; y: number; horizontal: boolean } | undefined;
  let neighbor: HTMLAnchorElement | undefined;
  let displacement = 0;
  let peekOffset = 0;
  const resetSwipe = () => {
    for (const animation of settling) animation.cancel();
    settling = [];
    swipe = undefined;
    neighbor = undefined;
    displacement = 0;
    card.style.removeProperty('transform');
    peek.style.removeProperty('transform');
    peek.hidden = true;
    peek.replaceChildren();
  };
  const moveX = (element: HTMLElement, x: number) => {
    element.style.transform = `translateX(${x}px)`;
  };
  const finishSwipe = (commit: boolean) => {
    swipe = undefined;
    if (!displacement) {
      resetSwipe();
      return;
    }
    const next = commit ? neighbor : undefined;
    const finish = () => {
      if (next && dialog.open && !closeAnimation) {
        display(next);
      }
      resetSwipe();
    };
    if (reducedMotion()) {
      finish();
      return;
    }
    const end = next ? Math.sign(displacement) * card.clientWidth : 0;
    const animate = (element: HTMLElement, from: number, to: number) => element.animate(
      [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
      { duration: 210, easing: 'cubic-bezier(.2, .75, .3, 1)', fill: 'both' },
    );
    settling = [
      animate(card, displacement, end),
      animate(peek, displacement + peekOffset, end + peekOffset),
    ];
    settling[0].onfinish = finish;
  };

  const swipeExclusion = 'pre, table, video, [data-media-view], button, summary, [data-feature-sheet-grabber]';
  dialog.addEventListener('touchstart', event => {
    swipe = undefined;
    if (!canSwipe() || event.touches.length !== 1 || !(event.target instanceof Element) || event.target.closest(swipeExclusion)) return;
    const touch = event.touches[0];
    swipe = { id: touch.identifier, x: touch.clientX, y: touch.clientY, horizontal: false };
  }, { signal, passive: true });
  dialog.addEventListener('touchmove', event => {
    if (!swipe || !canSwipe()) return;
    const touch = [...event.touches].find(item => item.identifier === swipe?.id);
    if (!touch || event.touches.length !== 1) {
      resetSwipe();
      return;
    }
    const dx = touch.clientX - swipe.x;
    const dy = touch.clientY - swipe.y;
    if (!swipe.horizontal) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dx) <= Math.abs(dy) * 1.5) {
        swipe = undefined;
        return;
      }
      swipe.horizontal = true;
    }
    if (event.cancelable) event.preventDefault();
    const direction = dx < 0 ? 1 : -1;
    const candidate = adjacent(direction);
    const next = candidate && sheets.get(dialog)?.has(candidate.dataset.featureSheetOpen!) ? candidate : undefined;
    if (next !== neighbor) {
      neighbor = next;
      peek.hidden = true;
      if (next) {
        const template = sheets.get(dialog)?.get(next.dataset.featureSheetOpen!);
        if (template) {
          const nextHeader = header.cloneNode(true) as HTMLElement;
          const heading = nextHeader.querySelector('h2');
          if (heading) {
            heading.removeAttribute('id');
            heading.removeAttribute('aria-live');
            heading.textContent = next.textContent;
          }
          nextHeader.querySelector('[autofocus]')?.removeAttribute('autofocus');
          const nextBody = document.createElement('div');
          nextBody.className = 'feature-sheet__body';
          nextBody.append(template.content.cloneNode(true));
          peek.replaceChildren(nextHeader, nextBody);
          renderIcons(peek);
          peek.hidden = false;
        }
      }
    }
    const width = card.clientWidth;
    displacement = next ? Math.sign(dx) * Math.min(Math.abs(dx), width) : dx * .18;
    peekOffset = direction * width;
    moveX(card, displacement);
    moveX(peek, displacement + peekOffset);
  }, { signal, passive: false });
  dialog.addEventListener('touchend', event => {
    if (!swipe || ![...event.changedTouches].some(touch => touch.identifier === swipe?.id)) return;
    if (swipe.horizontal && event.cancelable) event.preventDefault();
    finishSwipe(Boolean(neighbor) && Math.abs(displacement) >= 55);
  }, { signal });
  dialog.addEventListener('touchcancel', () => {
    if (swipe) finishSwipe(false);
  }, { signal, passive: true });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.target instanceof Element && event.target.closest('video, pre, table')) return;
    if (switchFeature(event.key === 'ArrowRight' ? 1 : -1)) event.preventDefault();
  }, { signal });

  dialog.addEventListener('close', () => {
    resetSwipe();
    closeAnimation?.cancel();
    closeAnimation = undefined;
    delete dialog.dataset.closing;
    closeMobile = undefined;
  }, { signal });
  signal.addEventListener('abort', () => {
    resetSwipe();
    closeAnimation?.cancel();
  }, { once: true });

  const initial = document.querySelector<HTMLAnchorElement>('[data-feature-sheet-initial]');
  const opened = () => {
    if (!desktopSheet.matches) closeMobile = animateSheet(dialog, grabber, body, signal);
    preload();
  };
  desktopSheet.addEventListener('change', () => { if (dialog.open) dialog.close(); }, { signal });
  dialog.addEventListener('feature-sheet-opened', opened, { signal });
  if (dialog.open) opened();
  else if (initial) void openFeatureSheet(initial, renderIcons);
}
