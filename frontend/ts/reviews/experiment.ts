/** The Discord server design as an experiment: an invitation to try it, questions while it's in use, and the way back. */
import { linked } from '../appearance/linked-style.js';
import { stylesOf } from '../appearance/server-styles.js';
import { notify } from '../components/message.js';
import { openDialog } from '../components/snap-sheet.js';
import { base } from '../core/base.js';
import { applyChoices, discardDrafts, onDesignPage, saveChoice } from '../core/choices.js';
import { onPage } from '../core/page.js';
import { syncsPreferences } from '../core/preferences.js';
import { recordTheme, signalOff } from '../core/signals.js';
import { reducedMotion } from '../core/motion.js';
import { smoothly } from '../core/transitions.js';
import { answerOf, bodyOf, choose, messageOf } from './answers.js';
import { fresh, invites, join, nextQuestion, seePage, type ExperimentState } from './experiment-rules.js';
import { FIRST_LOOK, isBusy, read, remember } from './invitation.js';
import { mountPictures } from './pictures.js';

const KEY = 'catalog-style', STYLE = 'server', STATE = 'shelf-server-experiment';
/** The invitation to review Shelf keeps away for some days after this. */
const REVIEW_SHOWN = 'catalog-review-last-shown';

/** Long enough to have seen that this page is there. */
const INVITE_AFTER = 5000;

const root = document.documentElement;
const corner = document.querySelector<HTMLElement>('[data-experiment]');
const phone = matchMedia('(max-width: 899px)');
const today = (): string => new Date().toDateString();
/** What is saved, not what Settings is trying on. */
const savedStyle = (): string => window.shelfChoice(KEY) ?? 'default';

/** Without storage it only lasts until the page is loaded again. */
let unsaved: ExperimentState | undefined;
function load(): ExperimentState {
  try {
    const saved = JSON.parse(read(STATE) ?? 'null') as Partial<ExperimentState> | null;
    if (saved) return { ...fresh(), ...saved };
  } catch { /* It starts over. */ }
  return unsaved ?? fresh();
}
function update(change: (state: ExperimentState) => void): ExperimentState {
  const state = load();
  change(state);
  unsaved = state;
  remember(STATE, JSON.stringify(state));
  return state;
}

/** How they used it. Someone who turned off view counting doesn't send this. */
function withUse(body: URLSearchParams): URLSearchParams {
  if (signalOff('views')) return body;
  const { source, days, pages, used } = load();
  const about = { source, days: String(days), pages: String(pages), used: used.join(','), theme: root.dataset.discordTheme ?? '', style: savedStyle() };
  for (const [name, value] of Object.entries(about)) body.set(name, value);
  return body;
}
function tell(event: string): void {
  if (!signalOff('views')) navigator.sendBeacon(`${base}/experiment/events`, withUse(new URLSearchParams({ event })));
}
function used(feature: string): void {
  if (load().on) update(state => { if (!state.used.includes(feature)) state.used.push(feature); });
}

/** The card that is there now. It stays when the page changes, until it is answered or closed. */
let card: HTMLElement | undefined;

function show(name: string): void {
  const wanted = corner!.querySelector<HTMLElement>(`[data-card="${name}"]`);
  if (!wanted || card) return;
  card = wanted;
  card.hidden = false;
  corner!.querySelector('[data-experiment-announcement]')!.textContent = card.querySelector('h2')!.textContent;
  remember(REVIEW_SHOWN, String(Date.now()));
}

function close(): void {
  if (!card) return;
  const closed = card;
  card = undefined;
  closed.hidden = true;
  const form = closed.querySelector('form');
  if (!form) return;
  if (answerOf(closed) || messageOf(form)) {
    navigator.sendBeacon(`${base}/experiment/feedback`, withUse(bodyOf(closed)));
    notify('Thanks, that helps.');
  }
  form.reset();
  const chosen = closed.querySelector<HTMLElement>('[aria-pressed="true"]');
  if (chosen) choose(closed, chosen);
}

