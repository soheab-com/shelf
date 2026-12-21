/** The Compare page: picking repositories, and ways to look at the table. */
import { repositorySearch } from '../components/repository-search.js';
import { plainClick } from '../core/base.js';
import { onPage, onPageLayout } from '../core/page.js';
import { announce, cleanSelection, LIMIT, sameRepository, saveSelection, selected } from './compare-selection.js';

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

onPage(signal => {
  const form = document.querySelector<HTMLFormElement>('[data-compare-form]');
  if (!form) return;
  const find = <T extends HTMLElement>(name: string): T => form.querySelector<T>(`[data-compare-${name}]`)!;
  const value = form.querySelector<HTMLInputElement>('input[name="repos"]')!;
  const picker = find('picker'), list = find('selected'), hint = find('hint');
  const submit = find<HTMLButtonElement>('submit'), clear = find<HTMLAnchorElement>('clear');
  const input = picker.querySelector('input')!;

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
    hint.textContent = repositories.length < 2
      ? 'Select at least two repositories to compare.' : `${repositories.length} of ${LIMIT} selected`;
    list.replaceChildren(...repositories.map(removeButton));
  }
  function change(next: string[], message: string): void {
    repositories = cleanSelection(next);
    saveSelection(repositories);
    show();
    announce(message);
  }
  show();

  repositorySearch(input, signal, ({ repo }) => {
    input.value = '';
    if (repositories.some(other => sameRepository(other, repo))) {
      announce(`${repo} is already selected.`);
      return;
    }
    change([...repositories, repo], `Selected ${repo}.`);
    if (picker.hidden) submit.focus();
  });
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
  try { toggle.checked = sessionStorage.getItem(DIFFERENCES_KEY) === 'on'; } catch { /* Everything shows. */ }
  update();
  toggle.addEventListener('change', () => {
    update();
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

  sort.addEventListener('change', () => {
    const order = ORDERS[sort.value];
    const sorted = order ? [...columns].sort((a, b) => order(a.data, b.data)) : columns;
    rows.forEach((row, index) => row.append(...sorted.map(column => column.cells[index])));
    toStart();
    announce(`Repositories sorted by ${chosen(sort)}.`);
  }, { signal });
  view.addEventListener('change', () => {
    table.dataset.view = view.value;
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
