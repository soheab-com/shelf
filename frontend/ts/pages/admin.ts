/** The owner's pages. Their forms are sent in place: you stay where you are and see what happened. */
import { ask } from '../components/ask.js';
import { moveThumbs } from '../components/controls.js';
import { repositorySearch } from '../components/repository-search.js';
import { toast } from '../components/toast.js';
import { plainClick } from '../core/base.js';
import { fieldsOf } from '../core/forms.js';
import { createSpring, offsetOf, reducedMotion } from '../core/motion.js';
import { onPage } from '../core/page.js';
import { startProgress } from '../core/progress.js';
import { forgetPages } from '../navigation/pages.js';
import { readPage, replaceAddress, replacePage, sameBuild, visit, watchScan } from '../navigation/visit.js';

const PAGE = '.admin[data-detail-content]';

/** Takes the outcome out of the page, and out of the address, so a reload doesn't repeat it. */
function outcomeOf(page: Document): { message: string; failed: boolean } | undefined {
  const notice = page.querySelector('[data-admin-notice]');
  notice?.remove();
  return notice ? { message: notice.textContent ?? '', failed: notice.getAttribute('role') === 'alert' } : undefined;
}

function withoutOutcome(address: string): URL {
  const url = new URL(address);
  url.searchParams.delete('done');
  url.searchParams.delete('failed');
  return url;
}

/** What went wrong, in the server's words when it has any for people. */
async function reasonOf(response: Response): Promise<string> {
  const reason = await response.json().then((body: { detail?: unknown }) => body.detail, () => undefined);
  return typeof reason === 'string' && !/^(Validation failed|Internal)/.test(reason)
    ? reason : 'Shelf didn’t accept that, so nothing was changed.';
}

/** Shows the page again with the change in it. What is left of a list glides to its new place. */
function showChange(next: Document): void {
  const placeOf = (): Map<string, [HTMLElement, number]> => new Map(
    [...document.querySelectorAll<HTMLElement>('[data-item]')].map(item => [item.dataset.item!, [item, item.getBoundingClientRect().top]]));
  const before = placeOf();
  const focus = document.activeElement?.id;
  replacePage(next);
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  if (!before.size || reducedMotion('highlights')) return;
  for (const [key, [item, top]] of placeOf()) {
    const from = before.get(key);
    if (!from || from[1] === top) continue;
    const { y } = offsetOf(item);
    y.set(from[1] - top);
    y.to(0);
  }
}

/** Puts a control that saves by itself back to what the server has. */
function undo(form: HTMLFormElement): void {
  if (!form.hasAttribute('data-save-on-change')) return;
  form.reset();
  moveThumbs();
}

async function send(form: HTMLFormElement, submitter: HTMLElement | null): Promise<void> {
  if (form.hasAttribute('aria-busy')) return;
  const body = fieldsOf(form, submitter);
  form.setAttribute('aria-busy', 'true');
  const finishProgress = startProgress();
  try {
    const response = await fetch(form.getAttribute('action')!, { method: 'POST', body });
    if (!response.ok) {
      toast(await reasonOf(response), true);
      undo(form);
      return;
    }
    const next = readPage(await response.text());
    const outcome = outcomeOf(next);
    forgetPages();
    if (outcome) toast(outcome.message, outcome.failed);
    // What was typed stays, for another try.
    if (outcome?.failed) {
      undo(form);
      return;
    }
    if (!form.isConnected) return;
    const url = withoutOutcome(response.url);
    if (url.pathname !== location.pathname) {
      form.removeAttribute('data-unsaved');
      void visit(url);
    } else if (!sameBuild(next)) location.assign(url);
    else if (form.querySelector('input.switch') && form.hasAttribute('data-save-on-change')) {
      // The switch shows the change already. Other forms on the page keep what was typed in them.
      const input = form.querySelector<HTMLInputElement>('input.switch')!;
      input.defaultChecked = body.has(input.name);
    } else {
      form.removeAttribute('data-unsaved');
      replaceAddress(url);
      showChange(next);
      watchScan();
    }
  } catch {
    toast('Shelf can’t be reached. Check your connection and try again.', true);
    undo(form);
  } finally {
    finishProgress();
    form.removeAttribute('aria-busy');
  }
}

document.addEventListener('submit', async event => {
  const form = event.target;
  if (event.defaultPrevented || !(form instanceof HTMLFormElement) || form.method !== 'post' || !form.closest(PAGE)) return;
  event.preventDefault();
  const { submitter } = event;
  const { ask: question, askNote = '', askAnswer = 'Continue' } = form.dataset;
  if (question && await ask(question, askNote, [
    { value: 'yes', label: askAnswer, primary: true }, { value: '', label: 'Cancel' },
  ]) !== 'yes') return;
  void send(form, submitter);
});

document.addEventListener('change', event => {
  const form = event.target instanceof Element ? event.target.closest<HTMLFormElement>('form:is([data-save-on-change], [data-filter-on-change])') : null;
  // Leaving the search box with other words in it is no reason to load the page; Enter is.
  if (form && !(event.target as Element).matches('[type=search]')) form.requestSubmit();
});

