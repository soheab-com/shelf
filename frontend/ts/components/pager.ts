/** Pages side by side, of which one shows: pictures in the viewer, features in their sheet. */
import { createSpring, createVelocityTracker, rubberBand } from '../core/motion.js';

export interface Pager {
  /** The element with the current page. */
  readonly front: HTMLElement;
  /** Shows a page without moving. */
  show(page: number): void;
  /** Slides to the next (1) or previous (-1) page. Returns whether there is one. */
  turn(direction: number): boolean;
  /** A finger went down at `x`. The page can be caught while it is still sliding. */
  hold(x: number): void;
  drag(x: number): void;
  release(): void;
}

/**
 * `layers` are two elements on top of each other in `viewport`, which take turns.
 * `fill` puts a page in one of them, and returns false when there is no such page.
 * `turned` runs when another page becomes the current one.
 */
export function createPager(viewport: HTMLElement, layers: [HTMLElement, HTMLElement], { fill, turned }: {
  fill(layer: HTMLElement, page: number): boolean;
  turned(page: number): void;
}): Pager {
  let [front, back] = layers;
  let page = 0;
  /** The page in `back`, if it has one. */
  let neighbour: number | undefined;
  let start = 0, startX = 0;
  const speed = createVelocityTracker();
  const width = (): number => viewport.clientWidth || 1;
  const place = (layer: HTMLElement, distance: number): void => {
    layer.style.transform = distance ? `translate3d(${distance * width()}px,0,0)` : '';
  };

  // Counted in pages, so it still fits when the viewport changes size.
  const strip = createSpring(0, position => {
    place(front, page - position);
    if (neighbour !== undefined) place(back, neighbour - position);
  }, { response: .4, precision: .001, onRest: () => prepare(undefined) });

  function prepare(next: number | undefined): boolean {
    if (next !== neighbour) neighbour = next !== undefined && fill(back, next) ? next : undefined;
    back.hidden = neighbour === undefined;
    back.inert = true;
    return neighbour !== undefined;
  }

  function turnTo(direction: number, velocity?: number): boolean {
    if (!prepare(page + direction)) return false;
    [front, back] = [back, front];
    neighbour = page;
    page += direction;
    front.inert = false;
    back.inert = true;
    turned(page);
    strip.to(page, velocity);
    return true;
  }

  return {
    get front() { return front; },
    show(next) {
      page = next;
      fill(front, page);
      front.hidden = front.inert = false;
      strip.set(page);
      prepare(undefined);
      turned(page);
    },
    turn: direction => turnTo(direction),
    hold(x) {
      strip.stop();
      start = strip.value;
      startX = x;
      speed.reset();
      speed.add(x);
    },
    drag(x) {
      speed.add(x);
      const offset = start - (x - startX) / width() - page;
      const more = offset !== 0 && prepare(page + Math.sign(offset));
      strip.set(page + (more ? Math.max(-1, Math.min(1, offset)) : rubberBand(offset, 1)));
    },
    release() {
      const velocity = -speed.velocity() / width();
      const landing = strip.value + velocity * .25 - page;
      if (Math.abs(landing) < .5 || !turnTo(Math.sign(landing), velocity)) strip.to(page, velocity);
    },
  };
}
