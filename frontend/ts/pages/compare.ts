/** The Compare page: picking repositories, and ways to look at the table. */
import { repositorySearch } from '../components/repository-search.js';
import { replaceAddress } from '../navigation/visit.js';
import { plainClick } from '../core/base.js';
import { onPage, onPageLayout } from '../core/page.js';
import { announce, cleanSelection, LIMIT, sameRepository, saveSelection, selected } from './compare-selection.js';
import { forgetViewed, viewed, type Viewed } from './viewed.js';

function removeButton(repo: string): HTMLLIElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'compare-remove';
  button.dataset.compareRemove = repo;
  button.setAttribute('aria-label', `Remove ${repo} from comparison`);
  const label = document.createElement('span');
  label.textContent = repo;
  const mark = document.createElement('span');
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = '×';
  button.append(label, mark);
  const item = document.createElement('li');
  item.append(button);
  return item;
}

function suggestion({ repo, avatar }: Viewed): HTMLLIElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'compare-remove';
  button.dataset.compareAdd = repo;
  button.setAttribute('aria-label', `Add ${repo} to comparison`);
  if (avatar) {
    const image = new Image(24, 24);
    image.alt = '';
    image.referrerPolicy = 'no-referrer';
    image.addEventListener('error', () => image.remove(), { once: true });
    image.src = avatar;
    button.append(image);
  }
  const label = document.createElement('span');
  label.textContent = repo.split('/')[1];
  const mark = document.createElement('span');
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = '+';
  button.append(label, mark);
  const item = document.createElement('li');
  item.append(button);
  return item;
}

/** What was looked at last and isn't picked yet. Once something is, libraries for the same language come first. */
function suggestions(picked: string[]): Viewed[] {
  const all = viewed();
  const isPicked = ({ repo }: Viewed): boolean => picked.some(other => sameRepository(other, repo));
  const languages = new Set(all.filter(isPicked).map(({ language }) => language));
  const fits = ({ language }: Viewed): number => Number(language !== undefined && languages.has(language));
  return all.filter(entry => !isPicked(entry)).sort((a, b) => fits(b) - fits(a)).slice(0, 6);
}

onPage(signal => {
  const form = document.querySelector<HTMLFormElement>('[data-compare-form]');
  if (!form) return;
  const find = <T extends HTMLElement>(name: string): T => form.querySelector<T>(`[data-compare-${name}]`)!;
  const value = form.querySelector<HTMLInputElement>('input[name="repos"]')!;
  const picker = find('picker'), list = find('selected'), hint = find('hint');
  const submit = find<HTMLButtonElement>('submit'), clear = find<HTMLAnchorElement>('clear');
  const input = picker.querySelector('input')!;
  const recent = find('viewed'), recentList = recent.querySelector('ul')!;
  input.setAttribute('aria-describedby', hint.id);

  // A shared comparison shows its own repositories, whatever this browser had selected.
  const submitted = Boolean(value.defaultValue);
  const shared = cleanSelection(value.value.split(',').map(repo => repo.trim()));
  let repositories = shared.length ? shared : selected();

  function show(): void {
    value.value = repositories.join(',');
    picker.hidden = repositories.length >= LIMIT;
    list.hidden = !repositories.length;
    submit.disabled = repositories.length < 2;
    clear.hidden = !repositories.length && !submitted;
    hint.textContent = repositories.length === 1
      ? 'Add one more repository to compare.' : `${repositories.length} of ${LIMIT} selected`;
    hint.hidden = !repositories.length;
    list.replaceChildren(...repositories.map(removeButton));
    const next = picker.hidden ? [] : suggestions(repositories);
    recent.hidden = !next.length;
    recentList.replaceChildren(...next.map(suggestion));
  }
  function change(next: string[], message: string): void {
    repositories = cleanSelection(next);
    saveSelection(repositories);
    show();
    announce(message);
  }
  show();

  function add(repo: string): void {
    change([...repositories, repo], `Selected ${repo}.`);
    if (picker.hidden) submit.focus();
  }
  repositorySearch(input, signal, ({ repo }) => {
    input.value = '';
    if (repositories.some(other => sameRepository(other, repo))) {
      announce(`${repo} is already selected.`);
      return;
    }
    add(repo);
  });
  recentList.addEventListener('click', event => {
    const repo = (event.target as Element).closest<HTMLElement>('[data-compare-add]')?.dataset.compareAdd;
    if (!repo) return;
    add(repo);
    if (!picker.hidden) (recentList.querySelector('button') ?? submit).focus();
  }, { signal });
  find('viewed-clear').addEventListener('click', () => {
    forgetViewed();
    show();
    announce('Recently viewed cleared.');
    input.focus();
  }, { signal });
  clear.addEventListener('click', event => {
    if (!plainClick(event)) return;
    input.value = '';
    change([], 'Comparison cleared.');
    if (submitted) return; // The link opens the empty page.
    event.preventDefault();
    input.focus();
  }, { signal });
  list.addEventListener('click', event => {
    const repo = (event.target as Element).closest<HTMLElement>('[data-compare-remove]')?.dataset.compareRemove;
    if (!repo) return;
    change(repositories.filter(other => !sameRepository(other, repo)), `Removed ${repo} from comparison.`);
    input.focus();
  }, { signal });
});

// Keep a shared table independent of the recipient's session preference.
function saveView(): void {
  const url = new URL(location.href);
  for (const key of ['sort', 'view'] as const) {
    const field = document.querySelector<HTMLSelectElement>(`[data-compare-${key}]`)!;
    if (field.selectedIndex > 0) url.searchParams.set(key, field.value);
    else url.searchParams.delete(key);
  }
  url.searchParams.set('differences', document.querySelector<HTMLInputElement>('[data-compare-differences]')!.checked ? 'on' : 'off');
  replaceAddress(url);
}

