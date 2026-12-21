import { configureActivity, updateList } from './account-activity.js';
import { initializeRepositorySearch } from './repository-search.js';

const storageKey = 'shelf-comparison-repositories';
const limit = 4;
const repositoryName = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const sameRepository = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

function cleanSelection(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const repositories: string[] = [];
  for (const repo of value) {
    if (typeof repo === 'string' && repo.length <= 200 && repositoryName.test(repo)
        && !repositories.some(item => sameRepository(item, repo))) repositories.push(repo);
    if (repositories.length === limit) break;
  }
  return repositories;
}

export function comparisonQuery(repositories: string[]): string {
  return repositories.length
    ? 'repos=' + repositories.map(repo => encodeURIComponent(repo).replaceAll('%2F', '/')).join(',')
    : '';
}

let selection: string[] = [];
function readSelection(): void {
  const account = window.shelfPreferences?.activity.comparison;
  if (account) {
    selection = cleanSelection(account.items);
    return;
  }
  try { selection = cleanSelection(JSON.parse(localStorage.getItem(storageKey) ?? '[]')); } catch { /* Optional storage. */ }
}

function updateControls(): void {
  const floating = document.querySelector<HTMLAnchorElement>('[data-compare-pending]');
  if (floating) {
    const url = new URL(floating.dataset.comparePending!, location.href);
    url.search = comparisonQuery(selection);
    floating.href = url.href;
    floating.hidden = !selection.length || Boolean(document.querySelector('main.repository-compare'));
    const count = floating.querySelector('[data-compare-count]');
    if (count) count.textContent = String(selection.length);
    floating.setAttribute('aria-label', `Compare repositories, ${selection.length} selected`);
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-compare-repository]')) {
    const active = selection.some(repo => sameRepository(repo, link.dataset.compareRepository ?? ''));
    link.toggleAttribute('data-in-comparison', active);
    const label = link.querySelector('[data-compare-label]');
    if (label) label.textContent = active ? 'Selected' : 'Compare';
    const repository = link.dataset.compareRepository;
    link.setAttribute('aria-label', active
      ? `Remove ${repository} from comparison`
      : `Add ${repository} to comparison`);
  }
}

function saveSelection(repositories: string[]): void {
  selection = cleanSelection(repositories);
  const account = window.shelfPreferences?.activity.comparison;
  if (account) {
    account.items = selection;
    updateList('comparison', selection);
  } else {
    try { localStorage.setItem(storageKey, JSON.stringify(selection)); } catch { /* Keep selection in this tab. */ }
  }
  updateControls();
}

function announce(message: string): void {
  const status = document.querySelector('[data-compare-status]');
  if (status) status.textContent = message;
}

readSelection();
window.addEventListener('storage', event => {
  if (event.key === storageKey || event.key === null) {
    readSelection();
    updateControls();
  }
});
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const control = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-compare-repository]') : null;
  const repository = control?.dataset.compareRepository;
  if (!repository) return;
  event.preventDefault();
  const remaining = selection.filter(repo => !sameRepository(repo, repository));
  if (remaining.length !== selection.length) {
    saveSelection(remaining);
    announce(`Removed ${repository} from comparison.`);
  } else if (selection.length === limit) {
    announce('Four repositories selected. Open Compare to remove one.');
    document.querySelector<HTMLAnchorElement>('[data-compare-pending]')?.focus();
  } else {
    saveSelection([...selection, repository]);
    announce(`Added ${repository} to comparison.`);
  }
});

