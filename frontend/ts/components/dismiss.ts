/** A tap next to an open popover or menu only closes it. The browser would also press whatever is there. */

const MENUS = 'details:is(.section-tabs__more, .catalog-sort)[open]';
/** Longer than a click can follow the end of its tap. */
const CLICK_AFTER = 500;

let swallowing = false;
let timer = 0;

/** What a tap outside closes. What came by itself, a hint or what a mouse rests on, doesn't get in the way of a tap. */
const openOnes = (): HTMLElement[] =>
  [...document.querySelectorAll<HTMLElement>(`:popover-open, ${MENUS}`)].filter(each => each.popover !== 'manual' && !each.matches('.tip, [data-resting]'));

const opens = (target: Element, panel: HTMLElement): boolean =>
  Boolean(panel.id) && target.closest('[popovertarget]')?.getAttribute('popovertarget') === panel.id;

// On the window, so this looks before anything closes itself.
addEventListener('pointerdown', event => {
  clearTimeout(timer);
  const { target } = event;
  const open = openOnes();
  // The button of an open one closes it in its own way.
  swallowing = open.length > 0 && target instanceof Element && !open.some(each => each.contains(target) || opens(target, each));
}, { capture: true });

addEventListener('pointerup', () => {
  if (!swallowing) return;
  // A phone doesn't always close them by itself, and then there is no way out.
  for (const each of openOnes()) {
    if (each instanceof HTMLDetailsElement) each.open = false;
    else each.hidePopover();
  }
  timer = window.setTimeout(() => { swallowing = false; }, CLICK_AFTER);
}, { capture: true });
// It became a scroll.
addEventListener('pointercancel', () => { swallowing = false; }, { capture: true });

// A field would get the focus, and a phone its keyboard.
addEventListener('mousedown', event => { if (swallowing) event.preventDefault(); }, { capture: true });
addEventListener('click', event => {
  // The keyboard's clicks have no position.
  if (!swallowing || event.detail === 0) return;
  swallowing = false;
  event.preventDefault();
  event.stopImmediatePropagation();
}, { capture: true });
