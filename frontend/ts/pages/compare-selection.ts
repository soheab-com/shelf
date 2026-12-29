/** The repositories picked for a comparison, on every page: the Compare buttons and the pill that counts them. */
import { setComparisonSource, updateList } from '../account/activity.js';
import { plainClick } from '../core/base.js';
import { comparisonQuery } from '../core/comparison-query.js';
import { onContent } from '../core/page.js';
import { forgetPlace } from '../navigation/places.js';

const STORAGE_KEY = 'shelf-comparison-repositories';
export const LIMIT = 4;
const REPOSITORY = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
export const sameRepository = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

export function cleanSelection(value: unknown): string[] {
  const repositories: string[] = [];
  for (const repo of Array.isArray(value) ? value : []) {
    if (repositories.length === LIMIT) break;
    if (typeof repo === 'string' && repo.length <= 200 && REPOSITORY.test(repo)
      && !repositories.some(other => sameRepository(other, repo))) repositories.push(repo);
  }
  return repositories;
}

const account = window.shelfPreferences?.activity.comparison;
function read(): string[] {
  if (account) return cleanSelection(account.items);
  try { return cleanSelection(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')); } catch { return []; }
}
let selection = read();
export const selected = (): string[] => [...selection];
setComparisonSource(selected);

export function announce(message: string): void {
  document.querySelector('[data-compare-status]')!.textContent = message;
}

function showSelection(root: ParentNode = document): void {
  const pill = document.querySelector<HTMLAnchorElement>('[data-compare-pending]')!;
  pill.search = comparisonQuery(selection);
  pill.hidden = !selection.length || Boolean(document.querySelector('main.repository-compare'));
  pill.querySelector('[data-compare-count]')!.textContent = String(selection.length);
  pill.setAttribute('aria-label', `Compare repositories, ${selection.length} selected`);
  for (const link of root.querySelectorAll<HTMLAnchorElement>('[data-compare-repository]')) {
    const repository = link.dataset.compareRepository!;
    const active = selection.some(repo => sameRepository(repo, repository));
    link.toggleAttribute('data-in-comparison', active);
    link.setAttribute('aria-label', active ? `Remove ${repository} from comparison` : `Add ${repository} to comparison`);
    const label = link.querySelector('[data-compare-label]');
    if (label) label.textContent = active ? 'Selected' : 'Compare';
  }
}
onContent(showSelection);

export function saveSelection(repositories: string[]): void {
  selection = cleanSelection(repositories);
  // Compare opens with these, not with the last comparison.
  forgetPlace('compare');
  if (account) {
    account.items = selection;
    updateList('comparison', selection);
  } else {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(selection)); } catch { /* It lasts as long as this tab. */ }
  }
  showSelection();
}

addEventListener('storage', event => {
  if (account || (event.key !== STORAGE_KEY && event.key !== null)) return;
  selection = read();
  showSelection();
});

/** Adds a repository, or takes it out again. Returns what happened, to tell the visitor. */
export function toggleSelection(repository: string): string {
  const others = selection.filter(repo => !sameRepository(repo, repository));
  if (others.length < selection.length) {
    saveSelection(others);
    return `Removed ${repository} from comparison.`;
  }
  if (selection.length === LIMIT) return 'Four repositories selected. Open Compare to remove one.';
  saveSelection([...selection, repository]);
  return `Added ${repository} to comparison.`;
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || !plainClick(event) || !(event.target instanceof Element)) return;
  const repository = event.target.closest<HTMLElement>('[data-compare-repository]')?.dataset.compareRepository;
  if (!repository) return;
  event.preventDefault();
  const before = selection;
  announce(toggleSelection(repository));
  if (selection === before) document.querySelector<HTMLAnchorElement>('[data-compare-pending]')!.focus();
});
