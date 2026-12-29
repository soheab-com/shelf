/** The Discord server design: who is in this server, and the profile that every name and face opens. */
import { dominantColor } from '../components/dominant-color.js';
import { commitRow, commitsOf } from '../components/person-sheet.js';
import { saveChoice } from '../core/choices.js';
import { onPage } from '../core/page.js';
import { renderRelativeTimes } from '../core/time.js';

interface Member {
  name: string; login?: string; handle?: string; avatar?: string; url?: string; about?: string; since?: string;
  app?: boolean; shelf?: boolean; icon?: string; commits?: number; status?: string;
  roles?: [name: string, tone: string][];
  facts: [string, string][];
  links?: [label: string, url: string][];
  libraries?: { name: string; url: string; avatar: string }[];
  library_count?: number;
}

const KEY = 'catalog-server-members', COMMITS = 3;
/** Beside the channel from here; on anything narrower the list slides over it. */
const beside = matchMedia('(min-width: 1100px)');
const root = document.documentElement;
const panel = document.querySelector<HTMLElement>('aside[data-server-members]');
const list = panel?.querySelector<HTMLElement>('[data-members-list]');
const toggle = document.querySelector<HTMLElement>('[data-members-toggle]');
const profile = document.getElementById('server-person');
const answers = new Map<string, Promise<string>>();
let shown: Member | undefined;

const ours = (): boolean => root.dataset.style === 'server';
const chat = (): boolean => !['settings', 'admin'].includes(document.body.dataset.place ?? '');
const isOpen = (): boolean => beside.matches ? root.dataset.serverMembers !== 'off' : root.hasAttribute('data-members-open');
const say = (): void => toggle?.setAttribute('aria-expanded', String(isOpen()));

function ask(src: string): Promise<string> {
  let answer = answers.get(src);
  if (!answer) {
    answer = fetch(src).then(response => {
      if (!response.ok) throw new Error(`The members answered ${response.status}`);
      return response.text();
    });
    // Another try is welcome after a failure.
    answer.catch(() => answers.delete(src));
    answers.set(src, answer);
  }
  return answer;
}

/** A library's members, when they aren't in the list yet. */
async function load(): Promise<void> {
  const src = panel?.dataset.src;
  if (!list || !src || !ours() || !chat() || list.dataset.of === src) return;
  try {
    const html = await ask(src);
    if (panel.dataset.src !== src || list.dataset.of === src) return;
    list.innerHTML = html;
    list.dataset.of = src;
    panel.scrollTop = 0;
  } catch {
    if (panel.dataset.src === src) list.textContent = 'Couldn’t load the members.';
  }
}

/** Takes over whose members the next page has. */
export function updateMembers(next: Element): void {
  const wanted = next.querySelector<HTMLElement>('aside[data-server-members]');
  if (!panel || !list || !wanted) return;
  root.removeAttribute('data-members-open');
  if (panel.dataset.src === wanted.dataset.src && wanted.dataset.src) return;
  if (wanted.dataset.src) panel.dataset.src = wanted.dataset.src;
  else delete panel.dataset.src;
  delete list.dataset.of;
  list.replaceChildren(...wanted.querySelector('[data-members-list]')!.childNodes);
}

const make = <K extends keyof HTMLElementTagNameMap>(name: K, text = ''): HTMLElementTagNameMap[K] => {
  const made = document.createElement(name);
  made.textContent = text;
  return made;
};
const picture = (src: string): HTMLImageElement => Object.assign(document.createElement('img'), { alt: '', referrerPolicy: 'no-referrer', src });

/** The band over a profile has the color of its picture. */
function paint(card: HTMLElement, face: HTMLElement): void {
  const image = face.querySelector('img');
  // A sign or a letter has its own ground.
  if (!image) { card.style.setProperty('--banner', getComputedStyle(face).backgroundColor); return; }
  const { src } = image;
  card.style.removeProperty('--banner');
  dominantColor(src).then(color => { if (face.querySelector('img')?.src === src) card.style.setProperty('--banner', color); }).catch(() => {});
}