// Changes that aren't saved yet don't get lost with a tap on a link.
document.addEventListener('click', event => {
  const form = document.querySelector<HTMLFormElement>('form[data-unsaved]');
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!form || !link || link.target || !plainClick(event)) return;
  event.preventDefault();
  event.stopPropagation();
  void ask('Leave without saving?', 'Your changes on this page haven’t been saved.', [
    { value: 'stay', label: 'Stay here', primary: true }, { value: 'leave', label: 'Leave' },
  ]).then(answer => {
    if (answer !== 'leave') return;
    form.removeAttribute('data-unsaved');
    link.click();
  });
}, { capture: true });
addEventListener('beforeunload', event => { if (document.querySelector('form[data-unsaved]')) event.preventDefault(); });

/** Offers to save once something differs from what the server sent. */
function keepChanges(form: HTMLFormElement, signal: AbortSignal): void {
  const bar = form.querySelector<HTMLElement>('[data-save-bar]')!;
  const saved = fieldsOf(form).toString();
  const shown = createSpring(0, value => {
    bar.style.translate = `0 ${(1 - value) * 1.5}rem`;
    bar.style.opacity = String(Math.min(1, Math.max(0, value)));
  }, { response: .34, dampingRatio: .9, precision: .001, onRest: value => bar.toggleAttribute('data-no-script', !value) });
  const compare = (): void => {
    const changed = fieldsOf(form).toString() !== saved;
    if (changed === form.hasAttribute('data-unsaved')) return;
    form.toggleAttribute('data-unsaved', changed);
    if (changed) bar.removeAttribute('data-no-script');
    shown.to(Number(changed));
  };
  for (const type of ['input', 'change']) form.addEventListener(type, compare, { signal });
  // The fields only have their old values after the event.
  form.addEventListener('reset', () => setTimeout(() => {
    compare();
    showSliders(form);
    moveThumbs();
  }), { signal });
  signal.addEventListener('abort', () => shown.stop(), { once: true });
}

/** A slider's value next to its name. Weights show their share of the total. */
function showSliders(form: HTMLElement): void {
  const inputs = [...form.querySelectorAll<HTMLInputElement>('input[type=range]')];
  const total = inputs.reduce((sum, input) => sum + (input.closest('[data-weights]') ? input.valueAsNumber : 0), 0) || 1;
  for (const input of inputs) {
    input.style.setProperty('--v', `${100 * input.valueAsNumber / Number(input.max)}%`);
    const output = input.closest('label')?.querySelector('output');
    if (output) output.textContent = input.closest('[data-weights]')
      ? `${Math.round(100 * input.valueAsNumber / total)}%` : input.value + (input.dataset.unit ?? '');
  }
}

/** Reads one bar of a chart out: the one under the pointer, or the one the arrow keys are on. */
function readChart(chart: HTMLElement, signal: AbortSignal): void {
  const area = chart.querySelector<HTMLElement>('[data-chart-bars]')!;
  const reading = chart.querySelector<HTMLElement>('[data-chart-reading]')!;
  const bars = [...area.children] as HTMLElement[];
  const resting = [...reading.childNodes];
  let active = -1;
  const read = (index: number): void => {
    if (index === active) return;
    bars[active]?.removeAttribute('data-active');
    active = index;
    const bar = bars[index];
    if (!bar) {
      reading.replaceChildren(...resting);
      return;
    }
    bar.setAttribute('data-active', '');
    const value = document.createElement('strong'), when = document.createElement('span');
    value.textContent = bar.dataset.value!;
    when.textContent = bar.dataset.when!;
    reading.replaceChildren(value, ' ', when);
  };
  const readAt = (event: PointerEvent): void => {
    const { left, width } = area.getBoundingClientRect();
    read(Math.min(bars.length - 1, Math.max(0, Math.floor((event.clientX - left) / width * bars.length))));
  };
  area.addEventListener('pointerdown', readAt, { signal });
  area.addEventListener('pointermove', readAt, { signal });
  // After a tap the bar stays chosen, so it can be read without the finger on it.
  area.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') read(-1); }, { signal });
  area.addEventListener('blur', () => read(-1), { signal });
  area.addEventListener('keydown', event => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    read(active < 0 ? bars.length - 1 : Math.min(bars.length - 1, Math.max(0, active + step)));
  }, { signal });
}

/** Writes countries out, in the reader's own language. The server only knows their codes. */
function nameCountries(): void {
  const names = new Intl.DisplayNames(undefined, { type: 'region' });
  for (const element of document.querySelectorAll<HTMLElement>('[data-country]')) {
    const code = element.dataset.country!;
    // Cloudflare has codes of its own, like T1 for Tor.
    if (/^[A-Z]{2}$/.test(code)) element.textContent = element.textContent!.replace(code, names.of(code) ?? code);
  }
}

onPage(signal => {
  if (!document.querySelector(PAGE)) return;
  nameCountries();
  const outcome = outcomeOf(document);
  if (outcome) {
    replaceAddress(withoutOutcome(location.href));
    toast(outcome.message, outcome.failed);
  }
  const search = document.querySelector<HTMLInputElement>('[data-manage-repository]');
  if (search) repositorySearch(search, signal, match => void visit(new URL(`${match.href}/manage`, location.href)));
  for (const form of document.querySelectorAll<HTMLFormElement>('form[data-keep-changes]')) {
    keepChanges(form, signal);
    form.addEventListener('input', event => {
      if ((event.target as HTMLInputElement).type === 'range') showSliders(form);
    }, { signal });
  }
  for (const chart of document.querySelectorAll<HTMLElement>('[data-chart]')) readChart(chart, signal);
});
