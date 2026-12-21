/** A library's Discord features: each opens in a sheet, and you can swipe from one to the next. */
import { createPager, type Pager } from '../components/pager.js';
import { animatePanel, animateSheet } from '../components/snap-sheet.js';
import { plainClick } from '../core/base.js';
import { onPage, prepareContent } from '../core/page.js';
import { startProgress } from '../core/progress.js';
import { readPage, replaceAddress } from '../navigation/visit.js';

const wide = matchMedia('(min-width: 900px)');

interface FeatureSheet { open(link: HTMLAnchorElement): Promise<void> }

const keyOf = (link: HTMLAnchorElement): string => link.dataset.featureSheetOpen!;
const contentOf = (root: Document, link: HTMLAnchorElement): HTMLTemplateElement | null =>
  root.querySelector(`#${CSS.escape(`feature-sheet-content-${keyOf(link)}`)}`);

/** Where a drag means something else than going to the next feature. */
const NOT_A_SWIPE = 'pre, table, video, [data-media-view], button, summary, .feature-sheet__grabber';

function mount(dialog: HTMLDialogElement, signal: AbortSignal): FeatureSheet {
  const options = { signal };
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-feature-sheet-open]')];
  const title = dialog.querySelector<HTMLElement>('#feature-sheet-title')!;
  const grabber = dialog.querySelector<HTMLElement>('.feature-sheet__grabber')!;
  const stage = dialog.querySelector<HTMLElement>('.feature-sheet__stage')!;
  const body = stage.querySelector<HTMLElement>('.feature-sheet__body')!;
  const spare = body.cloneNode() as HTMLElement;
  body.after(spare);
  const steps = [...dialog.querySelectorAll<HTMLButtonElement>('[data-feature-sheet-step]')];
  const contents = new Map<string, HTMLTemplateElement>();
  const requests = new Map<string, Promise<void>>();

  function load(link: HTMLAnchorElement): Promise<void> {
    const key = keyOf(link);
    const here = contents.get(key) ?? contentOf(document, link);
    if (here) {
      contents.set(key, here);
      return Promise.resolve();
    }
    const request = requests.get(key) ?? fetch(link.dataset.sheetUrl!, options).then(async response => {
      const content = response.ok && contentOf(readPage(await response.text()), link);
      if (!content) throw new Error('This feature is unavailable.');
      contents.set(key, content);
    }).finally(() => requests.delete(key));
    requests.set(key, request);
    return request;
  }

  const pager: Pager = createPager(stage, [body, spare], {
    fill(layer, index) {
      const content = links[index] && contents.get(keyOf(links[index]));
      if (!content) return false;
      layer.replaceChildren(document.importNode(content.content, true));
      prepareContent(layer);
      layer.scrollTop = 0;
      return true;
    },
    turned(index) {
      title.textContent = links[index].textContent!.trim();
      replaceAddress(links[index].dataset.sheetUrl!);
      for (const step of steps) step.disabled = !links[index + Number(step.dataset.featureSheetStep)];
      for (const neighbour of [links[index + 1], links[index - 1]]) if (neighbour) load(neighbour).catch(() => { /* Asked again when it is needed. */ });
      page = index;
    },
  });
  let page = 0;

  function turn(direction: number): void {
    const link = links[page + direction];
    if (!link || pager.turn(direction)) return;
    // It is still on its way.
    const from = page;
    load(link).then(() => { if (dialog.open && page === from) pager.turn(direction); }, () => location.assign(link.dataset.sheetUrl!));
  }

  for (const step of steps) step.addEventListener('click', () => turn(Number(step.dataset.featureSheetStep)), options);
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.target instanceof Element && event.target.closest(`video, pre, table, .feature-sheet__grabber`)) return;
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
    if (!signal.aborted) replaceAddress(dialog.dataset.featureSheetListUrl!);
  }, options);

  return {
    async open(link) {
      if (dialog.open) return;
      await load(link);
      if (signal.aborted || dialog.open) return;
      dialog.showModal();
      if (wide.matches) animatePanel(dialog, grabber.parentElement!, signal);
      else animateSheet(dialog, grabber, stage, signal, { scrollTop: () => pager.front.scrollTop });
      pager.show(links.indexOf(link));
    },
  };
}

let sheet: FeatureSheet | undefined;
onPage(signal => {
  const dialog = document.querySelector<HTMLDialogElement>('[data-feature-sheet]');
  sheet = dialog ? mount(dialog, signal) : undefined;
  const selected = document.querySelector<HTMLAnchorElement>('[data-feature-sheet-initial]');
  if (selected) void sheet?.open(selected);
});

document.addEventListener('click', event => {
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('[data-feature-sheet-open]') : null;
  if (!link || !sheet || !plainClick(event)) return;
  event.preventDefault();
  const finishProgress = startProgress();
  sheet.open(link).catch(() => { if (link.isConnected) location.assign(link.href); }).finally(finishProgress);
});
