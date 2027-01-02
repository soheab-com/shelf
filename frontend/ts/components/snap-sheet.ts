/** Sheets: what a small screen opens from its lower edge, where a thumb can reach and drag it. */
import { createSpring, createVelocityTracker, rubberBand } from '../core/motion.js';
import { pageSignal } from '../core/page.js';

/** Below this width menus, popovers and dialogs open as a sheet. */
export const sheets = matchMedia('(max-width: 899px)');

const CLOSERS = '[data-sheet-close], [data-dialog-close]';
/** A dialog can hold others, which report their events to it as well. */
const belongsTo = (dialog: HTMLDialogElement, target: EventTarget | null): target is Element =>
  target instanceof Element && target.closest('dialog') === dialog;
const closes = (dialog: HTMLDialogElement, event: Event): boolean =>
  event.target === dialog || (belongsTo(dialog, event.target) && Boolean(event.target.closest(CLOSERS)));

function createGrip(): HTMLElement {
  const grip = document.createElement('div');
  grip.className = 'sheet-grip';
  grip.setAttribute('role', 'slider');
  grip.tabIndex = 0;
  grip.setAttribute('aria-label', 'Sheet height');
  grip.setAttribute('aria-orientation', 'vertical');
  return grip;
}

/**
 * Darkens what is behind `dialog`: 0 is clear, 1 is all the way. It moves an animation that stands still, because a
 * variable on the dialog would restyle everything in it on every frame.
 */
function backdropOf(dialog: HTMLDialogElement): { shade(amount: number): void; clear(): void } {
  const fade = dialog.animate({ opacity: [0, .42] }, { duration: 1000, fill: 'both', pseudoElement: '::backdrop' });
  fade.pause();
  return {
    // Just short of the end: there it would be finished.
    shade(amount) { fade.currentTime = Math.max(0, Math.min(.999, amount)) * 1000; },
    clear() { fade.cancel(); },
  };
}

