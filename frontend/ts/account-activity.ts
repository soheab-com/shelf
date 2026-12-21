type Kind = 'comparison' | 'recent';
const state = window.shelfPreferences;
let previous: string | undefined;
let writes = Promise.resolve();

async function change(kind: Kind, action: string, repositories: string[]): Promise<void> {
  const version = state?.activity[kind]?.version ?? state?.inactiveVersion;
  const response = await fetch((document.body.dataset.catalogBase ?? '') + '/settings/account/repositories', {
    method: 'POST', keepalive: true, redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'X-Shelf-Preferences': '1' },
    body: JSON.stringify({ kind, action, version, repositories }),
  });
  if (!response.ok) throw new Error('Could not save repository list');
}

export function updateList(kind: Kind, repositories: string[]): void {
  writes = writes.then(() => change(kind, 'update', repositories)).catch(() => {
    const error = document.querySelector<HTMLElement>('[data-activity-failure]');
    if (error) error.hidden = false;
  });
}

export function configureActivity(signal: AbortSignal, selection: string[]): void {
  if (!state) return;
  const repository = document.querySelector<HTMLElement>('[data-recent-repository]')?.dataset.recentRepository;
  if (state.activity.recent && repository && previous !== repository) updateList('recent', [repository]);
  previous = repository;
  for (const section of document.querySelectorAll<HTMLElement>('[data-activity-kind]')) {
    const kind = section.dataset.activityKind as Kind;
    const buttons = section.querySelectorAll<HTMLButtonElement>('[data-activity-action]');
    for (const button of buttons) button.addEventListener('click', async () => {
      const action = button.dataset.activityAction!;
      buttons.forEach(item => item.disabled = true);
      try {
        await writes;
        await change(kind, action, kind === 'comparison' && action === 'enable' ? selection : []);
        location.reload();
      } catch {
        buttons.forEach(item => item.disabled = false);
        section.querySelector<HTMLElement>('[data-activity-error]')!.hidden = false;
      }
    }, { signal });
  }
}
