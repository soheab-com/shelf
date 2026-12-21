/** The picture viewer: click, wheel or pinch to zoom, drag to look around, swipe to the next picture of the group. */
import { createSpring, createVelocityTracker, rubberBanded } from '../core/motion.js';
import { onPage } from '../core/page.js';
import { createPager } from './pager.js';

const MAX_ZOOM = 4;
/** Moving less than this is still a click or a tap. */
const TAP = 5;
const viewer = document.querySelector<HTMLDialogElement>('[data-media-lightbox]')!;
const find = <T extends HTMLElement>(selector: string): T => viewer.querySelector<T>(selector)!;
const stage = find('[data-lightbox-stage]');
const slide = find('[data-lightbox-slide]');
const spare = slide.cloneNode(true) as HTMLElement;
slide.after(spare);
const caption = find('[data-lightbox-caption]');
const count = find('[data-lightbox-count]');
const original = find<HTMLAnchorElement>('[data-lightbox-open]');
const level = find('.media-lightbox__scale');
const zoomButton = (action: string): HTMLButtonElement => find<HTMLButtonElement>(`[data-lightbox-zoom="${action}"]`);
const zoomIn = zoomButton('in'), zoomOut = zoomButton('out'), resetView = zoomButton('reset-btn');

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

let items: HTMLElement[] = [];
const itemAt = (page: number): HTMLElement => items[((page % items.length) + items.length) % items.length];
const imageIn = (layer: HTMLElement): HTMLImageElement => layer.querySelector('img')!;

for (const image of [imageIn(slide), imageIn(spare)]) {
  for (const event of ['load', 'error']) image.addEventListener(event, () => image.removeAttribute('data-loading'));
}

const fetched = new Set<string>();
/** Gets a neighbouring picture early, so it is there when it is turned to. */
function prefetch(page: number): void {
  const source = itemAt(page).dataset.mediaSrc!;
  if (fetched.has(source)) return;
  fetched.add(source);
  Object.assign(new Image(), { referrerPolicy: 'no-referrer', decoding: 'async', src: source });
}

const pager = createPager(stage, [slide, spare], {
  fill(layer, page) {
    if (items.length < 2 && page) return false;
    const { mediaSrc = '', mediaAlt = '' } = itemAt(page).dataset;
    const image = imageIn(layer);
    image.style.transform = '';
    image.alt = mediaAlt;
    fetched.add(mediaSrc);
    if (image.getAttribute('src') !== mediaSrc) image.src = mediaSrc;
    image.toggleAttribute('data-loading', !image.complete);
    return true;
  },
  turned(page) {
    const { mediaSrc = '', mediaAlt = '', mediaCaption } = itemAt(page).dataset;
    caption.textContent = mediaCaption || mediaAlt;
    original.href = mediaSrc;
    count.textContent = `${items.indexOf(itemAt(page)) + 1} / ${items.length}`;
    zoom.set(1);
    panX.set(0);
    panY.set(0);
    describeZoom();
    if (items.length > 1) for (const step of [1, -1]) prefetch(page + step);
  },
});

const current = (): HTMLImageElement => imageIn(pager.front);
const draw = (): void => {
  const moved = zoom.value !== 1 || panX.value || panY.value;
  current().style.transform = moved ? `translate3d(${panX.value}px,${panY.value}px,0) scale(${zoom.value})` : '';
};
// The same spring for all three keeps the spot under the pointer in place on the way.
const zoom = createSpring(1, draw, { response: .28, precision: .001 });
const panX = createSpring(0, draw, { response: .28 });
const panY = createSpring(0, draw, { response: .28 });

function describeZoom(): void {
  const scale = clamp(zoom.target, 1, MAX_ZOOM);
  level.textContent = `${Math.round(scale * 100)}%`;
  zoomOut.disabled = resetView.disabled = scale <= 1;
  zoomIn.disabled = scale >= MAX_ZOOM;
  stage.toggleAttribute('data-zoomed', scale > 1);
}

