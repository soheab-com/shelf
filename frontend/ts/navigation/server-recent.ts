/** The Discord server design: above a list, the repositories in it that you opened last. */
import { onPage } from '../core/page.js';
import { sameRepository } from '../pages/compare-selection.js';
import { viewed, type Viewed } from '../pages/viewed.js';

/** As many buttons as Discord allows in a row. */
const LIMIT = 5;

function button({ repo, avatar }: Viewed, home: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.className = 'button';
  link.href = `${home}/${repo}`;
  link.title = repo;
  if (avatar) link.append(Object.assign(new Image(20, 20), { alt: '', referrerPolicy: 'no-referrer', src: avatar }));
  link.append(repo.split('/')[1]);
  return link;
}

function fill(): void {
  const section = document.querySelector<HTMLElement>('[data-server-recents]');
  const popular = document.querySelector<HTMLAnchorElement>('[data-server-popular] a');
  if (!section || !popular) return;
  const { serverRecents: topic, language } = section.dataset;
  const listed = [...document.querySelectorAll<HTMLElement>('main [data-card-menu]')].map(menu => menu.dataset.repository!);
  // What was opened before topics were kept only counts when this page has it.
  const belongs = (each: Viewed): boolean => !topic
    || (language ? each.language?.toLowerCase() === language.toLowerCase()
      : each.topic ? each.topic === topic : listed.some(repo => sameRepository(repo, each.repo)));
  const recent = document.documentElement.dataset.serverRecent === 'off' ? [] : viewed().filter(belongs).slice(0, LIMIT);
  const home = popular.pathname.split('/').slice(0, -2).join('/');
  section.querySelector('div')!.replaceChildren(...recent.map(each => button(each, home)));
  section.hidden = !recent.length;
}

onPage(fill);
document.addEventListener('shelf:viewed', fill);
new MutationObserver(fill).observe(document.documentElement, { attributeFilter: ['data-server-recent'] });
