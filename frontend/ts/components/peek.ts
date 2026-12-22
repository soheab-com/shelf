/** Short explanations next to what they explain, like the heart on a card: a click opens one, or a mouse that rests on it. See also popovers.ts. */
import { placeBeside } from './place.js';
import { sheets } from './snap-sheet.js';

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
  placeBeside(panel, button);
}

const openerAt = (target: EventTarget | null): HTMLElement | null =>
  target instanceof Element ? target.closest<HTMLElement>('[data-peek]') : null;
const within = (target: EventTarget | null): boolean =>
  Boolean(shown && target instanceof Node && (shown.panel.contains(target) || shown.button.contains(target)));

document.addEventListener('click', event => {
  const button = event.defaultPrevented ? null : openerAt(event.target);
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
  const button = openerAt(event.target);
  if (!button && !within(event.target)) return;
  clearTimeout(timer);
  if (button) timer = window.setTimeout(open, 250, button);
});
document.addEventListener('pointerout', event => {
  if (!hoverable.matches || (!openerAt(event.target) && !within(event.target))) return;
  clearTimeout(timer);
  if (!within(event.relatedTarget)) timer = window.setTimeout(close, 200);
});
