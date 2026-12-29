/** The Discord server design: the rail, the names and your corner stay in the page while the channel beside them changes. */
import { notify } from '../components/message.js';
import { placeBeside } from '../components/place.js';
import { presentSheet } from '../components/snap-sheet.js';
import { onPage } from '../core/page.js';
import { sameRepository, selected, toggleSelection } from '../pages/compare-selection.js';
import { updateMembers } from './server-members.js';
import { viewed, type Viewed } from '../pages/viewed.js';

const FRAME = '[data-server-frame]', ITEM = '.server-rail__item', LIMIT = 12;

const root = document.documentElement;
const rail = document.querySelector<HTMLElement>(`${FRAME} .server-rail`);
const popular = [...rail?.querySelectorAll<HTMLElement>('[data-server-popular]') ?? []];

const linkOf = (item: Element | null | undefined): HTMLAnchorElement | null | undefined => item?.querySelector<HTMLAnchorElement>(ITEM);
const repoOf = (item: Element): string => decodeURIComponent(linkOf(item)!.pathname.split('/').slice(-2).join('/'));

function recentItem({ repo, avatar }: Viewed): HTMLElement | undefined {
  const known = popular.find(item => sameRepository(repoOf(item), repo));
  if (known || !popular.length) return known;
  const item = popular[0].cloneNode(true) as HTMLElement;
  const link = linkOf(item)!, name = repo.split('/')[1];
  link.href = linkOf(popular[0])!.pathname.split('/').slice(0, -2).concat(repo).join('/');
  link.title = name;
  link.setAttribute('aria-label', name);
  link.removeAttribute('aria-current');
  const face = document.createElement(avatar ? 'img' : 'span');
  if (face instanceof HTMLImageElement) Object.assign(face, { alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer', src: avatar });
  else face.textContent = name.slice(0, 2);
  link.replaceChildren(face);
  return item;
}

/** What you opened last, then the popular ones. A library that is already there keeps its place while you look around. */
function fillRail(): void {
  if (!rail) return;
  const list = rail.querySelector('ul')!, home = list.firstElementChild!;
  const here = rail.querySelector(`li:not(:first-child):has(> ${ITEM}[aria-current])`);
  const recent = root.dataset.serverRecent === 'off' ? [] : viewed().map(recentItem).filter(item => item !== undefined);
  const items = [...new Set([...recent, ...popular])];
  const shown = items.slice(0, LIMIT);
  if (here && !shown.some(item => sameRepository(repoOf(item), repoOf(here)))) shown.unshift(here as HTMLElement);
  for (const item of list.querySelectorAll('[data-server-popular], [data-server-guest]')) item.remove();
  home.after(...shown);
  if (here) markCurrent(linkOf(here)!.pathname);
  rail.dataset.ready = '';
}

function markCurrent(path: string | undefined): void {
  for (const item of rail!.querySelectorAll<HTMLAnchorElement>(ITEM)) {
    if (item.pathname.toLowerCase() === path?.toLowerCase() && !item.search) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
    // For the line beside it: Safari doesn't always notice a change inside `:has()`.
    item.closest('li')!.toggleAttribute('data-here', item.hasAttribute('aria-current'));
  }
}

/** Takes over what the next page says: which library you're in, and whose channels the list has. */
export function updateServerFrame(next: Document): void {
  document.body.dataset.place = next.body.dataset.place ?? '';
  // Between the tabs of a library the page stays, but another of its bots posts.
  const posted = next.querySelector('main > .server-msg');
  if (posted) document.querySelector('main > .server-msg')?.replaceWith(document.importNode(posted, true));
  const shown = document.querySelector(FRAME), wanted = next.querySelector(FRAME);
  if (!shown || !wanted || !rail) return;
  const name = wanted.querySelector('[data-server-name]')!.textContent;
  for (const each of shown.querySelectorAll('[data-server-name]')) each.textContent = name;
  // You can sign in or out in between.
  const you = shown.querySelector('[data-server-you]')!, nextYou = wanted.querySelector('[data-server-you]')!;
  if (you.textContent !== nextYou.textContent) you.replaceWith(nextYou);
  updateMembers(wanted);
  const current = wanted.querySelector<HTMLAnchorElement>(`${ITEM}[aria-current]`);
  const path = current ? new URL(current.getAttribute('href')!, location.href).pathname : undefined;
  const known = [...rail.querySelectorAll<HTMLAnchorElement>(ITEM)].some(item => item.pathname.toLowerCase() === path?.toLowerCase());
  if (current && !known) {
    const items = rail.querySelectorAll('[data-server-popular], [data-server-guest]');
    if (items.length >= LIMIT) items[items.length - 1].remove();
    rail.querySelector('li')!.after(current.closest('li')!);
  }
  markCurrent(path);
}

fillRail();
document.addEventListener('shelf:viewed', fillRail);
new MutationObserver(fillRail).observe(root, { attributeFilter: ['data-server-recent'] });

const clock = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const day = new Intl.DateTimeFormat(undefined, { dateStyle: 'long' });
const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'short', timeStyle: 'short' });

