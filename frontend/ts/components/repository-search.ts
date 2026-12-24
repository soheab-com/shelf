/** Suggests repositories while you type. */
import { describes } from '../core/describes.js';
import { icon } from '../core/icons.js';
import { isOne } from '../pages/one-search.js';

/** What the server sends for `?autocomplete=1`. */
export interface RepositoryMatch {
  id: number;
  name: string;
  repo: string;
  href: string;
  avatar?: string;
  fork?: boolean;
  addon?: boolean;
  lang: string | null;
  lang_icon?: string;
  lang_color?: string;
}

function element(tag: string, className: string, ...children: (Node | string)[]): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
}

function optionFor(match: RepositoryMatch, id: string, index: number): HTMLElement {
  const avatar = element('span', 'repository-option__avatar', icon(match.fork ? 'git-fork' : match.addon ? 'blocks' : 'library'));
  if (match.avatar && /^https:\/\//i.test(match.avatar)) {
    const image = document.createElement('img');
    image.alt = '';
    image.referrerPolicy = 'no-referrer';
    image.addEventListener('error', () => image.remove(), { once: true });
    image.src = match.avatar;
    avatar.append(image);
  }
  const name = document.createElement('strong');
  name.textContent = match.name;
  const option = element('li', 'repository-option', avatar,
    element('span', 'repository-option__text', name, element('span', '', match.repo)));
  if (match.lang) {
    const mark = document.createElement('span');
    mark.dataset.languageIcon = match.lang;
    mark.setAttribute('aria-hidden', 'true');
    mark.innerHTML = match.lang_icon ?? '';
    const pill = element('span', 'language-pill repository-option__language', mark, match.lang);
    if (match.lang_color) pill.style.setProperty('--language-color', match.lang_color);
    option.append(pill);
  }
  option.id = id;
  option.dataset.index = String(index);
  option.setAttribute('role', 'option');
  option.setAttribute('aria-selected', 'false');
  return option;
}

export function repositorySearch(input: HTMLInputElement, signal: AbortSignal, onChoice: (match: RepositoryMatch) => void): void {
  const list = document.getElementById(input.getAttribute('aria-controls') ?? '');
  const { form } = input;
  if (!list || !form) return;
  const options = { signal };
  let timer: number | undefined;
  let request: AbortController | undefined;
  let matches: RepositoryMatch[] = [];
  let active = -1;

  function cancel(): void {
    clearTimeout(timer);
    timer = undefined;
    request?.abort();
    request = undefined;
  }

  /** The suggestions stay while the next ones are on their way, so the list doesn't blink with every letter. */
  function show(results: RepositoryMatch[]): void {
    matches = results;
    active = -1;
    list!.replaceChildren(...results.map((match, index) => optionFor(match, `${list!.id}-${index}`, index)));
    list!.hidden = !results.length;
    list!.scrollTop = 0;
    input.setAttribute('aria-expanded', String(results.length > 0));
    input.removeAttribute('aria-activedescendant');
  }

  function close(): void {
    cancel();
    if (matches.length) show([]);
  }

  async function suggest(query: string): Promise<void> {
    timer = undefined;
    const current = new AbortController();
    request = current;
    const url = new URL(input.dataset.repositorySearch || form!.action, location.href);
    url.searchParams.set('q', query);
    url.searchParams.set('autocomplete', '1');
    let results: RepositoryMatch[] = [];
    try {
      const response = await fetch(url, { signal: current.signal, headers: { Accept: 'application/json' } });
      if (response.ok) results = await response.json();
    } catch { /* Enter still opens the regular search. */ }
    if (current.signal.aborted) return;
    request = undefined;
    if (document.activeElement === input) show(results);
  }

  function update(): void {
    cancel();
    const query = input.value.trim();
    // Someone describing what they need isn't typing a name.
    if (query.length < 2 || (form && isOne(form) && describes(query))) close();
    else timer = window.setTimeout(suggest, 160, query);
  }

  function choose(match: RepositoryMatch): void {
    close();
    onChoice(match);
  }

  function activate(index: number): void {
    list!.children[active]?.setAttribute('aria-selected', 'false');
    active = (index + matches.length) % matches.length;
    const option = list!.children[active];
    option.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({ block: 'nearest' });
  }

  input.addEventListener('input', event => {
    if (!(event instanceof InputEvent && event.isComposing)) update();
  }, options);
  input.addEventListener('compositionstart', close, options);
  input.addEventListener('compositionend', update, options);
  input.addEventListener('focus', update, options);
  input.addEventListener('blur', close, options);
  form.addEventListener('submit', close, options);
  signal.addEventListener('abort', cancel, { once: true });
  // Pressing a suggestion shouldn't take the focus away, which would close the list before the click.
  list.addEventListener('mousedown', event => event.preventDefault(), options);
  list.addEventListener('click', event => {
    const option = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-index]') : null;
    if (option) choose(matches[Number(option.dataset.index)]);
  }, options);
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && (matches.length || timer !== undefined || request)) close();
    else if (event.key === 'Enter' && active >= 0) choose(matches[active]);
    else if (event.key === 'ArrowDown' && matches.length) activate(active + 1);
    else if (event.key === 'ArrowUp' && matches.length) activate(active < 0 ? -1 : active - 1);
    else return;
    event.preventDefault();
  }, options);
}