/** Tries again for as long as something else is going on. */
function whenFree(run: () => void, wait: number, signal?: AbortSignal): void {
  const timer = setTimeout(() => {
    if (isBusy() || card || document.querySelector('[data-review-prompt] .site-review-invite:not([hidden]), :popover-open')) whenFree(run, 4000, signal);
    else run();
  }, wait);
  signal?.addEventListener('abort', () => clearTimeout(timer), { once: true });
}

function askAbout(moment: string): void {
  show(moment);
  update(state => {
    if (!state.asked.includes(moment)) state.asked.push(moment);
    state.lastAsked = Date.now();
  });
}

/** Compares the saved design with what it was, because it can be changed in many places. */
function follow(source: string): void {
  const now = savedStyle(), state = load();
  if (now !== STYLE && state.before !== now) update(each => { each.before = now; });
  if ((now === STYLE) === state.on) return;
  close();
  if (now === STYLE) {
    update(each => {
      join(each, source);
      seePage(each, today());
    });
    tell('joined');
    if (source !== 'account') whenFree(() => { if (load().on) show('welcome'); }, 1200);
  } else {
    update(each => { each.on = false; });
    tell('left');
    if (!state.stopped && !state.asked.includes('leaving')) whenFree(() => { if (!load().on) askAbout('leaving'); }, 1200);
  }
}

async function use(style: string, source: string): Promise<void> {
  if (onDesignPage()) discardDrafts();
  await stylesOf(style);
  saveChoice(KEY, style);
  recordTheme(style);
  follow(source);
  await smoothly(() => applyChoices([KEY]));
}

/** A dialog to write in, with pictures. When sending fails, it stays open with what was typed. */
function mountReport(dialog: HTMLDialogElement): void {
  const form = dialog.querySelector('form')!, button = form.querySelector<HTMLButtonElement>('[type=submit]')!;
  const error = dialog.querySelector<HTMLElement>('[data-experiment-error]')!;
  const pictures = mountPictures(form);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const files = pictures.files();
    if (!messageOf(form) && !files.length) {
      error.textContent = 'Write something or add a picture first.';
      return;
    }
    button.disabled = true;
    error.textContent = '';
    try {
      const body = new FormData();
      for (const [name, value] of withUse(bodyOf(dialog))) body.set(name, value);
      for (const [index, file] of files.entries()) body.append('pictures', file, `${index + 1}.jpg`);
      const response = await fetch(`${base}/experiment/feedback`, { method: 'POST', body });
      if (!response.ok) throw new Error('Shelf request failed.');
      dialog.close();
      form.reset();
      pictures.clear();
      notify('Thanks, your feedback was sent.');
    } catch { error.textContent = 'That didn’t work. Try again in a minute.'; }
    button.disabled = false;
  });
}

const invitation = document.querySelector<HTMLDialogElement>('[data-experiment-invitation]');

/** The pop-up with a film of the design. */
function invite(): void {
  if (!invitation) return;
  const film = invitation.querySelector('video')!, pause = invitation.querySelector<HTMLElement>('[data-film-pause]')!;
  const { src, phoneSrc, phonePoster } = film.dataset;
  if (phone.matches) {
    film.poster = phonePoster!;
    film.width = 390;
    film.height = 420;
  }
  // The picture says enough where moving or loading is unwanted.
  const still = reducedMotion() || root.dataset.saveData !== undefined;
  pause.hidden = still;
  if (!still) {
    film.src = phone.matches ? phoneSrc! : src!;
    film.play().catch(() => { pause.hidden = true; });
  }
  // In the middle on a phone too: a sheet opens halfway, with the answers out of view.
  invitation.showModal();
  remember(REVIEW_SHOWN, String(Date.now()));
}
function mountInvitation(dialog: HTMLDialogElement): void {
  const film = dialog.querySelector('video')!, pause = dialog.querySelector<HTMLElement>('[data-film-pause]')!;
  dialog.addEventListener('close', () => film.pause());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  pause.addEventListener('click', () => {
    const stop = !film.paused;
    if (stop) film.pause(); else void film.play();
    pause.setAttribute('aria-pressed', String(stop));
    pause.setAttribute('aria-label', stop ? 'Play the film' : 'Pause the film');
  });
  dialog.querySelector('[data-experiment-accept]')!.addEventListener('click', () => {
    dialog.close();
    void use(STYLE, 'invitation');
  });
  dialog.querySelector('[data-experiment-decline]')!.addEventListener('click', () => {
    update(state => { state.settled = true; });
    tell('declined');
    dialog.close();
    notify('You can still find it in Settings.');
  });
}