/** "Today at 12:28", as over a message. */
function messageTime(sent: Date): string {
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(sent).setHours(0, 0, 0, 0)) / 864e5);
  return days === 0 ? clock.format(sent) : days === 1 ? `Yesterday at ${clock.format(sent)}` : date.format(sent);
}

onPage(signal => {
  for (const time of document.querySelectorAll<HTMLTimeElement>('[data-message-time]')) time.textContent = messageTime(new Date(time.dateTime));

  for (const time of document.querySelectorAll<HTMLTimeElement>('[data-message-day]')) time.textContent = day.format(new Date(time.dateTime));

  // More choices than a row of buttons holds go in a select.
  for (const row of document.querySelectorAll<HTMLElement>('main .subfilters')) {
    const links = [...row.querySelectorAll<HTMLAnchorElement>('a[href]')];
    if (links.length < 6 || row.nextElementSibling?.matches('.server-select')) continue;
    const label = document.createElement('label'), select = document.createElement('select');
    label.className = 'server-select';
    select.setAttribute('aria-label', row.getAttribute('aria-label') ?? 'Choose');
    for (const link of links) select.add(new Option(link.textContent!.replace(/\s+/g, ' ').trim(), link.href, false, link.matches('.current, [aria-current]')));
    select.addEventListener('change', () => links[select.selectedIndex].click(), { signal });
    label.append(select);
    row.after(label);
  }

  // A form opens as a modal, right away when it came back with an error.
  for (const opener of document.querySelectorAll<HTMLButtonElement>('[data-server-open]')) {
    const panel = opener.nextElementSibling as HTMLElement;
    const open = (): void => { const close = presentSheet(panel, panel.dataset.serverForm!, signal, () => {}, { initial: 'full', outside: true }); panel.closest('form')?.addEventListener('submit', close, { once: true, signal }); };
    opener.addEventListener('click', open, { signal });
    if (root.dataset.style === 'server' && panel.querySelector('[role=alert]')) open();
  }

  // A longer text is asked for in a modal.
  const describe = document.querySelector<HTMLDetailsElement>('.shelf-home__intent');
  const form = describe?.querySelector('form');
  describe?.querySelector('summary')!.addEventListener('click', event => {
    if (root.dataset.style !== 'server' || !form) return;
    event.preventDefault();
    const close = presentSheet(form, 'Search by description', signal, () => {}, { initial: 'full', outside: true });
    form.addEventListener('submit', close, { once: true, signal });
    form.querySelector('textarea')?.focus();
  }, { signal });
});

