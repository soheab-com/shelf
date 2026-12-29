/** The libraries looked at last, for what Compare suggests. The list never leaves this browser. */
import { onPage } from '../core/page.js';
import { cleanSelection, sameRepository } from './compare-selection.js';

export interface Viewed { repo: string; avatar?: string; language?: string; topic?: string }

const STORAGE_KEY = 'shelf-viewed-repositories';
const KEEP = 12;

export function viewed(): Viewed[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(saved) ? (saved as Viewed[]).filter(entry => cleanSelection([entry?.repo]).length) : [];
  } catch { return []; }
}

export function forgetViewed(): void {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* Then there was no list either. */ }
  document.dispatchEvent(new Event('shelf:viewed'));
}

onPage(() => {
  const page = document.querySelector<HTMLElement>('[data-recent-repository]');
  if (!page) return;
  const repo = page.dataset.recentRepository!;
  const header = page.querySelector('[data-library-header]');
  const entry: Viewed = {
    repo,
    avatar: header?.querySelector('.repo-avatar')?.getAttribute('src') ?? undefined,
    language: header?.querySelector<HTMLElement>('[data-language-icon]')?.dataset.languageIcon || undefined,
    topic: page.dataset.recentTopic,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...viewed().filter(other => !sameRepository(other.repo, repo))].slice(0, KEEP)));
  } catch { /* Nothing is suggested then. */ }
});
