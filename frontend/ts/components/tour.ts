/** "What's new": a sheet with the latest features to swipe through. It is fetched the first time it opens. */
import { reducedMotion } from '../core/motion.js';
import { pageSignal, prepareContent } from '../core/page.js';
import { startProgress } from '../core/progress.js';
import { loadStylesheet } from '../navigation/page-styles.js';
import { readPage } from '../navigation/visit.js';
import { animateSheet } from './snap-sheet.js';

/** How long the slides have to lie still before a swipe counts as finished. */
const SETTLES_AFTER = 120;

/** Returns the function that opens the tour at its first slide. */
function mount(tour: HTMLDialogElement): () => void {
  const find = <T extends HTMLElement>(selector: string): T => tour.querySelector<T>(selector)!;
  const slides = find('[data-tour-slides]');
  const count = find('[data-tour-count]');
  const hint = find('[data-tour-hint]');
  const back = find<HTMLButtonElement>('[data-tour-step="-1"]');
  const next = find<HTMLButtonElement>('[data-tour-step="1"]');
  const pages = [...slides.children] as HTMLElement[];
  let index = 0;
  let dismiss = (): void => {};
  let timer = 0;

  const inView = (): number =>
    Math.min(pages.length - 1, Math.max(0, Math.round(slides.scrollLeft / Math.max(1, slides.clientWidth))));

  function select(page: number): void {
    index = page;
    pages.forEach((slide, i) => {
      if (i !== index && slide.contains(document.activeElement)) slides.focus({ preventScroll: true });
      slide.inert = i !== index;
    });
    count.textContent = `${index + 1} of ${pages.length}`;
    back.disabled = index === 0;
    next.textContent = (index === pages.length - 1 ? next.dataset.doneLabel : next.dataset.nextLabel)!;
  }

  function step(direction: number): void {
    if (index + direction >= pages.length) {
      dismiss();
      return;
    }
    select(Math.max(0, index + direction));
    clearTimeout(timer);
    slides.scrollTo({ left: index * slides.clientWidth, behavior: reducedMotion() ? 'instant' : 'smooth' });
  }

  slides.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (!tour.open || index === inView()) return;
      select(inView());
      hint.setAttribute('data-swiped', '');
    }, SETTLES_AFTER);
  }, { passive: true });
  back.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  find('[data-tour-close]').addEventListener('click', () => dismiss());
  tour.addEventListener('click', event => {
    // Closed before the next page opens, so the focus can go there.
    if (event.target instanceof Element && event.target.closest('[data-tour-done]')) tour.close();
  });
  tour.addEventListener('keydown', event => {
    if (event.target instanceof HTMLSelectElement || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });
  tour.addEventListener('close', () => clearTimeout(timer));

  return () => {
    if (tour.open) return;
    select(0);
    hint.removeAttribute('data-swiped');
    tour.showModal();
    dismiss = animateSheet(tour, find('.sheet-grip'), slides, pageSignal()!, {
      initial: 'full', scrollTop: () => pages[inView()].scrollTop,
    });
    slides.scrollTo({ left: 0, behavior: 'instant' });
    for (const page of pages) page.scrollTop = 0;
    find('.wn-tour__x').focus({ preventScroll: true });
  };
}

async function load(address: string): Promise<() => void> {
  const response = await fetch(address);
  if (!response.ok) throw new Error('The tour is unavailable.');
  const tour = readPage(await response.text()).querySelector<HTMLDialogElement>('[data-whats-new-tour]')!;
  prepareContent(tour);
  document.body.append(tour);
  return mount(tour);
}

let tour: Promise<() => void> | undefined;
export async function openTour(): Promise<void> {
  const source = document.querySelector<HTMLElement>('[data-tour-source]');
  if (!source) return;
  const finishProgress = startProgress();
  try {
    const { tourSource, tourStyle, tourScenes } = source.dataset;
    const [open] = await Promise.all([tour ??= load(tourSource!), loadStylesheet(tourStyle!), loadStylesheet(tourScenes!)]);
    if (source.isConnected) open();
  } catch (error) {
    tour = undefined;
    console.error(error);
  } finally {
    finishProgress();
  }
}

document.addEventListener('click', event => {
  if (event.target instanceof Element && event.target.closest('[data-tour-open]')) void openTour();
});