const DIFFERENCES_KEY = 'shelf-compare-differences';

onPage(signal => {
  const toggle = document.querySelector<HTMLInputElement>('[data-compare-differences]');
  if (!toggle) return;
  const groups = document.querySelectorAll<HTMLElement>('[data-compare-group]');
  const update = (): void => {
    for (const group of groups) {
      const rows = [...group.querySelectorAll<HTMLElement>('[data-compare-row]')];
      for (const row of rows) row.hidden = toggle.checked && row.hasAttribute('data-compare-same');
      group.hidden = rows.every(row => row.hidden);
    }
    document.querySelector<HTMLElement>('[data-compare-identical]')!.hidden = [...groups].some(group => !group.hidden);
  };
  const explicit = new URL(location.href).searchParams.get('differences');
  if (explicit === 'on' || explicit === 'off') toggle.checked = explicit === 'on';
  else {
    try { toggle.checked = sessionStorage.getItem(DIFFERENCES_KEY) === 'on'; } catch { /* Everything shows. */ }
  }
  update();
  toggle.addEventListener('change', () => {
    update();
    saveView();
    announce(toggle.checked ? 'Showing differences only.' : 'Showing all comparison fields.');
    try { sessionStorage.setItem(DIFFERENCES_KEY, toggle.checked ? 'on' : 'off'); } catch { /* Idem. */ }
  }, { signal });
});

const ORDERS: Record<string, (a: DOMStringMap, b: DOMStringMap) => number> = {
  name: (a, b) => a.name!.localeCompare(b.name!),
  activity: (a, b) => b.activity!.localeCompare(a.activity!),
  stars: (a, b) => Number(b.stars || -1) - Number(a.stars || -1),
  health: (a, b) => Number(b.health || -1) - Number(a.health || -1),
};

onPage(signal => {
  const sort = document.querySelector<HTMLSelectElement>('[data-compare-sort]');
  const view = document.querySelector<HTMLSelectElement>('[data-compare-view]');
  const table = document.querySelector<HTMLTableElement>('#comparison-table');
  if (!sort || !view || !table) return;
  const headers = [...table.querySelectorAll<HTMLElement>('th[data-name]')];
  const rows = [...table.rows].filter(row => row.cells.length === headers.length + 1);
  const columns = headers.map((header, index) => ({ data: header.dataset, cells: rows.map(row => row.cells[index + 1]) }));
  const toStart = (): void => table.parentElement!.scrollTo({ left: 0 });
  const chosen = (select: HTMLSelectElement): string => select.selectedOptions[0].textContent!;

  const params = new URL(location.href).searchParams;
  for (const [field, key] of [[sort, 'sort'], [view, 'view']] as const) {
    const requested = params.get(key);
    field.selectedIndex = Math.max(0, [...field.options].findIndex(option => option.value === requested));
  }
  const arrange = (): void => {
    const order = ORDERS[sort.value];
    const sorted = order ? [...columns].sort((a, b) => order(a.data, b.data)) : columns;
    rows.forEach((row, index) => row.append(...sorted.map(column => column.cells[index])));
  };
  if (sort.selectedIndex) arrange();
  table.dataset.view = view.value;
  sort.addEventListener('change', () => {
    arrange();
    saveView();
    toStart();
    announce(`Repositories sorted by ${chosen(sort)}.`);
  }, { signal });
  view.addEventListener('change', () => {
    table.dataset.view = view.value;
    saveView();
    toStart();
    announce(`${chosen(view)} view.`);
  }, { signal });
});

/** Repository names that stay in view. Outside the sideways scroller, or the browser couldn't pin them. */
onPageLayout(signal => {
  const table = document.querySelector<HTMLTableElement>('#comparison-table');
  const region = table?.parentElement;
  if (!table || !region || table.dataset.repositoryCount === '2') return;
  const head = table.tHead!;
  const hint = document.querySelector<HTMLElement>('.repository-compare__scroll-hint')!;
  const bar = document.createElement('div');
  bar.className = 'repository-compare__sticky-bar';
  bar.setAttribute('aria-hidden', 'true');
  bar.hidden = true;
  const track = document.createElement('div');
  track.className = 'repository-compare__sticky-track';
  bar.append(track);
  region.before(bar);

  const follow = (): void => { track.style.transform = `translateX(${-region.scrollLeft}px)`; };
  const update = (): void => {
    const { offsetWidth } = table;
    const overflows = offsetWidth > region.clientWidth;
    region.dataset.scrollable = String(overflows);
    hint.hidden = bar.hidden = !overflows;
    if (!overflows) return;
    track.style.width = `${offsetWidth}px`;
    track.replaceChildren(...[...head.querySelectorAll('.repository-compare__repo')].map(link => {
      const label = document.createElement('span');
      label.className = link.className;
      label.append(...[...link.childNodes].map(node => node.cloneNode(true)));
      return label;
    }));
    follow();
  };
  // Reports once before the first paint, too.
  const resizes = new ResizeObserver(update);
  resizes.observe(region);
  resizes.observe(table);
  const sorts = new MutationObserver(update);
  sorts.observe(head, { childList: true, subtree: true });
  region.addEventListener('scroll', follow, { passive: true, signal });
  signal.addEventListener('abort', () => {
    resizes.disconnect();
    sorts.disconnect();
    bar.remove();
  }, { once: true });
});
