/** A fresh tagline, three places to start and other books on the shelf, on every visit to Home. */
import { comparisonQuery } from '../core/comparison-query.js';
import { another, random, shuffled } from '../core/random.js';
import { stockShelf, type ShelfBook } from './home-shelf.js';

interface Repository extends ShelfBook { repo: string; packages: boolean }

const linksIn = (template: HTMLTemplateElement | null): HTMLAnchorElement[] => [...template?.content.querySelectorAll('a') ?? []];

/** One page of one repository: its overview, or a tab. */
function repositoryLink({ repo, href, packages }: Repository): HTMLAnchorElement | undefined {
  const tabs = linksIn(document.querySelector('template[data-home-repository]'));
  const link = random(packages ? tabs : tabs.filter(tab => tab.getAttribute('href') !== '/packages'))?.cloneNode(true) as HTMLAnchorElement | undefined;
  if (!link) return undefined;
  link.href = href + link.getAttribute('href');
  link.querySelector('[data-home-name]')!.textContent = repo;
  return link;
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
  stockShelf(repositories);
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
