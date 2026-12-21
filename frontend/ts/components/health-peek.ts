/** The heart on a card opens a short health summary: with a click, or a mouse that rests on it. See also popovers.ts. */
import { sheets } from './snap-sheet.js';

const GAP = 12;
const EDGE = 8;
const hoverable = matchMedia('(hover: hover) and (pointer: fine)');
let shown: { button: HTMLElement; panel: HTMLElement } | undefined;
let timer = 0;

function close(): void {
  shown?.panel.hidePopover();
  shown = undefined;
}

function open(button: HTMLElement): void {
  const panel = document.getElementById(button.getAttribute('popovertarget')!);
  if (!panel || shown?.panel === panel) return;
  close();
  panel.showPopover();
  shown = { button, panel };
  const heart = button.getBoundingClientRect();
  const { offsetWidth, offsetHeight } = panel;
  const middle = heart.left + heart.width / 2;
  const left = Math.min(Math.max(EDGE, middle - offsetWidth / 2), innerWidth - offsetWidth - EDGE);
  const below = heart.bottom + GAP + offsetHeight <= innerHeight;
  panel.style.left = `${left}px`;
  panel.style.top = `${below ? heart.bottom + GAP : Math.max(EDGE, heart.top - GAP - offsetHeight)}px`;
  // The arrow points at the heart, also when the panel had to stay inside the window.
  panel.style.setProperty('--peek-arrow-x', `${Math.min(Math.max(16, middle - left), offsetWidth - 16)}px`);
  panel.dataset.side = below ? 'below' : 'above';
}

const heartAt = (target: EventTarget | null): HTMLElement | null =>
  target instanceof Element ? target.closest<HTMLElement>('[data-health-peek]') : null;
const within = (target: EventTarget | null): boolean =>
  Boolean(shown && target instanceof Node && (shown.panel.contains(target) || shown.button.contains(target)));

document.addEventListener('click', event => {
  const button = event.defaultPrevented ? null : heartAt(event.target);
  if (!button) return;
  // The browser would open it first and move it into place a frame later.
  event.preventDefault();
  clearTimeout(timer);
  if (shown?.button === button) close();
  else open(button);
});
document.addEventListener('beforetoggle', event => {
  if (event.target === shown?.panel && (event as ToggleEvent).newState === 'closed') shown = undefined;
}, { capture: true });

// The browser's own light dismiss isn't reliable on every phone.
document.addEventListener('pointerdown', event => { if (shown && !within(event.target)) close(); }, { capture: true });
addEventListener('scroll', event => { if (shown && !within(event.target)) close(); }, { capture: true, passive: true });
addEventListener('resize', () => { if (shown) close(); });

document.addEventListener('pointerover', event => {
  if (!hoverable.matches || sheets.matches) return;
  const button = heartAt(event.target);
  if (!button && !within(event.target)) return;
  clearTimeout(timer);
  if (button) timer = window.setTimeout(open, 250, button);
});
document.addEventListener('pointerout', event => {
  if (!hoverable.matches || (!heartAt(event.target) && !within(event.target))) return;
  clearTimeout(timer);
  if (!within(event.relatedTarget)) timer = window.setTimeout(close, 200);
});
