/** The catalog's filters: a sidebar when there is room, a panel on tablets and a sheet on phones. */
import { presentSheet, sheets } from '../components/snap-sheet.js';
import { onPage } from '../core/page.js';

const sidebar = matchMedia('(min-width: 1100px)');
/** In the Discord server design a form is always a modal. */
const modal = (): boolean => sheets.matches || document.documentElement.dataset.style === 'server';

/** Whether the visitor opened or closed the panel. Until then the stylesheet shows it as a sidebar only. */
let expanded: boolean | undefined;

/** Fields that belong together. Returns a function that brings them in line again after a reset. */
function linkFields(form: HTMLFormElement, signal: AbortSignal): () => void {
  const activity = form.querySelector<HTMLSelectElement>('select[name="activity"]')!;
  const customWindow = form.querySelector<HTMLElement>('[data-custom-push-window]')!;
  const days = customWindow.querySelector('input')!;
  const score = form.querySelector<HTMLInputElement>('#catalog-min-health')!;
  const slider = form.querySelector<HTMLInputElement>('#catalog-min-health-range')!;

  const syncWindow = (): void => {
    const custom = activity.value === '-2';
    customWindow.hidden = !custom;
    days.disabled = !custom;
    days.required = custom;
  };
  const syncSlider = (): void => { slider.value = score.value || '0'; };
  activity.addEventListener('change', syncWindow, { signal });
  score.addEventListener('input', syncSlider, { signal });
  slider.addEventListener('input', () => { score.value = slider.valueAsNumber ? slider.value : ''; }, { signal });

  const sync = (): void => {
    syncWindow();
    syncSlider();
  };
  sync();
  return sync;
}

onPage(signal => {
  const panel = document.getElementById('catalog-filters');
  const opener = document.getElementById('open-catalog-filters');
  const form = panel?.querySelector('form');
  if (!panel || !opener || !form) return;
  const options = { signal };
  const syncFields = linkFields(form, signal);
  let closeSheet: (() => void) | undefined;

  const isOpen = (): boolean => Boolean(closeSheet) || (!modal() && (expanded ?? sidebar.matches));
  function update(): void {
    if (expanded === undefined) delete panel!.dataset.open;
    else panel!.dataset.open = String(expanded);
    opener!.setAttribute('aria-expanded', String(isOpen()));
  }
  function expand(open: boolean): void {
    expanded = open;
    update();
  }
  function openSheet(): void {
    if (closeSheet) return;
    panel!.scrollTop = 0;
    closeSheet = presentSheet(panel!, 'Filters', signal, () => {
      closeSheet = undefined;
      // Choices that weren't applied don't stay behind.
      form!.reset();
      syncFields();
      update();
    }, { initial: document.documentElement.dataset.style === 'server' ? 'full' : 'medium' });
    update();
  }
  const toggle = (): void => {
    if (modal()) openSheet();
    else expand(!isOpen());
  };

  update();
  if (location.hash === '#catalog-filters' && !isOpen()) toggle();
  opener.addEventListener('click', event => {
    event.preventDefault();
    toggle();
  }, options);
  sheets.addEventListener('change', () => {
    if (closeSheet) closeSheet();
    else update();
  }, options);
  sidebar.addEventListener('change', update, options);

  // Between a phone and a wide screen the panel pushes the results down, so it goes away by itself.
  document.addEventListener('click', event => {
    if (closeSheet || sidebar.matches || !isOpen() || !(event.target instanceof Node)) return;
    if (!panel.contains(event.target) && !opener.contains(event.target)) expand(false);
  }, options);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || closeSheet || !isOpen()) return;
    if (!panel.contains(document.activeElement) && document.activeElement !== opener) return;
    event.preventDefault();
    expand(false);
    opener.focus();
  }, options);

  // Every change applies at once, except in the sheet: there you choose first and then apply.
  form.addEventListener('change', event => {
    if (closeSheet || !(event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement)) return;
    if (form.checkValidity()) form.requestSubmit();
  }, options);
  form.addEventListener('submit', () => closeSheet?.(), options);
});

// On a phone the sheet also holds how the results look, which saves a row above them.
onPage(signal => {
  const sort = document.querySelector<HTMLDetailsElement>('#catalog-sort');
  const form = sort?.querySelector('form');
  if (!sort || !form) return;
  sort.querySelector('summary')!.addEventListener('click', event => {
    if (!modal()) return;
    event.preventDefault();
    const look = document.querySelector<HTMLElement>('.catalog-view-controls');
    const places = [form, look].filter(part => part !== null).map(part => ({ part, place: document.createComment('in a sheet') }));
    for (const { part, place } of places) part.before(place);
    const panel = document.createElement('div');
    panel.className = 'sort-sheet';
    panel.append(...places.map(({ part }) => part));
    document.body.append(panel);
    const close = presentSheet(panel, look && document.documentElement.dataset.style !== 'server' ? 'Sort and view' : 'Sort results', signal, () => {
      for (const { part, place } of places) place.replaceWith(part);
      panel.remove();
      form.reset();
    }, { initial: 'full' });
    form.addEventListener('submit', close, { once: true, signal });
  }, { signal });
});

// The list can be replaced by live search without a page change.
onPage(signal => {
  document.querySelector<HTMLElement>('main')?.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-more-filters]');
    if (!button) return;
    const expand = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(expand));
    button.textContent = expand ? 'Show fewer' : 'Show more';
    if (expand && event.detail === 0) {
      button.parentElement?.querySelector<HTMLElement>('a:nth-of-type(n+10):not([aria-current])')?.focus();
    }
  }, { signal });
});
