/**
 * How one page makes way for the next. The pages themselves move, from the moment of the tap. A view transition of the
 * whole page would first paint the old one into a picture, and on a phone that freezes everything for longer than the
 * movement lasts. Only what travels between two pages is pictured (see shared-parts.ts).
 * What the movements look like is up to the design: "How each design moves" in designs.css.
 */
const BAR = '.section-tabs:not(.section-tabs--activity, [hidden])';
const LEAVING = 'page-leaving', ARRIVING = 'page-arriving', BACK = 'page-back';

/** What moves within `part`: all of it, or everything around its tab bar. That can be fixed to the window, and stays. */
function piecesOf(part: Element | null, bar = part?.querySelector(BAR)): HTMLElement[] {
  if (!part) return [];
  if (!bar) return [part as HTMLElement];
  return [...part.children].flatMap(child => {
    if (child === bar || child.matches('template, script, dialog, [hidden]')) return [];
    return child.contains(bar) ? piecesOf(child, bar) : [child as HTMLElement];
  });
}

/** Sizes and turns are seen from the middle of the screen, however long the page is. A page of Burgundy's book hangs on its left edge. */
function seenFromTheMiddle(pieces: HTMLElement[]): void {
  const places = pieces.map(piece => piece.getBoundingClientRect());
  const x = document.documentElement.dataset.style === 'burgundy' ? Math.min(...places.map(({ left }) => left)) : innerWidth / 2;
  pieces.forEach((piece, i) => { piece.style.transformOrigin = `${x - places[i].left}px ${innerHeight / 2 - places[i].top}px`; });
}

/** Answers a tap: the old page starts to go, and waits half faded for the next one. */
export function startLeaving(part: string, back: boolean): void {
  const pieces = piecesOf(document.querySelector(part));
  seenFromTheMiddle(pieces);
  for (const piece of pieces) {
    piece.classList.toggle(BACK, back);
    piece.classList.add(LEAVING);
  }
}

/** For what is still there after the change, or when the next page never came. */
export function stopLeaving(): void {
  for (const piece of document.querySelectorAll<HTMLElement>(`.${LEAVING}`)) {
    piece.classList.remove(LEAVING, BACK);
    piece.style.removeProperty('transform-origin');
  }
}

export const hasBar = (part: string): boolean => document.querySelector(part)?.querySelector(BAR) !== null;

/** Lets the new page come in, with its tab bar when the old page had none. Resolves when it is in its place, or has gone again. */
export function arrive(part: string, back: boolean, withBar: boolean): Promise<unknown> {
  // Only its opacity: anything else would take a bar at the bottom from its place.
  if (withBar) document.querySelector(part)?.querySelector(BAR)?.animate({ opacity: [0, 1] }, { duration: 240, easing: 'ease-out' });
  const pieces = piecesOf(document.querySelector(part));
  seenFromTheMiddle(pieces);
  return Promise.all(pieces.map(async piece => {
    piece.classList.toggle(BACK, back);
    piece.classList.add(ARRIVING);
    // A piece that is hidden or doesn't move has nothing to wait for, and a tap in between ends the wait early.
    await Promise.allSettled(piece.getAnimations().map(animation => animation.finished));
    piece.classList.remove(ARRIVING);
    // After a tap in between, it is leaving by now.
    if (piece.classList.contains(LEAVING)) return;
    piece.classList.remove(BACK);
    piece.style.removeProperty('transform-origin');
  }));
}
