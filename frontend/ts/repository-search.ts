import { renderIcons } from './catalog-icons.js';

type RepositoryMatch = {
  id: number;
  name: string;
  repo: string;
  lang: string | null;
  href: string;
  avatar?: string;
  fork?: boolean;
  addon?: boolean;
};

export function initializeRepositorySearch(
  input: HTMLInputElement,
  signal: AbortSignal,
  onChoice: (match: RepositoryMatch) => void,
): void {
  const suggestions = document.getElementById(input.getAttribute('aria-controls') ?? '');
  if (!input || !suggestions || !input.form) return;
  const form = input.form;
  const options = { signal };
  let timer: number | undefined;
  let request: AbortController | undefined;
  let matches: RepositoryMatch[] = [];
  let active = -1;

  const close = (): void => {
    clearTimeout(timer);
    timer = undefined;
    request?.abort();
    request = undefined;
    matches = [];
    active = -1;
    suggestions.replaceChildren();
    suggestions.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  };

  const choose = (match: RepositoryMatch): void => {
    close();
    onChoice(match);
  };

  const update = (): void => {
    close();
    const query = input.value.trim();
    if (query.length < 2) return;

    timer = window.setTimeout(async () => {
      timer = undefined;
      const current = new AbortController();
      request = current;
      const url = new URL(input.dataset.repositorySearch || form.action, location.href);
      url.searchParams.set('q', query);
      url.searchParams.set('autocomplete', '1');
      try {
        const response = await fetch(url, { signal: current.signal, headers: { Accept: 'application/json' } });
        if (!response.ok) return;
        const results: RepositoryMatch[] = await response.json();
        if (current.signal.aborted || document.activeElement !== input || !results.length) return;
        matches = results;
        suggestions.replaceChildren(...matches.map((match, index) => {
          const option = document.createElement('li');
          option.id = `${suggestions.id}-${index}`;
          option.dataset.index = String(index);
          option.setAttribute('role', 'option');
          option.setAttribute('aria-selected', 'false');
          const name = document.createElement('strong');
          name.textContent = match.name;
          const detail = document.createElement('span');
          detail.textContent = [match.repo, match.lang].filter(Boolean).join(' · ');
          if (input.hasAttribute('data-repository-search-icons')) {
            detail.textContent = match.repo;
            const avatar = document.createElement('span');
            avatar.className = 'repository-option__avatar';
            const fallback = document.createElement('span');
            fallback.dataset.icon = match.fork ? 'git-fork' : match.addon ? 'blocks' : 'library';
            fallback.setAttribute('aria-hidden', 'true');
            avatar.append(fallback);
            if (match.avatar && /^https:\/\//i.test(match.avatar)) {
              const image = document.createElement('img');
              image.src = match.avatar;
              image.alt = '';
              image.referrerPolicy = 'no-referrer';
              image.addEventListener('error', () => image.remove(), { once: true });
              avatar.append(image);
            }
            const text = document.createElement('span');
            text.className = 'repository-option__text';
            text.append(name, detail);
            option.classList.add('repository-option');
            option.append(avatar, text);
            if (match.lang) {
              const language = document.createElement('span');
              language.className = 'language-pill repository-option__language';
              const icon = document.createElement('span');
              icon.dataset.languageIcon = match.lang;
              icon.setAttribute('aria-hidden', 'true');
              language.append(icon, match.lang);
              option.append(language);
            }
          } else {
            option.append(name, detail);
          }
          return option;
        }));
        renderIcons(suggestions);
        suggestions.hidden = false;
        input.setAttribute('aria-expanded', 'true');
      } catch {
        // The form still submits a regular catalog search if suggestions are unavailable.
      } finally {
        if (request === current) request = undefined;
      }
    }, 160);
  };

  input.addEventListener('input', event => {
    if (!(event instanceof InputEvent && event.isComposing)) update();
  }, options);
  input.addEventListener('compositionstart', close, options);
  input.addEventListener('compositionend', update, options);
  input.addEventListener('focus', update, options);
  input.addEventListener('blur', close, options);
  form.addEventListener('submit', close, options);
  signal.addEventListener('abort', close, { once: true });
  suggestions.addEventListener('mousedown', event => event.preventDefault(), options);
  suggestions.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const option = event.target.closest<HTMLElement>('[data-index]');
    const match = option && matches[Number(option.dataset.index)];
    if (match) choose(match);
  }, options);
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && (!suggestions.hidden || timer !== undefined || request)) {
      event.preventDefault();
      close();
    } else if (event.key === 'Enter' && active >= 0) {
      event.preventDefault();
      choose(matches[active]);
    } else if (matches.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      suggestions.children[active]?.setAttribute('aria-selected', 'false');
      active = event.key === 'ArrowDown'
        ? (active + 1) % matches.length
        : (active <= 0 ? matches.length - 1 : active - 1);
      const option = suggestions.children[active];
      option.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView({ block: 'nearest' });
    }
  }, options);
}
