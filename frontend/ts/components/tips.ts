/**
 * What a control does, in a small bubble.
 * A mouse that rests on it or the keyboard shows `data-tip`, and any `title`, which the browser would draw its own way.
 * `data-nudge` also points it out by itself the first time, because a phone has nothing to rest on it.
 */
import { onPage } from '../core/page.js';
import { placeBeside } from './place.js';

const REST = 350;
/** Long enough for the page to have settled. */
const NUDGE_AFTER = 1200;
const SEEN = 'shelf-hints-seen';
const hoverable = matchMedia('(hover: hover) and (pointer: fine)');
const TIPPED = '[data-tip], [title]:not(iframe, [title=""])';

let bubble: HTMLElement | undefined;
let owner: HTMLElement | undefined;
let timer = 0;

/** The browser shows a `title` too, so it moves. Its text stays the name of something that has no other. */
function textOf(element: HTMLElement): string {
  const title = element.getAttribute('title');
  if (title) {
    element.dataset.tip = title;
    element.removeAttribute('title');
    if (!element.hasAttribute('aria-label') && !element.textContent?.trim()) element.setAttribute('aria-label', title);
  }
  return (element.hasAttribute('data-in-comparison') && element.dataset.tipChosen) || element.dataset.tip || '';
}

function hide(): void {
  clearTimeout(timer);
  if (bubble?.matches(':popover-open')) bubble.hidePopover();
  owner?.removeAttribute('aria-describedby');
  owner = undefined;
}

function show(element: HTMLElement, nudge = false): void {
  const text = textOf(element);
  if (!text || !element.isConnected || owner === element) return;
  hide();
  if (!bubble) {
    bubble = document.createElement('div');
    bubble.id = 'tip';
    bubble.popover = 'manual';
  }
  if (!bubble.isConnected) document.body.append(bubble);
  bubble.className = nudge ? 'peek tip tip--nudge' : 'peek tip';
  bubble.setAttribute('role', nudge ? 'status' : 'tooltip');
  bubble.textContent = text;
  if (nudge) {
    const done = document.createElement('button');
    done.type = 'button';
    done.textContent = 'Got it';
    done.addEventListener('click', hide);
    bubble.append(done);
  }
  owner = element;
  element.setAttribute('aria-describedby', 'tip');
  bubble.showPopover();
  placeBeside(bubble, element);
}

/** Points something out right after it happened. Says whether it could. */
export function pointOut(element: HTMLElement, text: string): boolean {
  if (document.hidden || document.documentElement.hasAttribute('data-hints') || !element.checkVisibility()
    || document.querySelector('dialog[open], :popover-open, .experiment-card:not([hidden]), html[data-server-lists], html[data-members-open]')) return false;
  const before = element.dataset.tip;
  element.dataset.tip = text;
  show(element, true);
  if (before === undefined) delete element.dataset.tip;
  else element.dataset.tip = before;
  return owner === element;
}

const tippedAt = (target: EventTarget | null): HTMLElement | null =>
  target instanceof Element ? target.closest<HTMLElement>(TIPPED) : null;
const nudging = (): boolean => Boolean(owner && bubble?.classList.contains('tip--nudge'));

document.addEventListener('pointerover', event => {
  if (!hoverable.matches || nudging()) return;
  const element = tippedAt(event.target);
  if (!element || element === owner) return;
  textOf(element);
  clearTimeout(timer);
  timer = window.setTimeout(show, REST, element);
});
document.addEventListener('pointerout', event => {
  const element = tippedAt(event.target);
  if (!element || nudging() || (event.relatedTarget instanceof Node && element.contains(event.relatedTarget))) return;
  hide();
});
document.addEventListener('focusin', event => {
  const element = tippedAt(event.target);
  if (element?.matches(':focus-visible') && element === event.target) show(element);
});
document.addEventListener('focusout', () => { if (!nudging()) hide(); });
document.addEventListener('pointerdown', event => {
  if (!(event.target instanceof Node && bubble?.contains(event.target))) hide();
}, { capture: true });
document.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); }, { capture: true });
addEventListener('scroll', hide, { capture: true, passive: true });
addEventListener('resize', hide);

function seen(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(SEEN) ?? '[]');
    return Array.isArray(saved) ? saved.filter(item => typeof item === 'string') : [];
  } catch { return []; }
}

/** One each session, and only what is on the screen while nothing else asks for attention. */
onPage(signal => {
  signal.addEventListener('abort', hide);
  const root = document.documentElement;
  const nudges = [...document.querySelectorAll<HTMLElement>('[data-nudge]')];
  if (!nudges.length || root.hasAttribute('data-hints')) return;
  try { if (sessionStorage.getItem(SEEN)) return; } catch { return; }
  const known = seen();
  const waiting = new Map<Element, number>();
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      clearTimeout(waiting.get(target));
      if (!isIntersecting) continue;
      waiting.set(target, window.setTimeout(() => {
        if (document.hidden || owner || document.querySelector('dialog[open], :popover-open, .site-review-invite:not([hidden]), .experiment-card:not([hidden]), html[data-server-lists], html[data-members-open]')) return;
        const element = target as HTMLElement;
        observer.disconnect();
        waiting.forEach(clearTimeout);
        show(element, true);
        try {
          sessionStorage.setItem(SEEN, '1');
          localStorage.setItem(SEEN, JSON.stringify([...known, element.dataset.nudge]));
        } catch { /* It may point at this again. */ }
      }, NUDGE_AFTER));
    }
  }, { threshold: 1, rootMargin: '-56px 0px' });
  for (const element of nudges) if (!known.includes(element.dataset.nudge!)) observer.observe(element);
  signal.addEventListener('abort', () => {
    observer.disconnect();
    waiting.forEach(clearTimeout);
  });
});
