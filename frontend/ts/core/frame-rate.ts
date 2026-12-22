/**
 * Notices when this device can't keep up: after a few choppy page changes in a row Shelf goes without animations here.
 * Settings → Presets says so and can turn this off. What is measured stays in the browser.
 */
import { applyAppearance, SLOW_KEY, wantsMotionToAdapt } from '../appearance/apply.js';
import { notify } from '../components/message.js';
import { choiceValue } from './choices.js';
import { reducedMotion } from './motion.js';

/** Milliseconds that a page change is watched, and the usual time between its frames from which it looks choppy (below 25 a second). */
const WATCHED = 400;
const CHOPPY = 40;
const IN_A_ROW = 3;
let choppy = 0;

function judge(gaps: number[]): void {
  const usual = gaps.sort((a, b) => a - b)[Math.floor(gaps.length / 2)];
  choppy = usual > CHOPPY ? choppy + 1 : 0;
  if (choppy < IN_A_ROW) return;
  choppy = 0;
  try { localStorage.setItem(SLOW_KEY, String(Date.now())); } catch { return; }
  applyAppearance(choiceValue);
  notify('Animations are off, because pages moved slowly on this device.',
    { href: `${document.body.dataset.catalogBase ?? ''}/settings/presets`, text: 'Change this' });
}

/** Call when a page change starts to move. */
export function watchFrames(): void {
  if (reducedMotion() || !wantsMotionToAdapt(choiceValue)) return;
  const gaps: number[] = [];
  const start = performance.now();
  let last = start;
  const frame = (): void => {
    // A tab in the background gets no frames, which says nothing about the device.
    if (document.hidden) return;
    const now = performance.now();
    gaps.push(now - last);
    last = now;
    if (now - start < WATCHED) requestAnimationFrame(frame);
    else judge(gaps);
  };
  requestAnimationFrame(frame);
}