if (corner && window.top === window.self) {
  corner.addEventListener('click', event => {
    if (!(event.target instanceof Element) || !card) return;
    const answer = event.target.closest<HTMLElement>('[data-answer]');
    if (answer) choose(card, answer);
    else if (event.target.closest('[data-experiment-stop]')) {
      update(state => { state.stopped = true; });
      close();
    } else if (event.target.closest('[data-experiment-close]')) {
      // Closing it takes back what wasn't sent.
      card.querySelector('form')?.reset();
      const chosen = card.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (chosen) choose(card, chosen);
      close();
    }
  });
  corner.addEventListener('submit', event => {
    event.preventDefault();
    close();
  });
  // An answer counts, also when they go somewhere else before sending it.
  addEventListener('pagehide', () => { if (card?.querySelector('form')) close(); });

  if (invitation) mountInvitation(invitation);
  const dialogs = [...document.querySelectorAll<HTMLDialogElement>('dialog[data-experiment-dialog]')];
  for (const dialog of dialogs) mountReport(dialog);
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const { target } = event;
    if (target.closest('#server-links button')) document.getElementById('server-links')!.hidePopover();
    const report = target.closest<HTMLElement>('[data-experiment-report]')?.dataset.experimentReport;
    if (report) {
      close();
      openDialog(dialogs.find(dialog => dialog.dataset.moment === report)!);
    } else if (target.closest('[data-experiment-leave]')) void use(load().before, '');
    else if (target.closest('[data-members-toggle], [data-dialog-open=people-roster]')) used('members');
    else if (target.closest('[data-card-menu]')) used('menu');
  }, true);

  document.getElementById('server-person')?.addEventListener('toggle', event => {
    if ((event as ToggleEvent).newState !== 'open' || !load().on) return;
    used('profiles');
    update(state => { state.profiles++; });
  });
  document.addEventListener('submit', event => { if (event.target instanceof Element && event.target.matches('.server-composer')) used('search'); });
  document.addEventListener('input', event => { if (event.target instanceof HTMLInputElement && event.target.name === 'catalog-discord-theme') used('themes'); });
  // After the choice itself is saved.
  document.addEventListener('shelf:style-chosen', () => setTimeout(() => follow('settings')));

  onPage(signal => {
    if (linked?.style === STYLE && !load().on) {
      const { before } = linked;
      update(state => { state.before = before; });
      follow('link');
    } else follow(syncsPreferences() ? 'account' : 'settings');
    if (document.body.dataset.place === 'admin') return;
    if (load().on) {
      let another = false;
      update(state => { another = seePage(state, today()); });
      if (phone.matches) used('phone');
      if (another) tell('returned');
      whenFree(() => {
        const moment = nextQuestion(load(), Date.now(), phone.matches);
        if (moment) askAbout(moment);
      }, FIRST_LOOK, signal);
      return;
    }
    update(state => { state.seen++; });
    // Settings shows the design itself.
    if (!invitation || onDesignPage() || !invites(load(), today())) return;
    whenFree(() => {
      if (!invites(load(), today())) return;
      invite();
      update(state => {
        state.invited++;
        state.invitedOn = today();
      });
      tell('shown');
    }, INVITE_AFTER, signal);
  });
}