function mountDifferenceFilter(signal: AbortSignal): void {
  const toggle = document.querySelector<HTMLInputElement>('[data-compare-differences]');
  const control = document.querySelector<HTMLElement>('[data-compare-differences-control]');
  const identical = document.querySelector<HTMLElement>('[data-compare-identical]');
  if (!toggle || !control || !identical) return;
  control.hidden = false;
  const groups = document.querySelectorAll<HTMLElement>('[data-compare-group]');
  const key = 'shelf-compare-differences';
  const update = (): void => {
    let count = 0;
    for (const group of groups) {
      let visible = 0;
      for (const row of group.querySelectorAll<HTMLElement>('[data-compare-row]')) {
        row.hidden = toggle.checked && row.hasAttribute('data-compare-same');
        if (!row.hidden) visible++;
      }
      group.hidden = visible === 0;
      count += visible;
    }
    identical.hidden = count > 0;
  };
  try { toggle.checked = sessionStorage.getItem(key) === 'on'; } catch { /* Optional storage. */ }
  update();
  toggle.addEventListener('change', () => {
    update();
    announce(toggle.checked ? 'Showing differences only.' : 'Showing all comparison fields.');
    try { sessionStorage.setItem(key, toggle.checked ? 'on' : 'off'); } catch { /* Optional storage. */ }
  }, { signal });
}

function mountComparisonOptions(signal: AbortSignal): void {
  const options = document.querySelector<HTMLElement>('[data-compare-options]');
  const sort = options?.querySelector<HTMLSelectElement>('[data-compare-sort]');
  const view = options?.querySelector<HTMLSelectElement>('[data-compare-view]');
  const table = document.querySelector<HTMLTableElement>('#comparison-table');
  const headers = [...(table?.querySelectorAll<HTMLTableCellElement>('th[data-name]') ?? [])];
  if (!options || !sort || !view || !table || !headers.length) return;
  const rows = [...table.rows].filter(row => row.cells.length === headers.length + 1);
  const columns = headers.map((header, index) => ({
    data: header.dataset,
    cells: rows.map(row => row.cells[index + 1]),
  }));
  options.hidden = false;
  sort.addEventListener('change', () => {
    const key = sort.value;
    const ordered = [...columns].sort((a, b) => {
      if (key === 'name') return (a.data.name ?? '').localeCompare(b.data.name ?? '');
      if (key === 'activity') return (b.data.activity ?? '').localeCompare(a.data.activity ?? '');
      if (key === 'stars' || key === 'health') {
        return Number(b.data[key] || -1) - Number(a.data[key] || -1);
      }
      return 0;
    });
    rows.forEach((row, index) => row.append(...ordered.map(column => column.cells[index])));
    table.parentElement?.scrollTo({ left: 0 });
    announce(`Repositories sorted by ${sort.selectedOptions[0].textContent}.`);
  }, { signal });
  view.addEventListener('change', () => {
    table.dataset.view = view.value;
    table.parentElement?.scrollTo({ left: 0 });
    announce(`${view.selectedOptions[0].textContent} view.`);
  }, { signal });
}

// Keep the sticky bar outside the horizontal scroller so the browser can pin it.
function mountComparisonHeader(signal: AbortSignal): void {
  const table = document.querySelector<HTMLTableElement>('#comparison-table');
  const head = table?.tHead;
  const region = table?.parentElement;
  if (!table || !head || !region || table.dataset.repositoryCount === '2') return;

  const bar = document.createElement('div');
  bar.className = 'repository-compare__sticky-bar';
  bar.setAttribute('aria-hidden', 'true');
  bar.hidden = true;
  const track = document.createElement('div');
  track.className = 'repository-compare__sticky-track';
  bar.append(track);
  region.before(bar);

  const syncScroll = (): void => {
    track.style.transform = `translateX(${-region.scrollLeft}px)`;
  };
  const measure = (): void => {
    const overflow = table.offsetWidth > region.clientWidth;
    region.dataset.scrollable = String(overflow);
    const hint = document.querySelector<HTMLElement>('.repository-compare__scroll-hint');
    if (hint) hint.hidden = !overflow;
    bar.hidden = !overflow;
    if (!overflow) return;
    track.style.width = `${table.offsetWidth}px`;
    track.replaceChildren(...[...head.querySelectorAll<HTMLAnchorElement>('.repository-compare__repo')].map(link => {
      const label = document.createElement('span');
      label.className = link.className;
      label.append(...[...link.childNodes].map(node => node.cloneNode(true)));
      return label;
    }));
    syncScroll();
  };
  const observer = new ResizeObserver(measure);
  observer.observe(region);
  observer.observe(table);
  const orderObserver = new MutationObserver(measure);
  orderObserver.observe(head, { childList: true, subtree: true });
  signal.addEventListener('abort', () => {
    observer.disconnect();
    orderObserver.disconnect();
    bar.remove();
  }, { once: true });
  region.addEventListener('scroll', syncScroll, { passive: true, signal });
  measure();
}