/** Move the whole surface on the compositor. Its scroll viewport never reflows during a drag. */
export function animateSheet(
  dialog: HTMLDialogElement, grip: HTMLElement, scroll: HTMLElement, signal: AbortSignal,
  { initial = 'medium', scrollTop = () => scroll.scrollTop }: {
    initial?: 'full' | 'medium';
    scrollTop?: () => number;
  } = {},
) {
  const surface = grip.parentElement!;
  const events = new AbortController();
  const options = { signal: events.signal };
  const velocity = createVelocityTracker();
  let height = 0, medium = 0;
  let stop: 'full' | 'medium' | 'closed' = 'full';
  let drag: { x: number; y: number; base: number; held: boolean } | undefined;
  dialog.classList.add('snap-sheet');
  let room = 0;
  // Reads first: after a change, the browser would lay the sheet out again to answer.
  function measure() {
    height = surface.offsetHeight;
    room = innerHeight;
    const offset = height - room * .6;
    medium = offset > 72 ? offset : 0;
    surface.style.setProperty('--sheet-offset', medium + 'px');
    grip.setAttribute('aria-valuemin', String(Math.round((height - medium) / room * 100)));
    grip.setAttribute('aria-valuemax', String(Math.round(height / room * 100)));
  }
  measure();
  const backdrop = backdropOf(dialog);
  const position = createSpring(height, y => {
    if (stop === 'closed' && y >= height && dialog.open) dialog.close();
    surface.style.transform = `translate3d(0,${y}px,0)`;
    backdrop.shade((height - y) / (height - medium));
  }, { response: .39, dampingRatio: .96, precision: .4, kind: 'sheets', onRest() {
    if (stop === 'closed') dialog.close();
  } });
  function snap(to: typeof stop, speed = 0) {
    if (stop === 'closed') return;
    stop = to === 'medium' && !medium ? 'full' : to;
    const y = stop === 'closed' ? height + 12 : stop === 'medium' ? medium : 0;
    dialog.dataset.detent = stop;
    if (stop !== 'closed') {
      grip.setAttribute('aria-valuenow', String(Math.round((height - y) / room * 100)));
      grip.setAttribute('aria-valuetext', stop === 'full' ? 'Expanded' : 'Half open');
    }
    position.to(y, speed);
  }
  const dismiss = () => snap('closed');
  position.set(height);
  snap(initial);
  const observer = new ResizeObserver(() => {
    if (!dialog.open || height === surface.offsetHeight || drag) return;
    measure();
    snap(stop);
  });
  observer.observe(surface);
  function clean() {
    position.stop();
    observer.disconnect();
    events.abort();
    signal.removeEventListener('abort', clean);
    dialog.classList.remove('snap-sheet');
    surface.style.removeProperty('transform');
    surface.style.removeProperty('--sheet-offset');
    backdrop.clear();
    delete dialog.dataset.detent;
    if (dialog.open) dialog.close();
  }
  signal.addEventListener('abort', clean, { once: true });
  dialog.addEventListener('close', clean, options);
  dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(); }, options);
  dialog.addEventListener('click', e => { if (closes(dialog, e)) dismiss(); }, options);
  dialog.addEventListener('focusin', e => {
    if (stop === 'medium' && belongsTo(dialog, e.target) &&
        (e.target.matches('input,select,textarea') || e.target.getBoundingClientRect().bottom > innerHeight - 8)) snap('full');
  }, options);
  grip.addEventListener('keydown', e => {
    if (!['ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
    e.preventDefault();
    snap(['ArrowUp','End'].includes(e.key) ? 'full' : 'medium');
  }, options);
  const begin = (x: number, y: number, held: boolean) => {
    if (stop === 'closed') return;
    if (held) position.stop();
    drag = { x, y, base: position.value, held };
    velocity.reset();
    velocity.add(y);
  };
  const move = (x: number, y: number, event: Event) => {
    if (!drag) return;
    const dy = y - drag.y;
    if (!drag.held) {
      if (Math.max(Math.abs(dy), Math.abs(x - drag.x)) < 5) return;
      if (!event.cancelable || Math.abs(dy) < Math.abs(x - drag.x) ||
          (stop === 'full' && (dy < 0 || scrollTop() > 1))) {
        drag = undefined;
        return;
      }
      drag.base = position.value;
      drag.held = true;
    }
    if (event.cancelable) event.preventDefault();
    velocity.add(y);
    const raw = drag.base + dy;
    position.set(raw < 0 ? rubberBand(raw, 70, .28) : raw);
  };
  const release = (cancel = false) => {
    const held = drag?.held;
    drag = undefined;
    if (!held) return;
    if (cancel) { snap(stop); return; }
    const speed = Math.max(-3200, Math.min(3200, velocity.velocity()));
    const projected = position.value + speed * .18;
    snap(projected > (height + medium) / 2 ? 'closed' : projected > medium / 2 ? 'medium' : 'full', speed);
  };
  dialog.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) { release(true); return; }
    if (!belongsTo(dialog, event.target) || event.target === dialog || event.target.closest('input[type=range],textarea,video,pre')) return;
    const touch = event.touches[0];
    begin(touch.clientX, touch.clientY, grip.contains(event.target));
  }, { ...options, passive: true });
  dialog.addEventListener('touchmove', event => {
    const t = event.touches[0];
    if (t) move(t.clientX, t.clientY, event);
  }, { ...options, passive: false });
  dialog.addEventListener('touchend', () => release(), options);
  dialog.addEventListener('touchcancel', () => release(true), options);
  grip.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    grip.setPointerCapture(e.pointerId);
    begin(e.clientX, e.clientY, true);
  }, options);
  grip.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch' && grip.hasPointerCapture(e.pointerId)) move(e.clientX, e.clientY, e);
  }, options);
  grip.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') release(); }, options);
  grip.addEventListener('pointercancel', e => { if (e.pointerType !== 'touch') release(true); }, options);
  scroll.addEventListener('wheel', e => { if (e.deltaY > 0 && stop === 'medium') snap('full'); }, options);
  return dismiss;
}

