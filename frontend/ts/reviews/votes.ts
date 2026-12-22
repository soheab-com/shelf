/** Reading reviews: votes that answer at once, sorting without a new page, and the preview on a library's overview. */
import { plainClick } from '../core/base.js';
import { fieldsOf } from '../core/forms.js';
import { moveSmoothly } from '../core/motion.js';
import { onPage } from '../core/page.js';
import { rememberedTab, rememberTab } from '../core/remembered-tab.js';
import { replaceAddress } from '../navigation/visit.js';

/** What the server counts, with the visitor's own vote (-1, 0 or 1) in it. */
interface Votes { likes: number; dislikes: number; value: number }

const NOTICE_STAYS = 4500;

function mountVotes(row: HTMLElement, form: HTMLFormElement, changed: () => void, signal: AbortSignal): void {
  const error = document.querySelector<HTMLElement>('[data-review-vote-error]');
  let saved: Votes = {
    likes: Number(row.dataset.reviewLikes), dislikes: Number(row.dataset.reviewDislikes), value: Number(form.dataset.reviewVote),
  };
  let wanted = saved.value;
  let saving = false;

  function show(): void {
    const likes = saved.likes + Number(wanted === 1) - Number(saved.value === 1);
    const dislikes = saved.dislikes + Number(wanted === -1) - Number(saved.value === -1);
    row.dataset.reviewLikes = String(likes);
    row.dataset.reviewDislikes = String(dislikes);
    for (const button of form.querySelectorAll<HTMLButtonElement>('button[name="vote"]')) {
      const like = button.value === '1';
      const count = like ? likes : dislikes;
      button.setAttribute('aria-pressed', String(Number(button.value) === wanted));
      button.setAttribute('aria-label', `${like ? 'Like' : 'Dislike'} review (${count})`);
      button.querySelector('[data-vote-count]')!.textContent = String(count);
    }
    changed();
  }

  /** Sends the last vote, however often it changed while the one before it was on its way. */
  async function save(): Promise<void> {
    if (saving) return;
    saving = true;
    try {
      while (wanted !== saved.value) {
        const body = fieldsOf(form);
        body.set('vote', String(wanted));
        const response = await fetch(form.getAttribute('action')!, {
          method: 'POST', body, headers: { Accept: 'application/json' }, redirect: 'error',
        });
        if (!response.ok) throw new Error('Vote failed');
        saved = await response.json() as Votes;
      }
    } catch {
      wanted = saved.value;
      if (error) {
        error.textContent = 'Your vote couldn’t be saved. Try again.';
        error.hidden = false;
      }
    } finally {
      saving = false;
      if (!signal.aborted) show();
    }
  }

  form.addEventListener('submit', event => {
    if (!(event.submitter instanceof HTMLButtonElement)) return;
    event.preventDefault();
    const value = Number(event.submitter.value);
    wanted = wanted === value ? 0 : value;
    if (error) error.hidden = true;
    show();
    void save();
  }, { signal });
}

onPage(signal => {
  const list = document.getElementById('review-list');
  if (!list) return;
  const rows = [...list.querySelectorAll<HTMLElement>('[data-review-row]')];
  const orders = [...document.querySelectorAll<HTMLAnchorElement>('[data-review-order]')];
  const latest = [...rows].sort((a, b) =>
    b.dataset.reviewPosted!.localeCompare(a.dataset.reviewPosted!) || a.id.localeCompare(b.id));
  const byVotes = (a: HTMLElement, b: HTMLElement): number =>
    Number(b.dataset.reviewLikes) - Number(a.dataset.reviewLikes)
    || Number(a.dataset.reviewDislikes) - Number(b.dataset.reviewDislikes);
  const popular = (): boolean => orders.some(link => link.dataset.reviewOrder === 'popular' && link.hasAttribute('aria-current'));

  function sort(): void {
    const sorted = popular() ? [...latest].sort(byVotes) : latest;
    if (sorted.every((row, index) => row === list!.children[index])) return;
    const focused = document.activeElement;
    moveSmoothly(rows, () => list!.append(...sorted));
    if (focused instanceof HTMLElement && list!.contains(focused)) focused.focus({ preventScroll: true });
  }

  for (const link of orders) {
    link.addEventListener('click', event => {
      if (!plainClick(event)) return;
      event.preventDefault();
      for (const other of orders) {
        if (other === link) other.setAttribute('aria-current', 'true');
        else other.removeAttribute('aria-current');
      }
      replaceAddress(link.href);
      sort();
    }, { signal });
  }
  for (const row of rows) {
    const form = row.querySelector<HTMLFormElement>('[data-review-vote]');
    if (form) mountVotes(row, form, sort, signal);
  }
});

/** Says why the visitor can't vote on this one. */
onPage(signal => {
  const notice = document.querySelector<HTMLElement>('[data-review-vote-notice]');
  if (!notice) return;
  let timer: number | undefined;
  const hide = (): void => {
    clearTimeout(timer);
    notice.hidden = true;
  };
  notice.querySelector('[data-dismiss-review-vote]')!.addEventListener('click', hide, { signal });
  signal.addEventListener('abort', hide, { once: true });
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-review-vote-hint]')) {
    button.addEventListener('click', () => {
      hide();
      const own = button.dataset.reviewVoteHint === 'own';
      notice.querySelector('[data-review-vote-title]')!.textContent = own ? 'That’s your review' : 'Sign in to vote';
      notice.querySelector('[data-review-vote-copy]')!.textContent = own
        ? 'You can vote on other people’s reviews.' : 'Use your Discord account to like or dislike a review.';
      notice.hidden = false;
      timer = window.setTimeout(hide, NOTICE_STAYS);
    }, { signal });
  }
});

/** On a library's overview: highlights, the latest or the most liked, and "See all" goes on with that order. */
onPage(signal => {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-review-filter]')];
  const lists = document.querySelectorAll<HTMLElement>('[data-review-list]');
  const all = document.querySelector<HTMLAnchorElement>('[data-all-reviews]');
  const show = (filter: string): void => {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.reviewFilter === filter));
    for (const list of lists) list.hidden = list.dataset.reviewList !== filter;
    if (all) all.search = filter === 'popular' ? '?review_sort=popular' : '';
  };
  const remembered = rememberedTab('reviews');
  if (remembered && buttons.some(button => button.dataset.reviewFilter === remembered)) show(remembered);
  for (const button of buttons) {
    button.addEventListener('click', () => {
      show(button.dataset.reviewFilter!);
      rememberTab('reviews', button.dataset.reviewFilter!);
    }, { signal });
  }
});
