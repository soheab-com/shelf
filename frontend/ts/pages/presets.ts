/** Settings → Presets: switches and a slider for many settings at once (shelf/web/presets.py), which remember what they were before. */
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

interface Preset { name: string; title: string; values: [string, string][] }
const read = (element: HTMLElement, name: string, title = element.dataset.title!): Preset =>
  ({ name, title, values: Object.entries(JSON.parse(element.dataset.values!) as Record<string, string>) });

onPage(signal => {
  const slider = document.querySelector<HTMLInputElement>('[data-performance]');
  if (!slider) return;
  const switches = [...document.querySelectorAll<HTMLInputElement>('[data-preset]')]
    .map(input => ({ input, preset: read(input, input.dataset.preset!) }));
  /** From fast to full; the last step of the slider is none of them. */
  const levels = [...document.querySelectorAll<HTMLElement>('[data-level]')]
    .map(about => ({ about, preset: read(about, about.dataset.level!, `Performance: ${about.dataset.title}`) }));
  const full = document.querySelector<HTMLElement>('[data-level-full]')!;
  const presets = [...switches, ...levels].map(({ preset }) => preset);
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
    for (const { input, preset } of switches) {
      const holder = holderOf(preset, on);
      input.checked = Boolean(holder) || on.includes(preset);
      input.disabled = Boolean(holder);
      const part = input.closest('.setting-row')!.querySelector<HTMLElement>('[data-preset-part]')!;
      part.hidden = !holder;
      part.textContent = holder ? `Included in ${holder.title}` : '';
    }
    const level = levels.findIndex(({ preset }) => on.includes(preset));
    slider.value = String(level < 0 ? levels.length : level);
    levels.forEach(({ about }, index) => { about.hidden = index !== level; });
    full.hidden = level >= 0;
    slider.setAttribute('aria-valuetext', level < 0 ? 'Full' : levels[level].about.dataset.title!);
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
  slider.addEventListener('input', () => {
    const wanted = levels[Number(slider.value)]?.preset;
    for (const { preset } of levels) if (preset !== wanted && active().includes(preset)) turn(preset, false);
    if (wanted) turn(wanted, true);
  }, { signal });
  for (const { input, preset } of switches) {
    input.addEventListener('change', () => turn(preset, input.checked), { signal });
  }
  off.addEventListener('click', () => {
    for (const preset of active()) turn(preset, false);
    slider.focus({ preventScroll: true });
  }, { signal });
});