/** The same on a wide screen: a panel that slides in from the right edge. */
export function animatePanel(dialog: HTMLDialogElement, surface: HTMLElement, signal: AbortSignal) {
  const events = new AbortController();
  const options = { signal: events.signal };
  let closing = false;
  dialog.classList.add('side-panel');
  const width = surface.offsetWidth;
  const backdrop = backdropOf(dialog);
  const position = createSpring(width, x => {
    surface.style.transform = x ? `translate3d(${x}px,0,0)` : '';
    backdrop.shade(1 - x / width);
    if (closing && x >= width) dialog.close();
  }, { response: .36, precision: .4, kind: 'sheets', onRest() { if (closing) dialog.close(); } });
  const dismiss = () => {
    closing = true;
    // A little past the edge, so its shadow is gone too.
    position.to(width + 40);
  };
  function clean() {
    position.stop();
    events.abort();
    signal.removeEventListener('abort', clean);
    dialog.classList.remove('side-panel');
    surface.style.removeProperty('transform');
    backdrop.clear();
    if (dialog.open) dialog.close();
  }
  position.set(width);
  position.to(0);
  signal.addEventListener('abort', clean, { once: true });
  dialog.addEventListener('close', clean, options);
  dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(); }, options);
  dialog.addEventListener('click', e => { if (closes(dialog, e)) dismiss(); }, options);
}

/** Temporarily put the original controls in a modal, keeping their state and listeners. */
export function presentSheet(
  content: HTMLElement, title: string, signal: AbortSignal, onClose: () => void,
  { initial = 'medium', outside = false }: {
    initial?: 'full' | 'medium';
    /** Take the content out of where it is, when that place is closed or styles what is in it. */
    outside?: boolean;
  } = {},
) {
  const host = document.createElement('dialog');
  // With the look of a sheet from the start, or opening it lays everything out a second time.
  host.className = 'control-sheet snap-sheet';
  host.setAttribute('aria-label', title);
  host.innerHTML = '<div class="sheet-surface"><header><strong></strong><button type="button" aria-label="Close" data-sheet-close>×</button></header></div>';
  host.querySelector('strong')!.textContent = title;
  const grip = createGrip();
  const place = outside ? document.createComment('in a sheet') : host;
  content.before(place);
  if (outside) document.body.append(host);
  host.firstElementChild!.prepend(grip);
  host.firstElementChild!.append(content);
  host.showModal();
  const dismiss = animateSheet(host, grip, content, signal, { initial });
  // A link opens its page under the sheet, so the sheet makes way.
  host.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a[href]')) dismiss();
  });
  const restore = () => {
    signal.removeEventListener('abort', restore);
    if (!host.parentNode) return;
    place.replaceWith(content);
    host.remove();
    onClose();
  };
  host.addEventListener('close', restore, { once: true });
  signal.addEventListener('abort', restore, { once: true });
  return dismiss;
}

/** Opens a dialog from the markup: in the middle of a wide screen, as a sheet on a small one. */
export function openDialog(dialog: HTMLDialogElement, { initial }: { initial?: 'full' | 'medium' } = {}): void {
  if (dialog.open) return;
  const signal = pageSignal();
  const surface = dialog.firstElementChild;
  if (!sheets.matches || !signal || !(surface instanceof HTMLElement)) {
    dialog.showModal();
    return;
  }
  const grip = createGrip();
  surface.prepend(grip);
  surface.classList.add('sheet-surface');
  dialog.classList.add('snap-sheet');
  dialog.addEventListener('close', () => {
    grip.remove();
    surface.classList.remove('sheet-surface');
  }, { once: true });
  dialog.showModal();
  animateSheet(dialog, grip, surface.querySelector<HTMLElement>('[data-sheet-scroll]') ?? surface, signal, { initial });
}
