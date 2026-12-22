/** Saves settings in the browser, or in the account once the visitor turned sync on. */
const state = window.shelfPreferences;
type Changes = Record<string, string | null>;
let pending: Changes = {};
let saving = false;

async function send(action: 'enable' | 'disable' | 'update', values: Changes): Promise<void> {
  const response = await fetch((document.body.dataset.catalogBase ?? '') + '/settings/account/preferences', {
    method: 'POST', keepalive: true, redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'X-Shelf-Preferences': '1' },
    body: JSON.stringify({ action, version: state?.version, values }),
  });
  if (!response.ok) throw new Error('Sync failed');
}

async function flush(): Promise<void> {
  if (saving || !Object.keys(pending).length) return;
  saving = true;
  try {
    while (Object.keys(pending).length) {
      const changes = pending;
      pending = {};
      try {
        await send('update', changes);
      } catch {
        pending = { ...changes, ...pending };
        const notice = document.querySelector<HTMLElement>('[data-sync-error]');
        if (notice) notice.hidden = false;
        return;
      }
    }
    const notice = document.querySelector<HTMLElement>('[data-sync-error]');
    if (notice) notice.hidden = true;
  } finally {
    saving = false;
  }
}

export function savePreference(key: string, value: string | null): void {
  if (state?.values && state.keys.includes(key)) {
    if ((state.values[key] ?? null) === value) return;
    if (value === null) delete state.values[key];
    else state.values[key] = value;
    pending[key] = value;
    // Apply and navbar edits each change several keys in one event.
    queueMicrotask(flush);
  } else if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
}

export const syncsPreferences = (): boolean => Boolean(state?.values);

/** Removes these settings and all whose name matches, from the browser and the account. Returns their names. */
export function clearPreferences(names: string[], pattern: RegExp): string[] {
  const keys = new Set([...names, ...state?.keys ?? [], ...Object.keys(localStorage).filter(key => pattern.test(key))]);
  for (const key of keys) {
    savePreference(key, null);
    // What the browser had before sync was turned on would come back with it off.
    localStorage.removeItem(key);
  }
  return [...keys];
}

export function configureSync(signal: AbortSignal): void {
  const button = document.querySelector<HTMLButtonElement>('[data-toggle-sync]');
  if (!button || !state) return;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const values: Changes = {};
      if (!state.values) {
        for (const key of state.keys) {
          const value = localStorage.getItem(key);
          if (value !== null) values[key] = value;
        }
      }
      await send(state.values ? 'disable' : 'enable', values);
      location.reload();
    } catch {
      button.disabled = false;
      const error = document.querySelector<HTMLElement>('[data-toggle-error]');
      if (error) error.hidden = false;
    }
  }, { signal });
}

document.querySelector('[data-sync-retry]')?.addEventListener('click', flush);
