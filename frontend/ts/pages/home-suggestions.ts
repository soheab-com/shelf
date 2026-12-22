/** A fresh tagline, three places to start and other books on the shelf, on every visit to Home. */
import { comparisonQuery } from '../core/comparison-query.js';

interface Repository { repo: string; href: string; packages: boolean; name: string; language: string; stars: number }

const random = <T>(items: readonly T[]): T | undefined => items[Math.floor(Math.random() * items.length)];
const linksIn = (template: HTMLTemplateElement | null): HTMLAnchorElement[] => [...template?.content.querySelectorAll('a') ?? []];

function shuffled<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/** Any of these, but not the same one as last time in this tab. */
function another<T>(items: T[], storageKey: string, nameOf: (item: T) => string): T | undefined {
  let previous: string | null = null;
  try { previous = sessionStorage.getItem(storageKey); } catch { /* Without storage it can repeat. */ }
  const pick = random(items.length > 1 ? items.filter(item => nameOf(item) !== previous) : items);
  try { if (pick) sessionStorage.setItem(storageKey, nameOf(pick)); } catch { /* Idem. */ }
  return pick;
}

/** One page of one repository: its overview, or a tab. */
function repositoryLink({ repo, href, packages }: Repository): HTMLAnchorElement | undefined {
  const tabs = linksIn(document.querySelector('template[data-home-repository]'));
  const link = random(packages ? tabs : tabs.filter(tab => tab.getAttribute('href') !== '/packages'))?.cloneNode(true) as HTMLAnchorElement | undefined;
  if (!link) return undefined;
  link.href = href + link.getAttribute('href');
  link.querySelector('[data-home-name]')!.textContent = repo;
  return link;
}

/** The books keep their places; which library each one is changes. */
function fillShelf(repositories: Repository[]): void {
  // Some repositories share a name, and two of the same book look like a mistake.
  const chosen = shuffled([...new Map(shuffled([...repositories]).map(item => [item.name, item])).values()]);
  document.querySelectorAll<HTMLAnchorElement>('.book-row > .book').forEach((book, i) => {
    if (!chosen[i]) { book.remove(); return; }
    const { name, href, language, stars } = chosen[i];
    book.href = href;
    book.dataset.language = language.toLowerCase();
    book.dataset.tip = language ? `${name}, ${language}` : name;
    book.style.setProperty('--letters', `${name.length}`);
    book.style.setProperty('--digits', `${`${stars}`.length}`);
    book.firstElementChild!.textContent = name;
  });
}

export function suggest(): void {
  const tagline = document.querySelector<HTMLElement>('[data-home-tagline]');
  const pills = document.querySelector('[data-home-pills]');
  if (!tagline || !pills || tagline.hasAttribute('data-chosen')) return;
  const topics = [...document.querySelectorAll<HTMLTemplateElement>('template[data-home-topic]')];
  const topic = another(topics, 'shelf-home-topic', ({ dataset }) => dataset.homeTopic!);
  if (!topic) return;
  tagline.textContent = topic.dataset.homeTopic!;
  tagline.setAttribute('data-chosen', '');

  const repositories: Repository[] = JSON.parse(document.querySelector('[data-home-repositories]')?.textContent || '[]');
  fillShelf(repositories);
  const repository = another(repositories, 'shelf-home-repository', ({ repo }) => repo);
  // One that goes with the tagline, one repository, and the rest from the other topics.
  const links = [random(linksIn(topic)), repository && repositoryLink(repository)].filter(link => link !== undefined);
  for (const link of shuffled(topics.filter(other => other !== topic).flatMap(linksIn))) {
    if (links.length > 2) break;
    if (!links.some(chosen => chosen.getAttribute('href') === link.getAttribute('href'))) links.push(link);
  }
  pills.replaceChildren(...shuffled(links).map(link => link.cloneNode(true)));

  // The comparison starts with two repositories filled in.
  const other = random(repositories.filter(({ repo }) => repo !== repository?.repo));
  const compare = pills.querySelector<HTMLAnchorElement>('[data-home-compare-pill]');
  if (compare && repository && other) compare.search = comparisonQuery([repository.repo, other.repo]);
}