function fill(member: Member): void {
  const part = <T extends HTMLElement>(name: string): T => profile!.querySelector<T>(`[data-part=${name}]`)!;
  const face = part('face');
  const tone = member.roles?.at(-1)?.[1] ?? '';
  face.dataset.tone = member.icon ? tone : '';
  face.replaceChildren(member.avatar ? picture(member.avatar) : member.icon ? '' : member.name.slice(0, 1).toUpperCase());
  if (member.shelf) face.querySelector('img')?.setAttribute('data-logo', '');
  if (member.icon) {
    const icon = make('span');
    icon.dataset.icon = member.icon;
    // `drawings.ts` puts this design's icon in its place.
    icon.append(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
    face.append(icon);
  }
  part('name').textContent = member.name;
  part('app').hidden = !member.app;
  part('handle').textContent = member.handle || member.name;
  part('about').textContent = member.about ?? '';
  part('about').hidden = !member.about;

  part('links').hidden = !member.links?.length;
  part('links').replaceChildren(...(member.links ?? []).map(([label, url]) => {
    const item = make('li'), link = make('a', label.includes('/') ? url.replace('https://', '') : label);
    link.href = url;
    link.rel = 'noopener';
    item.append(link);
    return item;
  }));

  const roles = part('roles');
  roles.hidden = !member.roles?.length;
  roles.replaceChildren(...(member.roles ?? []).map(([name, tone]) => {
    const role = make('li', name);
    role.dataset.tone = tone;
    return role;
  }));
  profile!.dataset.tone = member.icon ? tone : member.roles?.[0]?.[1] ?? '';

  const facts = [...member.since ? [['Member Since', member.since]] : [], ...member.facts];
  part('facts').hidden = !facts.length;
  part('facts').replaceChildren(...facts.map(([label, value]) => {
    const fact = make('div');
    fact.append(make('dt', label), make('dd', value));
    return fact;
  }));

  const libraries = part('libraries'), count = member.library_count ?? 0;
  libraries.hidden = !count;
  libraries.querySelector('h3')!.textContent = `Also in ${count} ${count === 1 ? 'library' : 'libraries'}`;
  libraries.querySelector('ul')!.replaceChildren(...(member.libraries ?? []).map(({ name, url, avatar }) => {
    const item = make('li'), link = make('a');
    link.href = url;
    link.title = name;
    link.setAttribute('aria-label', name);
    link.append(avatar ? picture(avatar) : name.slice(0, 2));
    item.append(link);
    return item;
  }));

  const link = part<HTMLAnchorElement>('profile'), history = part<HTMLAnchorElement>('history');
  link.hidden = !member.url;
  link.textContent = member.shelf ? 'Source code' : member.app ? 'On GitHub' : 'GitHub profile';
  if (member.url) link.href = member.url;
  const { repository, branch, since, until } = (list?.firstElementChild as HTMLElement | null)?.dataset ?? {};
  history.hidden = !(member.login && member.commits && repository);
  if (!history.hidden) {
    const address = new URL(`https://github.com/${repository}/commits/${encodeURIComponent(branch || 'HEAD')}/`);
    for (const [name, value] of Object.entries({ author: member.login, since, until })) if (value) address.searchParams.set(name, value);
    history.href = address.href;
  }
  link.parentElement!.hidden = link.hidden && history.hidden;

  // What someone did last comes from GitHub, asked by the visitor's own browser and only now.
  const section = part('commits'), rows = section.querySelector('ul')!, note = section.querySelector('p')!;
  section.hidden = history.hidden;
  note.textContent = '';
  rows.replaceChildren();
  if (section.hidden) return;
  for (let i = Math.min(member.commits!, COMMITS); i > 0; i--) rows.append(Object.assign(make('li'), { className: 'commit-list__waiting' }));
  commitsOf(member.login!, { repository, branch, since, until }).then(commits => {
    if (shown !== member) return;
    rows.replaceChildren(...commits.slice(0, COMMITS).map(commitRow));
    renderRelativeTimes(rows);
    if (!commits.length) section.hidden = true;
  }).catch(() => {
    if (shown !== member) return;
    rows.replaceChildren();
    note.textContent = 'Couldn’t load the commits from GitHub.';
  });
}

/** Beside who was chosen, inside the window. A phone has it in the middle. */
function place(owner: Element): void {
  const box = owner.getBoundingClientRect(), { offsetWidth: width, offsetHeight: height } = profile!;
  const left = box.left > innerWidth / 2 ? box.left - width - 12 : box.right + 12;
  profile!.style.setProperty('--x', `${Math.max(8, Math.min(left, innerWidth - width - 8))}px`);
  profile!.style.setProperty('--y', `${Math.max(8, Math.min(box.top, innerHeight - height - 8))}px`);
}

function openProfile(member: Member, owner: HTMLElement): void {
  if (!profile) return;
  if (profile.matches(':popover-open')) profile.hidePopover();
  shown = member;
  // What is behind an open dialog can't be used, so the profile goes along into it.
  const home = owner.closest('dialog') ?? panel!.parentElement!;
  if (profile.parentElement !== home) home.append(profile);
  fill(member);
  profile.showPopover();
  // After `drawings.ts` has put this design's logo in.
  queueMicrotask(() => paint(profile, profile.querySelector<HTMLElement>('[data-part=face]')!));
  place(owner);
}
new ResizeObserver(() => {
  // It grows when the commits arrive.
  if (!profile?.matches(':popover-open')) return;
  const top = parseFloat(profile.style.getPropertyValue('--y')), room = innerHeight - profile.offsetHeight - 8;
  if (top > room) profile.style.setProperty('--y', `${Math.max(8, room)}px`);
}).observe(profile ?? document.body);

const listed = (login: string): Member | undefined => {
  const row = login ? list?.querySelector<HTMLElement>(`[data-login="${CSS.escape(login.toLowerCase().replace(/\[bot\]$/, ''))}"], [data-login="${CSS.escape(login.toLowerCase().replace(/\[bot\]$/, '') + '[bot]')}"]`) : null;
  return row ? JSON.parse(row.dataset.member!) as Member : undefined;
};

/** Who a name or face on the page is. */
function memberOf(element: HTMLElement): Member | undefined {
  const { member, person, user } = element.dataset;
  if (member) return JSON.parse(member) as Member;
  if (person) {
    const known = JSON.parse(person) as Member;
    return listed(known.login ?? '') ?? { ...known, handle: known.handle?.replace(/^@/, '') };
  }
  if (user) return listed(user) ?? { name: user, login: user, handle: user, facts: [], url: `https://github.com/${user}`, avatar: `https://avatars.githubusercontent.com/${user}?size=96` };
  return undefined;
}

// Before the listeners of the page, which show the same people their own way in the other designs.
document.addEventListener('click', event => {
  if (!ours() || !(event.target instanceof Element) || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest('#server-person a')) {
    profile!.hidePopover();
    return;
  }
  // Everyone behind a library is in the member list already.
  if (event.target.closest('[data-dialog-open=people-roster]')) {
    event.preventDefault();
    event.stopPropagation();
    showEveryone();
    return;
  }
  const element = event.target.closest<HTMLElement>('[data-member], [data-person], [data-user]');
  const member = element && memberOf(element);
  if (!member) return;
  event.preventDefault();
  openProfile(member, element);
}, true);

function setOpen(open: boolean): void {
  if (beside.matches) {
    saveChoice(KEY, open ? 'on' : 'off');
    if (open) delete root.dataset.serverMembers;
    else root.dataset.serverMembers = 'off';
  } else root.toggleAttribute('data-members-open', open);
  say();
  if (open) void load();
}
// Your own, over your corner.
document.addEventListener('beforetoggle', event => {
  if (event.target instanceof HTMLElement && event.target.id === 'server-profile') paint(event.target, event.target.querySelector<HTMLElement>('.server-you__face')!);
}, true);
toggle?.addEventListener('click', () => setOpen(!isOpen()));

function showEveryone(): void {
  if (!isOpen()) setOpen(true);
  void load().then(() => {
    panel!.scrollTo({ top: 0 });
    // A frame later, because what is still away can't have the focus.
    requestAnimationFrame(() => requestAnimationFrame(() =>
      list!.querySelector<HTMLElement>('.server-member')?.focus({ preventScroll: true, focusVisible: true } as FocusOptions)));
  });
}
const closePanel = (): void => {
  if (!root.hasAttribute('data-members-open')) return;
  root.removeAttribute('data-members-open');
  say();
  toggle?.focus({ preventScroll: true });
};
panel?.querySelector('[data-members-close]')!.addEventListener('click', closePanel);
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !profile?.matches(':popover-open')) closePanel(); });
beside.addEventListener('change', say);
new MutationObserver(() => { say(); void load(); }).observe(root, { attributeFilter: ['data-style', 'data-server-members'] });

onPage(() => {
  say();
  // Names in the page need the list too, so it is asked for even when it is away.
  void load();
});
