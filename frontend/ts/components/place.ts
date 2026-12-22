const GAP = 12;
const EDGE = 8;

/** Puts an open panel under what it belongs to, or above it when there is no room, with its arrow pointing there. */
export function placeBeside(panel: HTMLElement, owner: Element): void {
  const box = owner.getBoundingClientRect();
  const { offsetWidth, offsetHeight } = panel;
  const middle = box.left + box.width / 2;
  const left = Math.max(EDGE, Math.min(middle - offsetWidth / 2, innerWidth - offsetWidth - EDGE));
  const below = box.bottom + GAP + offsetHeight <= innerHeight;
  panel.style.left = `${left}px`;
  panel.style.top = `${below ? box.bottom + GAP : Math.max(EDGE, box.top - GAP - offsetHeight)}px`;
  // The arrow still points there when the panel had to stay inside the window.
  panel.style.setProperty('--peek-arrow-x', `${Math.min(Math.max(16, middle - left), offsetWidth - 16)}px`);
  panel.dataset.side = below ? 'below' : 'above';
}
