/** Settings → Design: choices show on the page right away and are saved with Apply. */
import { ask } from '../components/ask.js';
import { applyChoices, discardDrafts, drafts, fallbackOf, isChoice, keepChoice, onDesignPage, onDraftsChanged } from '../core/choices.js';
import { revealContent } from '../core/motion.js';
import { onPage } from '../core/page.js';
import { savePreference } from '../core/preferences.js';
import { rememberedTab, rememberTab } from '../core/remembered-tab.js';
import { recordTheme } from '../core/signals.js';
import { shownUrl } from '../navigation/visit.js';

const checkedLabel = (name: string): string =>
  document.querySelector(`input[name="${name}"]:checked`)?.closest('label')?.textContent?.trim() ?? '';

function syncDrafts(): void {
  const selection = document.querySelector('[data-appearance-selection]');
  if (selection) {
    selection.textContent = [
      checkedLabel('catalog-style'), checkedLabel('catalog-corners'), checkedLabel('catalog-borders'),
      document.querySelector<HTMLSelectElement>('#catalog-shadow')?.selectedOptions[0]?.textContent?.trim(),
    ].filter(Boolean).join(' · ');
  }
  const bar = document.querySelector<HTMLElement>('[data-appearance-save-bar]');
  if (bar) bar.hidden = !drafts.size;
}

function warnUnsaved(event: BeforeUnloadEvent): void {
  event.preventDefault();
  event.returnValue = '';
}
onDraftsChanged(() => {
  // The controls are updated after the draft is kept.
  queueMicrotask(syncDrafts);
  if (drafts.size) addEventListener('beforeunload', warnUnsaved);
  else removeEventListener('beforeunload', warnUnsaved);
});

function apply(): void {
  const status = document.querySelector<HTMLElement>('[data-appearance-status]');
  const say = (message: string): void => {
    if (!status) return;
    status.textContent = message;
    status.hidden = false;
  };
  try {
    for (const [key, value] of drafts) savePreference(key, value);
  } catch {
    say('Settings could not be saved in this browser.');
    return;
  }
  const theme = drafts.get('catalog-style');
  discardDrafts();
  if (theme !== undefined) recordTheme(theme ?? 'default');
  say('Changes applied');
  setTimeout(() => { if (status) status.hidden = true; }, 3000);
}

function reset(page: HTMLElement): void {
  const keys = new Set([...page.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input[name], select[name]')]
    .map(control => control.name).filter(isChoice));
  for (const key of keys) keepChoice(key, fallbackOf(key));
  applyChoices(keys);
}

function mountTabs(page: HTMLElement, signal: AbortSignal): void {
  const list = page.querySelector<HTMLElement>('[role=tablist]');
  if (!list) return;
  const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const panelOf = (tab: HTMLElement): string => tab.getAttribute('aria-controls')!;
  const activate = (tab: HTMLButtonElement, animate: boolean): void => {
    for (const each of tabs) {
      const current = each === tab;
      each.setAttribute('aria-selected', String(current));
      each.tabIndex = current ? 0 : -1;
      const panel = document.getElementById(panelOf(each))!;
      panel.hidden = !current;
      if (current && animate) revealContent(panel);
    }
  };
  const choose = (tab: HTMLButtonElement, animate: boolean): void => {
    activate(tab, animate);
    rememberTab('appearance', panelOf(tab));
  };
  list.hidden = false;
  const wanted = rememberedTab('appearance') ?? location.hash.slice(1);
  activate(tabs.find(tab => panelOf(tab) === wanted) ?? tabs[0], false);
  list.addEventListener('click', event => {
    const tab = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[role=tab]') : null;
    if (tab) choose(tab, tab.tabIndex !== 0);
  }, { signal });
  list.addEventListener('keydown', event => {
    const index = tabs.indexOf(document.activeElement as HTMLButtonElement);
    const next = ({ ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 })[event.key];
    if (index < 0 || next === undefined) return;
    event.preventDefault();
    const tab = tabs[(next + tabs.length) % tabs.length];
    tab.focus();
    choose(tab, true);
  }, { signal });
}

onPage(signal => {
  const page = document.querySelector<HTMLElement>('.appearance-page');
  if (!page) return;
  const preview = page.querySelector<HTMLDetailsElement>('.appearance-preview');
  if (preview) preview.open = matchMedia('(min-width: 1000px)').matches;
  mountTabs(page, signal);
  page.querySelector('[data-appearance-apply]')?.addEventListener('click', apply, { signal });
  document.querySelector('[data-appearance-reset]')?.addEventListener('click', () => reset(page), { signal });
  syncDrafts();
});

const unsaved = (): boolean => drafts.size > 0 && onDesignPage();
/** Asks before unsaved choices are lost. Resolves whether the visitor wants to go on. */
async function mayLeave(): Promise<boolean> {
  const answer = await ask('Keep your changes?', 'You changed the design but haven’t applied it yet.', [
    { value: 'apply', label: 'Apply and continue', primary: true },
    { value: 'discard', label: 'Continue without applying' },
    { value: 'stay', label: 'Stay here' },
  ]);
  if (answer === 'apply') apply();
  else if (answer === 'discard') discardDrafts();
  else return false;
  // Saving can fail, and then there is still something to lose.
  return !drafts.size;
}

document.addEventListener('click', async event => {
  if (!unsaved() || !(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[href]');
  if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
  const { origin, pathname, search } = new URL(link.href);
  if (origin === location.origin && pathname === location.pathname && search === location.search) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (await mayLeave()) link.click();
}, { capture: true });
addEventListener('popstate', async event => {
  if (!unsaved()) return;
  event.stopImmediatePropagation();
  history.pushState(null, '', shownUrl());
  if (await mayLeave()) history.back();
}, { capture: true });
