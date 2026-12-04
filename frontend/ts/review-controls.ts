type ReviewOrder = 'latest' | 'popular';
interface VoteState { likes: number; dislikes: number; value: number }

export function initializeReviewControls(signal: AbortSignal): void {
  for (const review of document.querySelectorAll<HTMLElement>('[data-review-text]')) {
    review.addEventListener('click', () => {
      const { reviewEndpoint, reviewLibrary, reviewAuthor } = review.dataset;
      if (!reviewEndpoint || !reviewLibrary || !reviewAuthor) return;
      const body = new URLSearchParams({ action: 'read', kind: 'review', library: reviewLibrary, author: reviewAuthor });
      void fetch(reviewEndpoint, { method: 'POST', body, keepalive: true }).catch(() => undefined);
    }, { signal });
  }
  const list = document.getElementById('review-list');
  if (!list) return;

  const voteNotice = document.querySelector<HTMLElement>('[data-review-vote-notice]');
  const voteTitle = voteNotice?.querySelector<HTMLElement>('[data-review-vote-title]');
  const voteCopy = voteNotice?.querySelector<HTMLElement>('[data-review-vote-copy]');
  if (voteNotice && voteTitle && voteCopy) {
    let dismissal: number | undefined;
    const hide = (): void => {
      window.clearTimeout(dismissal);
      voteNotice.hidden = true;
    };
    voteNotice.querySelector('[data-dismiss-review-vote]')?.addEventListener('click', hide, { signal });
    signal.addEventListener('abort', hide, { once: true });
    for (const button of list.querySelectorAll<HTMLButtonElement>('[data-review-vote-hint]')) {
      button.addEventListener('click', () => {
        hide();
        const own = button.dataset.reviewVoteHint === 'own';
        voteNotice.hidden = false;
        voteTitle.textContent = own ? 'That’s your review' : 'Sign in to vote';
        voteCopy.textContent = own ? 'You can vote on other people’s reviews.' : 'Use your Discord account to like or dislike a review.';
        dismissal = window.setTimeout(hide, 4500);
      }, { signal });
    }
  }

  const rows = Array.from(list.querySelectorAll<HTMLElement>('[data-review-row]'));
  const latest = [...rows].sort((a, b) =>
    (b.dataset.reviewPosted ?? '').localeCompare(a.dataset.reviewPosted ?? '') || a.id.localeCompare(b.id));
  const options = document.querySelectorAll<HTMLAnchorElement>('[data-review-order]');
  const error = document.querySelector<HTMLElement>('[data-review-vote-error]');
  let order: ReviewOrder = new URL(location.href).searchParams.get('review_sort') === 'popular' ? 'popular' : 'latest';

  function sortReviews(): void {
    const sorted = order === 'latest' ? latest : [...latest].sort((a, b) =>
      Number(b.dataset.reviewLikes) - Number(a.dataset.reviewLikes)
      || Number(a.dataset.reviewDislikes) - Number(b.dataset.reviewDislikes));
    for (const [index, row] of sorted.entries()) {
      const current = list?.children[index];
      if (current !== row) {
        const focused = row.contains(document.activeElement) ? document.activeElement : null;
        list?.insertBefore(row, current ?? null);
        if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
      }
    }
  }

  for (const option of options) {
    option.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      order = option.dataset.reviewOrder === 'popular' ? 'popular' : 'latest';
      for (const link of options) {
        if (link === option) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
      history.replaceState(history.state, '', option.href);
      sortReviews();
    }, { signal });
  }

  for (const row of rows) {
    const form = row.querySelector<HTMLFormElement>('[data-review-vote]');
    if (!form) continue;
    let saved: VoteState = {
      likes: Number(row.dataset.reviewLikes),
      dislikes: Number(row.dataset.reviewDislikes),
      value: Number(form.dataset.reviewVote),
    };
    let desired = saved.value;
    let saving = false;

    function render(): void {
      const likes = saved.likes + Number(desired === 1) - Number(saved.value === 1);
      const dislikes = saved.dislikes + Number(desired === -1) - Number(saved.value === -1);
      row.dataset.reviewLikes = String(likes);
      row.dataset.reviewDislikes = String(dislikes);
      for (const button of form!.querySelectorAll<HTMLButtonElement>('button[name="vote"]')) {
        const positive = button.value === '1';
        const count = positive ? likes : dislikes;
        button.setAttribute('aria-pressed', String(Number(button.value) === desired));
        button.setAttribute('aria-label', `${positive ? 'Like' : 'Dislike'} review (${count})`);
        const label = button.querySelector('[data-vote-count]');
        if (label) label.textContent = String(count);
      }
      if (order === 'popular') sortReviews();
    }

    async function save(voteForm: HTMLFormElement): Promise<void> {
      if (saving) return;
      saving = true;
      try {
        while (desired !== saved.value) {
          const body = new FormData(voteForm);
          body.set('vote', String(desired));
          const response = await fetch(voteForm.getAttribute('action') ?? location.href, {
            method: 'POST', body, headers: { Accept: 'application/json' }, redirect: 'error',
          });
          if (!response.ok) throw new Error('Vote failed');
          saved = await response.json() as VoteState;
          if (!signal.aborted) render();
        }
      } catch {
        desired = saved.value;
        if (!signal.aborted) {
          render();
          if (error) {
            error.textContent = 'Your vote couldn’t be saved. Try again.';
            error.hidden = false;
          }
        }
      } finally {
        saving = false;
      }
    }

    form.addEventListener('submit', (event) => {
      if (!(event.submitter instanceof HTMLButtonElement)) return;
      event.preventDefault();
      const value = Number(event.submitter.value);
      desired = desired === value ? 0 : value;
      if (error) error.hidden = true;
      render();
      void save(form);
    }, { signal });
  }
}