export function initializeComparison(signal: AbortSignal): void {
  configureActivity(signal, selection);
  mountComparisonOptions(signal);
  mountComparisonHeader(signal);
  updateControls();
  mountDifferenceFilter(signal);
  const form = document.querySelector<HTMLFormElement>('[data-compare-form]');
  const fields = form?.querySelector<HTMLElement>('[data-compare-fields]');
  const value = fields?.querySelector<HTMLInputElement>('input[name="repos"]');
  const picker = form?.querySelector<HTMLElement>('[data-compare-picker]');
  const input = picker?.querySelector<HTMLInputElement>('input');
  const list = form?.querySelector<HTMLElement>('[data-compare-selected]');
  const hint = form?.querySelector<HTMLElement>('[data-compare-hint]');
  const submit = form?.querySelector<HTMLButtonElement>('[data-compare-submit]');
  const clear = form?.querySelector<HTMLAnchorElement>('[data-compare-clear]');
  if (!fields || !value || !picker || !input || !list || !hint || !submit || !clear) return;

  const hasSubmittedSelection = Boolean(value.defaultValue);
  const explicit = cleanSelection(value.value.split(',').map(repo => repo.trim()));
  let repositories = explicit.length ? explicit : [...selection];
  // Render shared comparisons independently of this browser's saved selection.
  const render = (): void => {
    value.value = repositories.join(',');
    picker.hidden = repositories.length >= limit;
    list.hidden = repositories.length === 0;
    submit.disabled = repositories.length < 2;
    clear.hidden = repositories.length === 0 && !hasSubmittedSelection;
    hint.textContent = repositories.length < 2
      ? 'Select at least two repositories to compare.'
      : `${repositories.length} of ${limit} selected`;
    list.replaceChildren(...repositories.map(repo => {
      const item = document.createElement('li');
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'compare-remove';
      remove.dataset.compareRemove = repo;
      remove.setAttribute('aria-label', `Remove ${repo} from comparison`);
      const label = document.createElement('span');
      label.textContent = repo;
      const mark = document.createElement('span');
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '×';
      remove.append(label, mark);
      item.append(remove);
      return item;
    }));
  };

  fields.hidden = true;
  render();
  initializeRepositorySearch(input, signal, match => {
    input.value = '';
    if (repositories.some(repo => sameRepository(repo, match.repo))) {
      announce(`${match.repo} is already selected.`);
      return;
    }
    repositories = cleanSelection([...repositories, match.repo]);
    saveSelection(repositories);
    render();
    announce(`Selected ${match.repo}.`);
    if (picker.hidden) submit.focus();
  });
  clear.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    repositories = [];
    saveSelection(repositories);
    input.value = '';
    input.dispatchEvent(new Event('input'));
    render();
    announce('Comparison cleared.');
    if (!hasSubmittedSelection) {
      event.preventDefault();
      input.focus();
    }
  }, { signal });
  list.addEventListener('click', event => {
    const remove = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-compare-remove]') : null;
    const repo = remove?.dataset.compareRemove;
    if (!repo) return;
    repositories = repositories.filter(item => !sameRepository(item, repo));
    saveSelection(repositories);
    render();
    announce(`Removed ${repo} from comparison.`);
    input.focus();
  }, { signal });
}
