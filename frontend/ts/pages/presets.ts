/** Settings → Presets: a switch for many settings (shelf/web/presets.py), which remembers what they were before. */
import { moveThumbs } from '../components/controls.js';
import { applyChoices, choiceValue, fallbackOf, onChoicesChanged, saveChoice } from '../core/choices.js';
import { onPage } from '../core/page.js';

/** The switches that are on, and the visitor's own choice for every setting they hold. */
interface Setup { on: string[]; before: Record<string, string> }
const STORAGE_KEY = 'shelf-presets';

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

export const forgetPresets = (): void => store({ on: [], before: {} });

const valueOf = (key: string): string => choiceValue(key) ?? fallbackOf(key);

interface Preset { input: HTMLInputElement; name: string; values: [string, string][] }

onPage(signal => {
  const presets = [...document.querySelectorAll<HTMLInputElement>('[data-preset]')].map((input): Preset =>
    ({ input, name: input.dataset.preset!, values: Object.entries(JSON.parse(input.dataset.values!) as Record<string, string>) }));
  if (!presets.length) return;
  const off = document.querySelector<HTMLButtonElement>('[data-presets-off]')!;

  /** The larger preset that is on and holds everything this one does. */
  const holderOf = ({ name, values }: Preset, on: Preset[]): Preset | undefined => on.find(other =>
    other.name !== name && other.values.length > values.length && values.every(([key]) => other.values.some(([held]) => held === key)));
  /** All settings of a preset can also be right without it: chosen one by one, or synced from another browser. */
  const active = (): Preset[] => {
    const { on } = load();
    const right = presets.filter(({ name, values }) => on.includes(name) || values.every(([key, value]) => valueOf(key) === value));
    return right.filter(preset => on.includes(preset.name) || !holderOf(preset, right));
  };
  const sync = (): void => {
    const on = active();
    for (const preset of presets) {
      const { input } = preset;
      const holder = holderOf(preset, on);
      input.checked = Boolean(holder) || on.includes(preset);
      input.disabled = Boolean(holder);
      const part = input.closest('.setting-row')!.querySelector<HTMLElement>('[data-preset-part]')!;
      part.hidden = !holder;
      part.textContent = holder ? `Included in ${holder.input.dataset.title}` : '';
    }
    off.hidden = !on.length;
    moveThumbs();
  };

  const turn = (preset: Preset, wanted: boolean): void => {
    const { name, values } = preset;
    const others = active().filter(other => other !== preset);
    const held = new Set(others.flatMap(other => other.values.map(([key]) => key)));
    const setup = load();
    for (const [key, value] of values) {
      const current = valueOf(key);
      if (wanted) {
        if (!held.has(key) || current !== value) setup.before[key] = current;
        saveChoice(key, value);
      } else if (!held.has(key)) {
        // What was changed by hand in the meantime stays.
        if (current === value) saveChoice(key, setup.before[key] ?? fallbackOf(key));
        delete setup.before[key];
      }
    }
    // Those that were only recognized by their settings are on from here, or the next change could lose them.
    for (const other of others) for (const [key] of other.values) setup.before[key] ??= fallbackOf(key);
    setup.on = [...others.map(other => other.name), ...wanted ? [name] : []];
    store(setup);
    applyChoices(values.map(([key]) => key));
  };

  /** What a preset holds can differ from when it was turned on, by another version of Shelf. */
  const catchUp = (): void => {
    const setup = load();
    const held = new Map(presets.filter(({ name }) => setup.on.includes(name)).flatMap(({ values }) => values));
    const added = [...held].filter(([key]) => !(key in setup.before));
    const dropped = Object.entries(setup.before).filter(([key]) => !held.has(key));
    if (!added.length && !dropped.length) return;
    for (const [key, value] of added) {
      const current = valueOf(key);
      setup.before[key] = current === value ? fallbackOf(key) : current;
      saveChoice(key, value);
    }
    for (const [key, value] of dropped) {
      saveChoice(key, value);
      delete setup.before[key];
    }
    store(setup);
    applyChoices([...added, ...dropped].map(([key]) => key));
  };

  catchUp();
  sync();
  onChoicesChanged(sync, signal);
  for (const preset of presets) {
    preset.input.addEventListener('change', () => turn(preset, preset.input.checked), { signal });
  }
  off.addEventListener('click', () => {
    for (const preset of active()) turn(preset, false);
    presets[0].input.focus({ preventScroll: true });
  }, { signal });
});
