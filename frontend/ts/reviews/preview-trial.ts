/** For someone in the preview: What's new on arrival, a question now and then, and the way back. */
import { notify } from '../components/message.js';
import { openDialog } from '../components/snap-sheet.js';
import { openTour } from '../components/tour.js';
import { base } from '../core/base.js';
import { onPage } from '../core/page.js';
import { signalOff } from '../core/signals.js';
import { switchVersion } from '../navigation/switching.js';
import { FIRST_LOOK, isBusy, read, remember } from './invitation.js';
import { asksWhy, fresh, nextQuestion, seePage, visit, type TrialState } from './trial-rules.js';

const STATE = 'shelf-preview-trial';
/** Set by the current version when someone joins. */
const WELCOME = 'shelf-preview-welcome';
/** The current version doesn't offer the preview again when this is set. */
const OFF = 'shelf-preview-off';
/** Chosen by chance on the first visit (deploy/shelf.caddy). */
const assigned = /(?:^|; )shelf-group=new(?:;|$)/.test(document.cookie);
const TOLD = 'shelf-group-told';
const FAILED = 'That didn’t work. Try again in a minute.';

const trial = document.querySelector<HTMLElement>('[data-preview-trial]');
/** Without storage it only lasts until the page is loaded again. */
let unsaved: TrialState | undefined;

function load(): TrialState {
  try {
    const saved = JSON.parse(read(STATE) ?? 'null') as Partial<TrialState> | null;
    if (saved) return { ...fresh(Date.now()), ...saved };
  } catch { /* It starts over. */ }
  return unsaved ?? fresh(Date.now());
}

function update(change: (state: TrialState) => void): TrialState {
  const state = load();
  change(state);
  unsaved = state;
  remember(STATE, JSON.stringify(state));
  return state;
}

const messageOf = (form: HTMLFormElement): string => new FormData(form).get('message')?.toString().trim() ?? '';
const answerOf = (part: Element): string =>
  part.querySelector<HTMLElement>('[data-answer][aria-pressed="true"]')?.dataset.answer ?? '';
const bodyOf = (part: HTMLElement): URLSearchParams => new URLSearchParams({
  moment: part.dataset.moment!, answer: answerOf(part), message: messageOf(part.querySelector('form')!),
});

/** Marks the answer, and makes room to say more. Another tap on it takes it back. */
function choose(part: Element, chosen: HTMLElement): void {
  const pressed = chosen.getAttribute('aria-pressed') !== 'true';
  for (const button of part.querySelectorAll('[data-answer]')) button.setAttribute('aria-pressed', String(pressed && button === chosen));
  for (const extra of part.querySelectorAll<HTMLElement>('[data-trial-more], [data-trial-send], [data-trial-skip]')) extra.hidden = !pressed;
}

/** The question that is on the page now. It stays when the page changes, until it is answered or closed. */
let asking: HTMLElement | undefined;

function finish(): void {
  if (!asking) return;
  const question = asking;
  asking = undefined;
  if (answerOf(question)) {
    navigator.sendBeacon(`${base}/preview/feedback`, bodyOf(question));
    notify('Thanks, that helps.');
  }
  question.hidden = true;
}

function ask(key: string): void {
  const question = trial!.querySelector<HTMLElement>(`[data-moment="${key}"]`);
  if (!question || asking) return;
  asking = question;
  question.hidden = false;
  trial!.querySelector('[data-trial-announcement]')!.textContent = question.querySelector('h2')!.textContent;
  update(state => {
    state.asked.push(key);
    state.lastAsked = Date.now();
  });
}

function mountQuestions(): void {
  trial!.addEventListener('click', event => {
    if (!(event.target instanceof Element) || !asking) return;
    const answer = event.target.closest<HTMLElement>('[data-answer]');
    if (answer) choose(asking, answer);
    else if (event.target.closest('[data-trial-stop]')) {
      update(state => { state.stopped = true; });
      finish();
    } else if (event.target.closest('[data-trial-skip]')) {
      asking.querySelector('form')!.reset();
      finish();
    } else if (event.target.closest('[data-trial-close]')) finish();
  });
  trial!.addEventListener('submit', event => {
    event.preventDefault();
    finish();
  });
  // An answer counts, also when they go somewhere else before sending it.
  addEventListener('pagehide', finish);
}

const post = async (path: string, body?: URLSearchParams): Promise<void> => {
  const response = await fetch(`${base}/preview/${path}`, { method: 'POST', body });
  if (!response.ok) throw new Error('Shelf request failed.');
};

