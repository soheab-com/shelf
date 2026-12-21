/** The catalog's filters: a sidebar when there is room, a panel on tablets and a sheet on phones. */
import { presentSheet } from '../components/snap-sheet.js';
import { onPage } from '../core/page.js';

const phone = matchMedia('(max-width: 899px)');
const sidebar = matchMedia('(min-width: 1100px)');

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

  const isOpen = (): boolean => Boolean(closeSheet) || (!phone.matches && (expanded ?? sidebar.matches));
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
    });
    update();
  }
  const toggle = (): void => {
    if (phone.matches) openSheet();
    else expand(!isOpen());
  };

  update();
  if (location.hash === '#catalog-filters' && !isOpen()) toggle();
  opener.addEventListener('click', event => {
    event.preventDefault();
    toggle();
  }, options);
  phone.addEventListener('change', () => {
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

onPage(signal => {
  const sort = document.querySelector<HTMLDetailsElement>('#catalog-sort');
  const form = sort?.querySelector('form');
  if (!sort || !form) return;
  sort.querySelector('summary')!.addEventListener('click', event => {
    if (!phone.matches) return;
    event.preventDefault();
    sort.open = true;
    const close = presentSheet(form, 'Sort results', signal, () => {
      sort.open = false;
      form.reset();
    });
    form.addEventListener('submit', close, { once: true, signal });
  }, { signal });
});
