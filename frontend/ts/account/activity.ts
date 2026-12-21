/** Lists of repositories that an account can keep: the comparison, and what was viewed last. */
import { base } from '../core/base.js';
import { onPage } from '../core/page.js';

type Kind = 'comparison' | 'recent';
const state = window.shelfPreferences;
let writes: Promise<unknown> = Promise.resolve();
let lastViewed: string | undefined;
let comparison = (): string[] => [];

/** Turning sync on starts with what this browser has selected. */
export function setComparisonSource(source: () => string[]): void { comparison = source; }

async function change(kind: Kind, action: string, repositories: string[]): Promise<void> {
  const response = await fetch(`${base}/settings/account/repositories`, {
    method: 'POST', keepalive: true, redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'X-Shelf-Preferences': '1' },
    body: JSON.stringify({ kind, action, version: state?.activity[kind]?.version ?? state?.inactiveVersion, repositories }),
  });
  if (!response.ok) throw new Error('Could not save repository list');
}

export function updateList(kind: Kind, repositories: string[]): void {
  writes = writes.then(() => change(kind, 'update', repositories)).catch(() => {
    const error = document.querySelector<HTMLElement>('[data-activity-failure]');
    if (error) error.hidden = false;
  });
}

onPage(signal => {
  if (!state) return;
  const viewed = document.querySelector<HTMLElement>('[data-recent-repository]')?.dataset.recentRepository;
  if (state.activity.recent && viewed && viewed !== lastViewed) updateList('recent', [viewed]);
  lastViewed = viewed;

  for (const section of document.querySelectorAll<HTMLElement>('[data-activity-kind]')) {
    const kind = section.dataset.activityKind as Kind;
    const buttons = section.querySelectorAll<HTMLButtonElement>('[data-activity-action]');
    const disable = (disabled: boolean): void => buttons.forEach(button => { button.disabled = disabled; });
    for (const button of buttons) {
      button.addEventListener('click', async () => {
        const action = button.dataset.activityAction!;
        disable(true);
        try {
          await writes;
          await change(kind, action, kind === 'comparison' && action === 'enable' ? comparison() : []);
          location.reload();
        } catch {
          disable(false);
          section.querySelector<HTMLElement>('[data-activity-error]')!.hidden = false;
        }
      }, { signal });
    }
  }
});