/** How far the picture can move at this size: until its edge is a little inside the frame. */
function reach(scale: number): [x: number, y: number] {
  if (scale <= 1) return [0, 0];
  const { offsetWidth, offsetHeight } = current();
  return [
    Math.max(0, (offsetWidth * scale - stage.clientWidth) / 2 + 40),
    Math.max(0, (offsetHeight * scale - stage.clientHeight) / 2 + 40),
  ];
}

/** Zooms around a point, measured from the middle of the picture. */
function zoomTo(scale: number, x = 0, y = 0): void {
  const next = clamp(scale, 1, MAX_ZOOM);
  const ratio = next / zoom.target;
  const [maxX, maxY] = reach(next);
  const left = clamp(x - (x - panX.target) * ratio, -maxX, maxX);
  const top = clamp(y - (y - panY.target) * ratio, -maxY, maxY);
  zoom.to(next);
  panX.to(left);
  panY.to(top);
  describeZoom();
}
const zoomBy = (step: number): void => zoomTo(Math.round((zoom.target + step) * 2) / 2);

type Point = [x: number, y: number];
function fromMiddle({ clientX, clientY }: MouseEvent): Point {
  const { left, top, width, height } = stage.getBoundingClientRect();
  return [clientX - left - width / 2, clientY - top - height / 2];
}

// Fingers and the mouse. One moves the picture or turns the page, two pinch.
const pointers = new Map<number, Point>();
const speedX = createVelocityTracker(), speedY = createVelocityTracker();
let from = { scale: 1, x: 0, y: 0, middle: [0, 0] as Point, spread: 0 };
let turning = false;
/** Whether this press moved, so it isn't a click. */
let moved = false;

const middle = (): Point => {
  const points = [...pointers.values()];
  return [points.reduce((sum, [x]) => sum + x, 0) / points.length, points.reduce((sum, [, y]) => sum + y, 0) / points.length];
};
const spread = (): number => {
  const [a, b] = [...pointers.values()];
  return b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0;
};

/** Starts over from where the picture is now, each time a finger is added or lifted. */
function hold(): void {
  for (const spring of [zoom, panX, panY]) spring.stop();
  from = { scale: zoom.value, x: panX.value, y: panY.value, middle: middle(), spread: spread() };
  if (turning && pointers.size > 1) endTurn();
  else if (pointers.size === 1 && items.length > 1 && zoom.value <= 1) {
    turning = true;
    pager.hold(from.middle[0]);
    zoomTo(1);
  }
  speedX.reset();
  speedY.reset();
}

function endTurn(): void {
  turning = false;
  pager.release();
}

function settle(): void {
  stage.removeAttribute('data-dragging');
  if (turning) {
    endTurn();
    return;
  }
  const scale = clamp(zoom.value, 1, MAX_ZOOM);
  const [maxX, maxY] = reach(scale);
  const vx = speedX.velocity(), vy = speedY.velocity();
  zoom.to(scale);
  panX.to(clamp(panX.value + vx * .15, -maxX, maxX), vx);
  panY.to(clamp(panY.value + vy * .15, -maxY, maxY), vy);
  describeZoom();
}

