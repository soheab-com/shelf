/** Stars on cards and library pages. The star answers at once and goes back if the server says no. */
import { fieldsOf } from '../core/forms.js';
import { setIcon } from '../core/icons.js';
import { moveSmoothly, reducedMotion } from '../core/motion.js';
import { forgetPages } from '../navigation/pages.js';

const saving = new Set<string>();
let timer = 0;

function notify(message: string, link = false): void {
  const notice = document.querySelector<HTMLElement>('[data-favorite-notice]');
  if (!notice) return;
  clearTimeout(timer);
  notice.textContent = message;
  if (link && notice.dataset.favoritesUrl) {
    const all = document.createElement('a');
    all.href = notice.dataset.favoritesUrl;
    all.textContent = 'See all Favorites';
    notice.append(' ', all);
  }
  const dismiss = (): void => {
    if (notice.matches(':focus-within, :hover')) timer = window.setTimeout(dismiss, 1000);
    else notice.textContent = '';
  };
  timer = window.setTimeout(dismiss, link ? 5500 : 3200);
}

/** Every star for this library: a card and its page's header can both have one. */
function show(action: string, saved: boolean): void {
  const label = saved ? 'Remove from favorites' : 'Add to favorites';
  for (const form of document.querySelectorAll<HTMLFormElement>('.favorite-form')) {
    const button = form.querySelector<HTMLButtonElement>('.favorite-toggle')!;
    if (form.getAttribute('action') !== action || (button.value === 'remove') === saved) continue;
    button.value = saved ? 'remove' : 'save';
    button.toggleAttribute('data-favorited', saved);
    button.title = label;
    button.setAttribute('aria-label', `${label}: ${form.dataset.favoriteName}`);
    const star = button.querySelector<HTMLElement>('[data-icon]')!;
    setIcon(star, saved ? 'star-fill' : 'star');
    const text = button.querySelector('[data-favorite-label]');
    if (text) text.textContent = label;
    if (!reducedMotion()) {
      star.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }],
        { duration: 230, easing: 'ease-out' });
    }
  }
}

/** On the Favorites page, a library that isn't one any more leaves the list. */
function removeCard(form: HTMLFormElement, action: string): void {
  const card = form.closest('.library-card');
  const grid = card?.parentElement;
  if (!card || !grid) return;
  moveSmoothly(grid.querySelectorAll<HTMLElement>('.library-card'), () => card.remove());
  const releases = document.querySelector('[data-favorite-releases]');
  releases?.querySelector(`[data-favorite-release="${CSS.escape(action.split('/').pop()!)}"]`)?.remove();
  if (!releases?.querySelector('[data-favorite-release]')) releases?.remove();
  const empty = document.querySelector<HTMLElement>('[data-favorites-empty]');
  if (empty) empty.hidden = Boolean(grid.querySelector('.library-card'));
}

document.addEventListener('submit', async event => {
  const { target: form, submitter: button } = event;
  if (!(form instanceof HTMLFormElement) || !form.matches('.favorite-form') || !(button instanceof HTMLButtonElement)) return;
  event.preventDefault();
  const action = form.getAttribute('action')!;
  if (saving.has(action)) return;
  saving.add(action);
  const body = fieldsOf(form, button);
  body.set('response', 'json');
  const before = button.value === 'remove';
  // Without an account, the answer is the way to sign in.
  if (window.shelfPreferences) show(action, !before);
  try {
    const response = await fetch(action, { method: 'POST', body });
    const result = await response.json() as { saved?: boolean; sign_in?: string };
    if (response.status === 401 && result.sign_in) {
      show(action, before);
      location.assign(result.sign_in);
      return;
    }
    if (!response.ok || typeof result.saved !== 'boolean') throw new Error('Favorite update failed');
    forgetPages();
    show(action, result.saved);
    if (!result.saved && body.get('return_to') === 'favorites') removeCard(form, action);
    notify(result.saved ? 'Added to favorites' : 'Removed from favorites', true);
  } catch {
    show(action, before);
    notify('Could not update favorites. Try again.');
  } finally {
    saving.delete(action);
  }
});
