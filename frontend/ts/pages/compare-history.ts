/** Comparisons opened before, on the Compare page. The list never leaves this browser. */
import { comparisonQuery } from '../core/comparison-query.js';
import { onPage } from '../core/page.js';
import { renderRelativeTimes } from '../core/time.js';
import { announce, cleanSelection } from './compare-selection.js';

interface Comparison {
  repos: string[];
  /** By repository, for those that have one. */
  avatars: Record<string, string>;
  at: number;
}

const STORAGE_KEY = 'shelf-compare-history';
const KEEP = 12;

/** The same repositories in another order are the same comparison. */
const keyOf = (repos: string[]): string => repos.map(repo => repo.toLowerCase()).sort().join();

function load(): Comparison[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return (saved as Partial<Comparison>[]).map(entry => ({ repos: cleanSelection(entry?.repos), avatars: entry?.avatars ?? {}, at: Number(entry?.at) || 0 }))
      .filter(entry => entry.repos.length > 1);
  } catch { return []; }
}
function save(history: Comparison[]): void {
  try {
    if (history.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* Nothing is remembered then. */ }
}

/** The comparison in the table, in the order it was asked for. */
function shownComparison(): Comparison | undefined {
  const headers = new Map([...document.querySelectorAll<HTMLElement>('#comparison-table th[data-name]')].map(th => [th.dataset.name!.toLowerCase(), th]));
  if (headers.size < 2) return undefined;
  const asked = document.querySelector<HTMLInputElement>('[data-compare-form] input[name="repos"]')!.defaultValue.split(',');
  const shown = asked.map(repo => headers.get(repo.trim().toLowerCase())).filter(th => th !== undefined);
  const avatars: Record<string, string> = {};
  for (const th of shown) {
    const src = th.querySelector('img')?.getAttribute('src');
    if (src) avatars[th.dataset.name!] = src;
  }
  return { repos: cleanSelection(shown.map(th => th.dataset.name)), avatars, at: Date.now() };
}

/** Without the owner, unless two have the same name. */
function namesOf(repos: string[]): string[] {
  const names = repos.map(repo => repo.split('/')[1]);
  return names.map((name, i) => names.some((other, j) => i !== j && other.toLowerCase() === name.toLowerCase()) ? repos[i] : name);
}

function picture(src: string | undefined): HTMLImageElement[] {
  if (!src) return [];
  const image = new Image(24, 24);
  image.alt = '';
  image.referrerPolicy = 'no-referrer';
  image.addEventListener('error', () => image.remove(), { once: true });
  image.src = src;
  return [image];
}

function fill(item: HTMLElement, { repos, avatars, at }: Comparison, page: string): void {
  const names = namesOf(repos);
  const link = item.querySelector('a')!;
  link.href = `${page}?${comparisonQuery(repos)}`;
  link.querySelector('.compare-ideas__names')!.append(...names.flatMap((name, i) => {
    const strong = document.createElement('strong');
    strong.append(...picture(avatars[repos[i]]), name);
    if (!i) return [strong];
    const versus = document.createElement('i');
    versus.textContent = 'vs';
    return [' ', versus, ' ', strong];
  }));
  link.querySelector('time')!.dateTime = new Date(at).toISOString();
  const remove = item.querySelector('button')!;
  remove.setAttribute('aria-label', `Remove ${names.join(' vs ')} from recent comparisons`);
}

onPage(signal => {
  const section = document.querySelector<HTMLElement>('[data-compare-history]');
  if (!section) return;
  const list = section.querySelector('ul')!;
  const row = section.querySelector('template')!;
  const current = shownComparison();
  const others = (): Comparison[] => load().filter(({ repos }) => !current || keyOf(repos) !== keyOf(current.repos));
  if (current) save([current, ...others()].slice(0, KEEP));

  const show = (): void => {
    const history = others();
    section.hidden = !history.length;
    list.replaceChildren(...history.map(entry => {
      const item = (row.content.cloneNode(true) as DocumentFragment).querySelector('li')!;
      fill(item, entry, section.dataset.compareHistory!);
      item.querySelector('button')!.addEventListener('click', () => {
        const place = [...list.children].indexOf(item);
        save(load().filter(({ repos }) => keyOf(repos) !== keyOf(entry.repos)));
        show();
        announce('Comparison removed.');
        const buttons = list.querySelectorAll('button');
        (buttons[Math.min(place, buttons.length - 1)] ?? document.querySelector<HTMLElement>('main h1'))?.focus();
      });
      return item;
    }));
    renderRelativeTimes(list);
  };
  show();
  section.querySelector('[data-compare-history-clear]')!.addEventListener('click', () => {
    save(current ? [current] : []);
    show();
    announce('Recent comparisons cleared.');
    document.querySelector<HTMLElement>('main h1')?.focus();
  }, { signal });
});