const dialogOf = (moment: string): HTMLDialogElement | null => document.querySelector(`dialog[data-moment="${moment}"]`);

/** Someone who turned off view counting doesn't have their pages passed on either. */
const countsPages = (): boolean => !signalOff('views');

function goBack(reason?: URLSearchParams, left = (): void => {}): Promise<void> {
  const body = new URLSearchParams(reason);
  if (countsPages()) body.set('visited', JSON.stringify(load().visited));
  return switchVersion('current', new URL(`${base}/`, location.href).href, async () => {
    await post('leave', body);
    // The popup doesn't have to offer the preview again: Settings does.
    remember(OFF, '1');
    left();
  });
}

/** Runs what a dialog is for. When it fails, it stays open with what was typed. */
function mountDialog(moment: string, submit: (dialog: HTMLDialogElement) => Promise<void>): void {
  const dialog = dialogOf(moment)!;
  const error = dialog.querySelector<HTMLElement>('[data-trial-error]')!;
  const button = dialog.querySelector<HTMLButtonElement>('[type="submit"]')!;
  dialog.addEventListener('click', event => {
    const answer = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-answer]') : null;
    if (answer) choose(dialog, answer);
  });
  dialog.addEventListener('submit', async event => {
    event.preventDefault();
    button.disabled = true;
    error.textContent = '';
    try { await submit(dialog); } catch { error.textContent = FAILED; }
    button.disabled = false;
  });
}

// Why they leave is asked once a day. Otherwise switching is one tap.
document.addEventListener('click', async event => {
  if (!(event.target instanceof Element) || !event.target.closest('[data-preview-leave]')) return;
  const dialog = dialogOf('leaving');
  if (dialog && asksWhy(load(), Date.now())) {
    openDialog(dialog);
    return;
  }
  try { await goBack(); } catch { notify(FAILED); }
});

onPage(() => {
  if (!read(WELCOME) || !document.querySelector('[data-preview-leave]')) return;
  try { localStorage.removeItem(WELCOME); } catch { /* It was read, so it can be removed. */ }
  const { toured } = load();
  update(state => {
    const { asked, stopped, lastAsked, askedWhy } = state;
    Object.assign(state, fresh(Date.now()), { asked, stopped, lastAsked, askedWhy, toured: true });
  });
  if (!toured) void Promise.resolve(window.shelfArrival).then(openTour);
});

/** Someone who didn't ask for the new Shelf hears that it is new, and how to get the other one. Once. */
const welcome = trial?.querySelector<HTMLElement>('[data-trial-welcome]');
function greet(): void {
  if (!welcome || !assigned || read(TOLD)) return;
  if (isBusy()) { setTimeout(greet, 3000); return; }
  welcome.hidden = false;
  trial!.querySelector('[data-trial-announcement]')!.textContent = welcome.querySelector('h2')!.textContent;
  welcome.addEventListener('click', event => {
    if (!(event.target instanceof Element) || !event.target.closest('button')) return;
    remember(TOLD, '1');
    welcome.hidden = true;
  });
}

if (trial) {
  setTimeout(greet, 2500);
  mountQuestions();
  document.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('[data-preview-feedback]')) openDialog(dialogOf('anytime')!);
  });
  mountDialog('anytime', async dialog => {
    const form = dialog.querySelector('form')!;
    if (!messageOf(form)) {
      form.reset();
      form.reportValidity();
      return;
    }
    await post('feedback', bodyOf(dialog));
    dialog.close();
    form.reset();
    notify('Thanks, your feedback was sent.');
  });
  mountDialog('leaving', async dialog => {
    await goBack(bodyOf(dialog), () => update(state => { state.askedWhy = Date.now(); }));
  });
  document.addEventListener('shelf:style-chosen', () => update(state => { state.styleChosen = Date.now(); }));

  onPage(signal => {
    const page = { path: location.pathname.slice(base.length).replace(/(.)\/$/, '$1'), search: location.search };
    update(state => {
      seePage(state, page);
      if (countsPages()) visit(state, page.path);
      else state.visited = [];
    });
    let timer = 0;
    function show(): void {
      const key = nextQuestion(load(), page, Date.now(), assigned);
      if (!key) return;
      if (isBusy() || welcome?.hidden === false) timer = window.setTimeout(show, 4000);
      else ask(key);
    }
    timer = window.setTimeout(show, FIRST_LOOK);
    signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  });
}
