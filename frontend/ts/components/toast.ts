/** A short message above the bar at the bottom. A new one takes the place of the last. */
import { createSpring, reducedMotion } from '../core/motion.js';

const STAYS = 4000, STAYS_AFTER_FAILURE = 8000;
let leave: (() => void) | undefined;

export function toast(message: string, failed = false): void {
  leave?.();
  const element = document.createElement('p');
  element.className = 'toast';
  element.toggleAttribute('data-failed', failed);
  element.setAttribute('role', failed ? 'alert' : 'status');
  document.body.append(element);
  // Screen readers only announce what changes in an element that is there already.
  element.textContent = message;
  const y = createSpring(28, value => element.style.setProperty('--y', `${value}px`), { response: .4, dampingRatio: .85 });
  y.to(0);
  if (!reducedMotion()) element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140 });

  const close = (): void => {
    clearTimeout(timer);
    if (leave === close) leave = undefined;
    if (reducedMotion()) {
      element.remove();
      return;
    }
    y.to(20);
    const fade = element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' });
    fade.onfinish = fade.oncancel = () => { y.stop(); element.remove(); };
  };
  const timer = setTimeout(close, failed ? STAYS_AFTER_FAILURE : STAYS);
  element.addEventListener('click', close, { once: true });
  leave = close;
}
