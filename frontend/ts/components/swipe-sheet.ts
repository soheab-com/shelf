/**
 * A sheet with pages to swipe through: a library's Discord features, the days on its calendar.
 * On a wide screen it is a panel with buttons. The markup is the `swipe_sheet` macro.
 */
import { prepareContent } from '../core/page.js';
import { settled } from '../core/transitions.js';
import { replaceAddress } from '../navigation/visit.js';
import { createPager, type Pager } from './pager.js';
import { animatePanel, animateSheet } from './snap-sheet.js';

const wide = matchMedia('(min-width: 900px)');

/** Where a drag means something else than going to the next page. */
const NOT_A_SWIPE = 'pre, table, video, [data-media-view], button, summary, .feature-sheet__grabber';

/** Pages next to each other have numbers next to each other, which can be negative. */
export interface SheetPages {
  /** A page that is here already. */
  get(page: number): { title: string; content: HTMLTemplateElement } | undefined;
  /** Where a page lives, also when it isn't here yet. Nothing when there is no such page. */
  addressOf(page: number): string | undefined;
  load(page: number): Promise<void>;
  turned?(page: number): void;
  /** Returns the address of what was under the sheet. */
  closed(): string;
}

export interface SwipeSheet { open(page: number): Promise<void> }

export function createSwipeSheet(dialog: HTMLDialogElement, pages: SheetPages, signal: AbortSignal): SwipeSheet {
  const options = { signal };
  const title = dialog.querySelector<HTMLElement>('.feature-sheet__header h2')!;
  const grabber = dialog.querySelector<HTMLElement>('.feature-sheet__grabber')!;
  const stage = dialog.querySelector<HTMLElement>('.feature-sheet__stage')!;
  const body = stage.querySelector<HTMLElement>('.feature-sheet__body')!;
  const spare = body.cloneNode() as HTMLElement;
  body.after(spare);
  const steps = [...dialog.querySelectorAll<HTMLButtonElement>('[data-feature-sheet-step]')];
  let current = 0;

  const pager: Pager = createPager(stage, [body, spare], {
    fill(layer, page) {
      const found = pages.get(page);
      if (!found) return false;
      layer.replaceChildren(document.importNode(found.content.content, true));
      prepareContent(layer);
      layer.scrollTop = 0;
      return true;
    },
    turned(page) {
      current = page;
      title.textContent = pages.get(page)!.title;
      replaceAddress(pages.addressOf(page)!);
      for (const step of steps) step.disabled = !pages.addressOf(page + Number(step.dataset.featureSheetStep));
      for (const neighbour of [page + 1, page - 1]) {
        if (!pages.get(neighbour) && pages.addressOf(neighbour)) pages.load(neighbour).catch(() => { /* Asked again when it is needed. */ });
      }
      pages.turned?.(page);
    },
  });

  function turn(direction: number): void {
    const from = current, address = pages.addressOf(from + direction);
    if (!address || pager.turn(direction)) return;
    // It is still on its way.
    pages.load(from + direction).then(() => { if (dialog.open && current === from) pager.turn(direction); }, () => location.assign(address));
  }

  for (const step of steps) step.addEventListener('click', () => turn(Number(step.dataset.featureSheetStep)), options);
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.target instanceof Element && event.target.closest('video, pre, table, .feature-sheet__grabber')) return;
    event.preventDefault();
    turn(event.key === 'ArrowRight' ? 1 : -1);
  }, options);

  let swipe: { id: number; x: number; y: number; turning: boolean } | undefined;
  const touchOf = (touches: TouchList): Touch | undefined => [...touches].find(({ identifier }) => identifier === swipe?.id);
  const letGo = (): void => {
    if (swipe?.turning) pager.release();
    swipe = undefined;
  };
  stage.addEventListener('touchstart', event => {
    letGo();
    if (event.touches.length !== 1 || (event.target instanceof Element && event.target.closest(NOT_A_SWIPE))) return;
    const [{ identifier, clientX, clientY }] = event.touches;
    swipe = { id: identifier, x: clientX, y: clientY, turning: false };
  }, { ...options, passive: true });
  stage.addEventListener('touchmove', event => {
    const touch = touchOf(event.touches);
    if (!swipe || !touch) return;
    if (!swipe.turning) {
      const dx = Math.abs(touch.clientX - swipe.x), dy = Math.abs(touch.clientY - swipe.y);
      if (Math.max(dx, dy) < 8) return;
      if (dx <= dy * 1.5) {
        swipe = undefined;
        return;
      }
      swipe.turning = true;
      pager.hold(touch.clientX);
    }
    if (event.cancelable) event.preventDefault();
    pager.drag(touch.clientX);
  }, { ...options, passive: false });
  stage.addEventListener('touchend', event => { if (touchOf(event.changedTouches)) letGo(); }, options);
  stage.addEventListener('touchcancel', letGo, options);

  dialog.addEventListener('close', () => {
    swipe = undefined;
    body.replaceChildren();
    spare.replaceChildren();
    if (!signal.aborted) replaceAddress(pages.closed());
  }, options);

  return {
    async open(page) {
      if (dialog.open) return;
      if (!pages.get(page)) await pages.load(page);
      // While a page is still fading in, it would be drawn over the sheet.
      await settled();
      if (signal.aborted || dialog.open) return;
      dialog.showModal();
      if (wide.matches) animatePanel(dialog, grabber.parentElement!, signal);
      else animateSheet(dialog, grabber, stage, signal, { scrollTop: () => pager.front.scrollTop });
      pager.show(page);
    },
  };
}
