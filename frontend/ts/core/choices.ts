/** The visitor's settings, as the page shows them now. */
import { applyAppearance, FALLBACKS } from '../appearance/apply.js';
import { ROOT_CHOICES } from '../appearance/root-choices.js';
import { savePreference } from './preferences.js';

/** Settings → Design shows a choice first and saves it with Apply. `null` is back to the default. */
export const drafts = new Map<string, string | null>();
let draftsChanged = (): void => {};
export function onDraftsChanged(listener: () => void): void { draftsChanged = listener; }

export const onDesignPage = (): boolean => Boolean(document.querySelector('.appearance-page'));

function saved(key: string): string | null {
  try { return window.shelfChoice(key); } catch { return null; }
}

/** The choice whether it is saved or not. `null` means the default. */
export function choiceValue(key: string): string | null {
  return drafts.has(key) ? drafts.get(key) ?? null : saved(key);
}

export function choice<T extends string>(key: string, options: readonly T[], fallback: T): T {
  return options.find(option => option === choiceValue(key)) ?? fallback;
}

export const isChoice = (key: string): boolean => ROOT_CHOICES.has(key) || key in FALLBACKS;
export const fallbackOf = (key: string): string => ROOT_CHOICES.get(key)?.[1] ?? FALLBACKS[key] ?? '';

export function saveChoice(key: string, value: string, fallback = fallbackOf(key)): void {
  try { savePreference(key, value === fallback ? null : value); } catch { /* It still applies to this page. */ }
}

/** Saves what a control in Settings says, or keeps it as a draft on the Design page. */
export function keepChoice(key: string, value: string): void {
  if (!onDesignPage()) {
    saveChoice(key, value);
    return;
  }
  const next = value === fallbackOf(key) ? null : value;
  if (saved(key) === next) drafts.delete(key);
  else drafts.set(key, next);
  draftsChanged();
}

const listeners: ((keys: ReadonlySet<string>) => void)[] = [];
/** For features that have to redraw something themselves when settings change. Those of one page pass its signal. */
export function onChoicesChanged(listener: (keys: ReadonlySet<string>) => void, signal?: AbortSignal): void {
  listeners.push(listener);
  signal?.addEventListener('abort', () => listeners.splice(listeners.indexOf(listener), 1), { once: true });
}

/** Shows changed settings on the page. */
export function applyChoices(keys: Iterable<string>): void {
  applyAppearance(choiceValue);
  window.shelfDraw();
  const changed = new Set(keys);
  for (const listener of listeners) listener(changed);
}

/** Goes back to the saved settings. */
export function discardDrafts(): void {
  const keys = [...drafts.keys()];
  drafts.clear();
  draftsChanged();
  applyChoices(keys);
}
