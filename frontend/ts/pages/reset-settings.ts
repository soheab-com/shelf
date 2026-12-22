/** The button under every settings page that puts all settings back to their defaults. */
import { FALLBACKS } from '../appearance/apply.js';
import { ROOT_CHOICES } from '../appearance/root-choices.js';
import { ask } from '../components/ask.js';
import { applyChoices, choiceValue, discardDrafts } from '../core/choices.js';
import { onPage } from '../core/page.js';
import { clearPreferences, syncsPreferences } from '../core/preferences.js';
import { recordTheme, setSignal } from '../core/signals.js';
import { smoothly } from '../core/transitions.js';
import { forgetPresets } from './presets.js';

/** Settings with a name for every bar, which aren't in the lists of fixed settings. */
const BARS = /^catalog-navbar-(order|placement)-/;

async function reset(status: HTMLElement): Promise<void> {
  status.textContent = '';
  const answer = await ask('Reset all settings?', syncsPreferences()
    ? 'Every setting goes back to its default, on all devices that sync with your account. You can’t undo this.'
    : 'Every setting goes back to its default in this browser. You can’t undo this.', [
    { value: 'reset', label: 'Reset all settings', primary: true },
    { value: 'keep', label: 'Keep my settings' },
  ]);
  if (answer !== 'reset') return;
  const themed = choiceValue('catalog-style') !== null;
  let keys: string[];
  try {
    keys = clearPreferences([...ROOT_CHOICES.keys(), ...Object.keys(FALLBACKS)], BARS);
    forgetPresets();
  } catch {
    status.textContent = 'Settings could not be saved in this browser.';
    return;
  }
  // Whether visits are counted is a choice about privacy, so that one stays.
  setSignal('reviews', true);
  if (themed) recordTheme('default');
  await smoothly(() => {
    discardDrafts();
    applyChoices(keys);
  });
  status.textContent = 'All settings are back to their defaults.';
}

onPage(signal => {
  const status = document.querySelector<HTMLElement>('[data-reset-status]');
  document.querySelector('[data-reset-settings]')?.addEventListener('click', () => void reset(status!), { signal });
});
