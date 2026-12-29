/**
 * Who someone is, for every face on a library's pages. The page has one sheet, filled in when a face is chosen.
 * A contributor's commits come from GitHub, asked by the visitor's own browser and only then.
 */
import { renderRelativeTimes } from '../core/time.js';
import { openDialog } from './snap-sheet.js';

interface Person {
  name: string;
  avatar?: string;
  handle?: string;
  login?: string;
  url?: string;
  commits?: number;
  status?: string;
  facts: [string, string][];
}
export interface Commit { title: string; url: string; date: string; sha: string }
interface GitHubCommit { sha: string; html_url: string; commit: { message: string; committer: { date: string } | null } }

/** How many commits the sheet lists. GitHub has the rest. */
const LISTED = 20;
const answers = new Map<string, Promise<Commit[]>>();
let shown: Person | undefined;

const element = <K extends keyof HTMLElementTagNameMap>(name: K, className = '', text = ''): HTMLElementTagNameMap[K] => {
  const made = document.createElement(name);
  if (className) made.className = className;
  made.textContent = text;
  return made;
};

export function commitsOf(login: string, { repository, branch, since, until }: DOMStringMap): Promise<Commit[]> {
  const address = new URL(`https://api.github.com/repos/${repository}/commits`);
  for (const [name, value] of Object.entries({ author: login, sha: branch, since, until, per_page: String(LISTED) })) {
    if (value) address.searchParams.set(name, value);
  }
  const key = address.href;
  let answer = answers.get(key);
  if (!answer) {
    answer = fetch(address, { headers: { accept: 'application/vnd.github+json' }, referrerPolicy: 'no-referrer' }).then(async response => {
      if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
      return (await response.json() as GitHubCommit[]).map(({ sha, html_url: url, commit }) => ({
        sha, url, title: commit.message.split('\n', 1)[0], date: commit.committer?.date ?? '',
      }));
    });
    // Another try is welcome after a failure.
    answer.catch(() => answers.delete(key));
    answers.set(key, answer);
  }
  return answer;
}

export function commitRow({ title, url, date, sha }: Commit): HTMLLIElement {
  const item = element('li');
  const link = element('a');
  const details = element('span');
  link.href = url;
  link.rel = 'noopener';
  if (date) {
    const time = element('time', '', date.slice(0, 10));
    time.dateTime = date;
    time.dataset.relativeTime = '';
    details.append(time, ' · ');
  }
  details.append(element('code', '', sha.slice(0, 7)));
  link.append(element('strong', '', title), details);
  item.append(link);
  return item;
}

function listCommits(dialog: HTMLDialogElement, person: Person): void {
  const section = dialog.querySelector<HTMLElement>('[data-person-commits]')!;
  const list = section.querySelector('ul')!;
  const note = section.querySelector('p')!;
  section.hidden = !(person.login && person.commits && dialog.dataset.repository);
  list.replaceChildren();
  note.textContent = '';
  if (section.hidden) return;
  // Empty rows of the same height, so the sheet doesn't grow under the finger.
  for (let i = Math.min(person.commits!, LISTED); i > 0; i--) list.append(element('li', 'commit-list__waiting'));
  list.setAttribute('aria-busy', 'true');
  commitsOf(person.login!, dialog.dataset).then(commits => {
    if (shown !== person) return;
    list.replaceChildren(...commits.map(commitRow));
    renderRelativeTimes(list);
    note.textContent = commits.length === LISTED ? `These are the newest ${LISTED}.`
      : commits.length ? '' : 'No commits found on GitHub for this period.';
  }).catch(() => {
    if (shown !== person) return;
    list.replaceChildren();
    note.textContent = 'Couldn’t load the commits from GitHub. Try “All commits”.';
  }).finally(() => { if (shown === person) list.removeAttribute('aria-busy'); });
}

function fill(dialog: HTMLDialogElement, person: Person): void {
  const part = <T extends HTMLElement>(name: string): T => dialog.querySelector<T>(`[data-person-${name}]`)!;
  const avatar = part('avatar');
  if (person.avatar) {
    const image = element('img');
    image.referrerPolicy = 'no-referrer';
    image.alt = '';
    image.src = person.avatar;
    avatar.replaceChildren(image);
  } else avatar.replaceChildren(element('span', '', person.name.slice(0, 1).toUpperCase()));
  if (person.status) avatar.append(element('span', `support-dot support-dot--${person.status}`));

  part('name').textContent = person.name;
  const handle = part('handle');
  handle.textContent = person.handle ?? '';
  handle.hidden = !person.handle || person.handle.slice(1) === person.name;

  part('facts').replaceChildren(...person.facts.map(([label, value]) => {
    const fact = element('div', 'info-row');
    fact.append(element('dt', '', label), element('dd', '', value));
    return fact;
  }));

  const profile = part<HTMLAnchorElement>('profile'), history = part<HTMLAnchorElement>('history');
  profile.hidden = !person.url;
  if (person.url) profile.href = person.url;
  const { repository, branch, since, until } = dialog.dataset;
  history.hidden = !(person.login && person.commits && repository);
  if (!history.hidden) {
    // The slash after the branch keeps GitHub from reading a name with a slash as a path.
    const address = new URL(`https://github.com/${repository}/commits/${encodeURIComponent(branch || 'HEAD')}/`);
    for (const [name, value] of Object.entries({ author: person.login, since, until })) if (value) address.searchParams.set(name, value);
    history.href = address.href;
  }
  profile.parentElement!.hidden = profile.hidden && history.hidden;
}

document.addEventListener('click', event => {
  const face = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-person]') : null;
  const dialog = document.getElementById('person-sheet');
  // A new tab is still a click away.
  if (!face || !(dialog instanceof HTMLDialogElement) || event.ctrlKey || event.metaKey || event.shiftKey) return;
  // The Discord server design has a profile of its own.
  if (event.defaultPrevented) return;
  event.preventDefault();
  const person = JSON.parse(face.dataset.person!) as Person;
  shown = person;
  fill(dialog, person);
  listCommits(dialog, person);
  openDialog(dialog);
});
