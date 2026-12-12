import { createSpring, createVelocityTracker, reducedMotion } from './motion.js';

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
  const request = fetch(link.href).then(async response => {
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
  history.replaceState(history.state, '', link.href);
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

  const initialHeight = .56;
  const minHeight = .29;
  const maxHeight = .95;
  const root = document.documentElement;
  const clampHeight = (height: number) => Math.min(maxHeight, Math.max(minHeight, height));
  const paint = (height: number) => {
    dialog.style.setProperty('--feature-sheet-height', `${height * 100}dvh`);
    dialog.toggleAttribute('data-feature-sheet-full', height >= maxHeight);
    const percent = Math.round(height * 100);
    grabber.setAttribute('aria-valuenow', String(percent));
    grabber.setAttribute('aria-valuetext', `${percent}% of the screen`);
    const lift = Math.max(0, (height - initialHeight) / (maxHeight - initialHeight));
    root.style.setProperty('--feature-sheet-lift', lift.toFixed(4));
  };
  const heightSpring = createSpring(initialHeight, paint, { precision: .001 });
  const velocity = createVelocityTracker();
  let startY = 0;
  let startHeight = initialHeight;
  let viewportHeight = 1;
  let dragged = false;
  let closeAnimation: Animation | undefined;

  const desktopSheet = matchMedia('(min-width: 900px)');
  const prevButton = dialog.querySelector<HTMLButtonElement>('[data-feature-sheet-step="-1"]');
  const nextButton = dialog.querySelector<HTMLButtonElement>('[data-feature-sheet-step="1"]');

  const dismiss = () => {
    if (closeAnimation) return;
    if (reducedMotion()) {
      dialog.close();
      return;
    }
    heightSpring.stop();
    dialog.dataset.closing = '';
    root.style.setProperty('--feature-sheet-lift', '0');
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


  grabber.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || closeAnimation) return;
    heightSpring.stop();
    startHeight = heightSpring.value;
    viewportHeight = innerHeight;
    startY = event.clientY;
    dragged = false;
    velocity.reset();
    velocity.add(startY);
    grabber.setPointerCapture(event.pointerId);
  }, { signal });
  grabber.addEventListener('pointermove', event => {
    if (!grabber.hasPointerCapture(event.pointerId)) return;
    const distance = event.clientY - startY;
    if (Math.abs(distance) > 4) dragged = true;
    velocity.add(event.clientY);
    if (dragged) heightSpring.set(clampHeight(startHeight - distance / viewportHeight));
  }, { signal });
  grabber.addEventListener('pointerup', event => {
    if (!grabber.hasPointerCapture(event.pointerId)) return;
    const distance = event.clientY - startY;
    velocity.add(event.clientY);
    if (distance > 35 && velocity.velocity() > 750) dismiss();
  }, { signal });
  grabber.addEventListener('keydown', event => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const step = event.key === 'ArrowUp' ? .06 : -.06;
    heightSpring.to(clampHeight(heightSpring.target + step));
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
    if (!display(next)) {
      const current = dialog.dataset.featureSheetCurrent;
      void loadSheet(dialog, next).then(() => {
        if (dialog.open && dialog.dataset.featureSheetCurrent === current) display(next);
      }).catch(() => {});
      return true;
    }
    if (!reducedMotion()) {
      body.firstElementChild?.animate(
        [{ opacity: .35, transform: `translateX(${direction * 24}px)` }, { opacity: 1, transform: 'translateX(0)' }],
        { duration: 180, easing: 'ease-out' },
      );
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
    heightSpring.set(initialHeight);
    root.style.removeProperty('--feature-sheet-lift');
  }, { signal });
  signal.addEventListener('abort', () => {
    resetSwipe();
    closeAnimation?.cancel();
    heightSpring.stop();
    root.style.removeProperty('--feature-sheet-lift');
  }, { once: true });

  const initial = document.querySelector<HTMLAnchorElement>('[data-feature-sheet-initial]');
  dialog.addEventListener('feature-sheet-opened', preload, { signal });
  if (dialog.open) preload();
  else if (initial) void openFeatureSheet(initial, renderIcons);
}
