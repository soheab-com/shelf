/** Settings → Quick setup: a switch for many settings (shelf/web/quick_setup.py), which remembers what they were before. */
import { applyChoices, choiceValue, fallbackOf, saveChoice } from '../core/choices.js';
import { onPage } from '../core/page.js';

/** The switches that are on, and the visitor's own choice for every setting they hold. */
interface Setup { on: string[]; before: Record<string, string> }
const STORAGE_KEY = 'shelf-quick-setup';

function load(): Setup {
  try {
    const { on, before } = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Setup>;
    return { on: on ?? [], before: before ?? {} };
  } catch { return { on: [], before: {} }; }
}

function store(setup: Setup): void {
  try {
    if (setup.on.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(setup));
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* Turning it off goes back to the defaults. */ }
}

const valueOf = (key: string): string => choiceValue(key) ?? fallbackOf(key);

onPage(signal => {
  const switches = [...document.querySelectorAll<HTMLInputElement>('[data-quick-setup]')];
  if (!switches.length) return;
  const nameOf = (input: HTMLInputElement): string => input.dataset.quickSetup!;
  const valuesOf = (input: HTMLInputElement): [string, string][] => Object.entries(JSON.parse(input.dataset.values!) as Record<string, string>);
  const sync = (): void => {
    const { on } = load();
    // All its settings can also be right without it: chosen one by one, or synced from another browser.
    for (const input of switches) input.checked = on.includes(nameOf(input)) || valuesOf(input).every(([key, value]) => valueOf(key) === value);
  };
  sync();
  for (const input of switches) {
    input.addEventListener('change', () => {
      const setup = load();
      const held = new Set(switches.filter(other => other !== input && other.checked).flatMap(valuesOf).map(([key]) => key));
      const values = valuesOf(input);
      for (const [key, value] of values) {
        const current = valueOf(key);
        if (input.checked) {
          if (!held.has(key) || current !== value) setup.before[key] = current;
          saveChoice(key, value);
        } else if (!held.has(key)) {
          // What was changed by hand in the meantime stays.
          if (current === value) saveChoice(key, setup.before[key] ?? fallbackOf(key));
          delete setup.before[key];
        }
      }
      setup.on = setup.on.filter(name => name !== nameOf(input));
      if (input.checked) setup.on.push(nameOf(input));
      store(setup);
      applyChoices(values.map(([key]) => key));
      sync();
    }, { signal });
  }
});
