/** Controls that change a setting, on any page. A control's name is the key of its setting. */
import { accentOf, customColorOf, navbarPositionOf, paletteOf, tintOf } from '../appearance/apply.js';
import { ROOT_CHOICES } from '../appearance/root-choices.js';
import { stylesOf } from '../appearance/server-styles.js';
import { moveThumbs } from '../components/controls.js';
import {
  applyChoices, choiceValue, fallbackOf, isChoice, keepChoice, onChoicesChanged, onDesignPage,
} from '../core/choices.js';
import { onContent, onPage } from '../core/page.js';
import { recordTheme, setSignal, signalOff } from '../core/signals.js';
import { smoothly } from '../core/transitions.js';

type Control = HTMLInputElement | HTMLSelectElement;

const isControl = (target: EventTarget | null): target is Control =>
  (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) && isChoice(target.name);

/** What the page shows for a setting, which can differ from what is saved: old values are ignored. */
function shown(key: string): string {
  const attribute = ROOT_CHOICES.get(key)?.[0];
  // A Discord theme can stand in for the color mode, and a message for the layout of a list.
  if (attribute && !/mode$|result-view|grid-columns|banner-placement|section-navbar-bottom/.test(key)) return document.documentElement.getAttribute(`data-${attribute}`) ?? fallbackOf(key);
  switch (key) {
    case 'catalog-navbar-position': return navbarPositionOf(choiceValue);
    case 'discord-libraries-accent': return accentOf(choiceValue);
    case 'catalog-material': return paletteOf(choiceValue);
    case 'catalog-custom': return customColorOf(choiceValue);
    case 'catalog-glass': return String(tintOf(choiceValue));
    default: return choiceValue(key) ?? fallbackOf(key);
  }
}

/** The text size slider counts steps; its picker says which size each step is. */
function textSizes(slider: Control): { picker: HTMLElement | null; sizes: string[]; labels: string[] } {
  const picker = slider.closest<HTMLElement>('[data-text-sizes]');
  return {
    picker,
    sizes: picker?.dataset.textSizes?.split(' ') ?? [],
    labels: picker?.dataset.textSizeLabels?.split('|') ?? [],
  };
}

function syncTextSize(slider: HTMLInputElement, size: string): void {
  const { picker, sizes, labels } = textSizes(slider);
  const index = Math.max(0, sizes.indexOf(size));
  slider.value = String(index);
  slider.setAttribute('aria-valuetext', labels[index]);
  picker!.querySelector<HTMLOutputElement>('[data-text-size-label]')!.value = labels[index];
  picker!.querySelector<HTMLElement>('[data-sample-size]')!.dataset.sampleSize = sizes[index];
}

export function syncControls(root: ParentNode = document): void {
  for (const control of root.querySelectorAll<Control>(':is(input, select):is([name^="catalog-"], [name^="discord-"])')) {
    if (!isChoice(control.name)) continue;
    const value = shown(control.name);
    if (control instanceof HTMLSelectElement) {
      control.value = value;
      // A saved value that isn't offered any more: some lists have an option without a value for it.
      if (control.selectedIndex < 0) control.value = '';
      if (control.selectedIndex < 0) control.value = fallbackOf(control.name);
    } else if (control.type === 'checkbox') control.checked = value === 'on';
    else if (control.type === 'radio') control.checked = control.value === value;
    else if (control.name === 'catalog-font-size') syncTextSize(control, value);
    else {
      control.value = value;
      const output = document.querySelector<HTMLOutputElement>(`output[for="${CSS.escape(control.id)}"]`);
      if (output) output.value = `${value}%`;
    }
  }
  const style = document.documentElement.dataset.style ?? 'default';
  for (const options of root.querySelectorAll<HTMLElement>('[data-quick-options]')) {
    options.hidden = options.dataset.quickOptions !== style;
  }
  root.querySelector('[data-card-preview-toggle]')?.setAttribute('aria-expanded', String(shown('catalog-card-preview') === 'open'));
}

async function choose(key: string, value: string): Promise<void> {
  const keys = [key];
  if (key === 'catalog-custom') {
    keepChoice('catalog-material', 'custom');
    keys.push('catalog-material');
  }
  if (key === 'catalog-style' && !onDesignPage() && value !== shown(key)) recordTheme(value);
  keepChoice(key, value);
  if (key === 'catalog-style') await stylesOf(value);
  if (key === 'catalog-style' || key === 'discord-libraries-mode') void smoothly(() => applyChoices(keys));
  else applyChoices(keys);
}

document.addEventListener('input', event => {
  const control = event.target;
  if (!isControl(control)) return;
  if (control.type === 'checkbox') void choose(control.name, (control as HTMLInputElement).checked ? 'on' : 'off');
  else if (control.type === 'range' && control.name === 'catalog-font-size') {
    void choose(control.name, textSizes(control).sizes[Number(control.value)] ?? 'default');
  } else void choose(control.name, control.value);
});

document.addEventListener('click', event => {
  if (!(event.target instanceof Element) || !event.target.closest('[data-card-preview-toggle]')) return;
  void choose('catalog-card-preview', shown('catalog-card-preview') === 'open' ? 'collapsed' : 'open');
});

onContent(syncControls);
onChoicesChanged(() => {
  syncControls();
  moveThumbs();
});
// Safari restores form fields from its page cache. Keep the controls in step with the page.
addEventListener('pageshow', event => { if (event.persisted) syncControls(); });

onPage(signal => {
  for (const toggle of document.querySelectorAll<HTMLInputElement>('[data-health-signal]')) {
    const name = toggle.dataset.healthSignal!;
    const sync = (): void => { toggle.checked = !signalOff(name); };
    sync();
    onChoicesChanged(sync, signal);
    toggle.addEventListener('change', () => setSignal(name, toggle.checked), { signal });
  }
});