stage.addEventListener('pointerdown', event => {
  if (event.button !== 0 || (event.target instanceof Element && event.target.closest('button'))) return;
  stage.setPointerCapture(event.pointerId);
  if (!pointers.size) moved = false;
  pointers.set(event.pointerId, fromMiddle(event));
  hold();
});
stage.addEventListener('pointermove', event => {
  if (!pointers.has(event.pointerId)) return;
  pointers.set(event.pointerId, fromMiddle(event));
  const [x, y] = middle();
  if (!moved && Math.hypot(x - from.middle[0], y - from.middle[1]) < TAP && pointers.size < 2) return;
  moved = true;
  stage.setAttribute('data-dragging', '');
  if (turning) {
    pager.drag(x);
    return;
  }
  speedX.add(x);
  speedY.add(y);
  const scale = from.spread ? rubberBanded(from.scale * spread() / from.spread, 1, MAX_ZOOM, 1) : from.scale;
  const [maxX, maxY] = reach(scale);
  const ratio = scale / from.scale;
  zoom.set(scale);
  describeZoom();
  panX.set(rubberBanded(x - (from.middle[0] - from.x) * ratio, -maxX, maxX, stage.clientWidth));
  panY.set(rubberBanded(y - (from.middle[1] - from.y) * ratio, -maxY, maxY, stage.clientHeight));
});
for (const type of ['pointerup', 'pointercancel'] as const) {
  stage.addEventListener(type, event => {
    if (!pointers.delete(event.pointerId)) return;
    if (pointers.size) hold();
    else settle();
  });
}

const toggleZoom = (event: MouseEvent): void => {
  if (zoom.target > 1) zoomTo(1);
  else zoomTo(2, ...fromMiddle(event));
};
let touch = false;
stage.addEventListener('pointerdown', event => { touch = event.pointerType !== 'mouse'; }, { capture: true });
stage.addEventListener('click', event => {
  if (moved || (event.target instanceof Element && event.target.closest('button'))) return;
  const { left, right, top, bottom } = current().getBoundingClientRect();
  const beside = event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
  if (beside) viewer.close();
  else if (!touch) toggleZoom(event);
});
stage.addEventListener('dblclick', event => { if (touch && !moved) toggleZoom(event); });
stage.addEventListener('wheel', event => {
  event.preventDefault();
  // A trackpad pinch arrives as a wheel with Ctrl, in much smaller steps.
  const pixels = event.deltaY * (event.deltaMode ? 33 : 1);
  zoomTo(zoom.target * Math.exp(-pixels * (event.ctrlKey ? .01 : .0025)), ...fromMiddle(event));
}, { passive: false });

viewer.addEventListener('click', event => {
  const button = event.target instanceof Element ? event.target.closest('button') : null;
  const { lightboxStep, lightboxZoom } = button?.dataset ?? {};
  if (lightboxStep) pager.turn(Number(lightboxStep));
  else if (lightboxZoom === 'in') zoomBy(.5);
  else if (lightboxZoom === 'out') zoomBy(-.5);
  else if (lightboxZoom) zoomTo(1);
});

const KEYS: Record<string, () => unknown> = {
  '+': () => zoomBy(.5), '=': () => zoomBy(.5), '-': () => zoomBy(-.5), _: () => zoomBy(-.5), 0: () => zoomTo(1),
  ArrowLeft: () => pager.turn(-1), ArrowRight: () => pager.turn(1),
};
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (viewer.open) {
    if (!Object.hasOwn(KEYS, event.key)) return;
    event.preventDefault();
    KEYS[event.key]();
    return;
  }
  // Pictures that open the viewer aren't always buttons.
  const trigger = event.target instanceof HTMLElement && event.target.matches('[data-media-view]:not(button)') ? event.target : null;
  if (!trigger || (event.key !== 'Enter' && event.key !== ' ')) return;
  event.preventDefault();
  trigger.click();
});

document.addEventListener('click', event => {
  const trigger = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-media-view]') : null;
  if (!trigger) return;
  event.preventDefault();
  const { mediaGroup } = trigger.dataset;
  items = mediaGroup
    ? [...document.querySelectorAll<HTMLElement>(`[data-media-view][data-media-group="${CSS.escape(mediaGroup)}"]`)]
    : [trigger];
  viewer.toggleAttribute('data-group', items.length > 1);
  pointers.clear();
  turning = false;
  viewer.showModal();
  pager.show(items.indexOf(trigger));
});
// Going back with the viewer open leaves the page it belongs to.
onPage(() => { if (viewer.open) viewer.close(); });
