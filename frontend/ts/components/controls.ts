/** Switches and segmented controls: their thumbs ride a spring, so changing your mind turns them round midway. */
import { createSpring, type Spring } from '../core/motion.js';
import { onPage, onPageLayout } from '../core/page.js';

const switches = new WeakMap<HTMLInputElement, Spring>();
const segmented = new Map<HTMLElement, () => void>();

/** Slides the thumbs to where their controls are now. */
export function moveThumbs(): void {
  for (const input of document.querySelectorAll<HTMLInputElement>('input.switch')) {
    const spring = switches.get(input);
    if (spring && spring.target !== Number(input.checked)) spring.to(Number(input.checked));
  }
  for (const place of segmented.values()) place();
}

onPage(signal => {
  for (const input of document.querySelectorAll<HTMLInputElement>('input.switch')) {
    const spring = switches.get(input) ?? createSpring(0, value => input.style.setProperty('--thumb', value.toFixed(4)), {
      response: .32, dampingRatio: .85, precision: .001, kind: 'highlights',
    });
    switches.set(input, spring);
    spring.set(Number(input.checked));
    input.addEventListener('change', () => spring.to(Number(input.checked)), { signal });
  }
});

onPageLayout(signal => {
  for (const group of document.querySelectorAll<HTMLElement>('.segmented')) {
    const thumb = document.createElement('span');
    thumb.className = 'segmented__thumb';
    thumb.setAttribute('aria-hidden', 'true');
    group.prepend(thumb);
    const x = createSpring(0, value => thumb.style.setProperty('--x', `${value}px`), { response: .36, dampingRatio: .9, kind: 'highlights' });
    const width = createSpring(0, value => thumb.style.setProperty('--w', `${value}px`), { response: .36, kind: 'highlights' });
    let placed = false;
    const place = (): void => {
      const checked = group.querySelector('input:checked')?.closest('label');
      thumb.hidden = !checked;
      if (!checked) return;
      const { offsetLeft, offsetWidth } = checked;
      // A hidden tab has no size yet. The observer places the thumb once it has.
      if (placed && offsetWidth) {
        x.to(offsetLeft);
        width.to(offsetWidth);
      } else {
        x.set(offsetLeft);
        width.set(offsetWidth);
        placed = offsetWidth > 0;
      }
    };
    segmented.set(group, place);
    group.addEventListener('change', place, { signal });
    // Its first report comes before the first paint, so it also does the first placement.
    const observer = new ResizeObserver(() => {
      placed = false;
      place();
    });
    observer.observe(group);
    signal.addEventListener('abort', () => {
      observer.disconnect();
      x.stop();
      width.stop();
      thumb.remove();
      segmented.delete(group);
    }, { once: true });
  }
});
