/** The thin bar at the top of the window. It only appears when something takes longer than a blink. */

const SHOW_AFTER = 130;
const SHOW_FOR = 170;

const bar = document.querySelector<HTMLElement>('[data-page-progress]');
let users = 0;
let timer: number | undefined;
let shownAt = 0;

/** Returns the function that marks this piece of work as finished. */
export function startProgress(): () => void {
  if (!bar) return () => {};
  if (++users === 1) {
    clearTimeout(timer);
    if (!bar.hasAttribute('data-visible')) {
      timer = window.setTimeout(() => {
        shownAt = performance.now();
        bar.setAttribute('data-visible', '');
      }, SHOW_AFTER);
    }
  }
  let finished = false;
  return () => {
    if (finished) return;
    finished = true;
    if (--users !== 0) return;
    clearTimeout(timer);
    if (!bar.hasAttribute('data-visible')) return;
    timer = window.setTimeout(() => bar.removeAttribute('data-visible'), Math.max(0, SHOW_FOR - (performance.now() - shownAt)));
  };
}