// On a phone the lists are a screen of their own. Another server keeps them open, a channel closes them.
const lists = document.querySelector<HTMLElement>('[data-server-list]');
function showLists(open: boolean): void {
  root.toggleAttribute('data-server-lists', open);
  lists?.setAttribute('aria-expanded', String(open));
}
lists?.addEventListener('click', () => {
  showLists(true);
  rail?.querySelector<HTMLElement>(`${ITEM}[aria-current]`)?.focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (event.target instanceof Element && root.hasAttribute('data-server-lists') && event.target.closest('a[href]') && !event.target.closest('.server-rail')) showLists(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !root.hasAttribute('data-server-lists')) return;
  showLists(false);
  lists?.focus();
});
onPage(() => {
  const inside = document.body.dataset.place === 'library';
  const label = document.querySelector(inside ? 'main .section-tabs:not(.section-tabs--activity) a[aria-current] [data-navbar-label]' : '.catalog-floating-navigation a[aria-current=page] [data-navbar-label]')
    ?? (inside ? null : document.querySelector('main .site-header__title'));
  const name = document.querySelector('.server-name [data-server-name]')?.textContent ?? '';
  const kind = document.querySelector<HTMLElement>('[data-server-kind]');
  if (kind) kind.dataset.kind = document.querySelector('main > .news-page') ? 'announcements' : document.querySelector('main.catalog-home') && !document.querySelector('.catalog-floating-navigation [aria-current][data-catalog-destination=languages]') ? 'forum' : '';
  const channel = document.querySelector('[data-server-channel]');
  if (channel) channel.textContent = label?.firstChild?.textContent?.trim() || (document.body.dataset.place === 'home' ? 'Home' : name);
});

// One Overflow Menu for every library in a list.
let menuOf: { repository: string; name: string; home: string; favorite: HTMLButtonElement | null } | undefined;

function openMenu(menu: HTMLElement, button: HTMLElement): void {
  const card = button.closest('.library-card')!, title = card.querySelector<HTMLAnchorElement>('.card-title')!;
  const repository = button.dataset.repository!;
  menuOf = { repository, name: title.textContent!, home: title.href, favorite: card.querySelector<HTMLButtonElement>('.favorite-toggle') };
  for (const link of menu.querySelectorAll<HTMLAnchorElement>('a')) {
    link.href = link.dataset.menu === 'github' ? `https://github.com/${repository}` : `${title.href}/${link.dataset.menu}`;
  }
  const item = (name: string): HTMLElement => menu.querySelector<HTMLElement>(`[data-menu-do=${name}]`)!;
  item('compare').firstElementChild!.textContent = selected().some(repo => sameRepository(repo, repository)) ? 'Remove from comparison' : 'Add to comparison';
  item('favorite').hidden = !menuOf.favorite;
  item('favorite').firstElementChild!.textContent = menuOf.favorite?.value === 'remove' ? 'Remove from favorites' : 'Add to favorites';
  item('share').hidden = !navigator.share;
  menu.showPopover();
  placeBeside(menu, button);
}

async function choose(action: string): Promise<void> {
  if (!menuOf) return;
  const { repository, name, home, favorite } = menuOf;
  if (action === 'compare') {
    const message = toggleSelection(repository);
    const { href } = document.querySelector<HTMLAnchorElement>('[data-compare-pending]')!;
    notify(message, selected().length ? { href, text: 'Open Compare' } : undefined);
  } else if (action === 'favorite') favorite?.click();
  // Closing the phone's own share menu again rejects this.
  else if (action === 'share') await navigator.share({ title: name, url: home }).catch(() => {});
  else {
    try {
      await navigator.clipboard.writeText(home);
      notify('Link copied.');
    } catch { notify('Your browser didn’t let Shelf copy the link.'); }
  }
}

document.addEventListener('click', event => {
  const menu = document.getElementById('server-menu');
  if (!menu || !(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLElement>('[data-card-menu]');
  if (button) openMenu(menu, button);
  const item = menu.contains(event.target) ? event.target.closest<HTMLElement>('a, button') : null;
  if (!item) return;
  menu.hidePopover();
  if (item.dataset.menuDo) void choose(item.dataset.menuDo);
});
addEventListener('scroll', () => document.querySelector<HTMLElement>('#server-menu:popover-open')?.hidePopover(), { passive: true });
