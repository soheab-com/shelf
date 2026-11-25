import type { SimpleIcon } from 'simple-icons';
import {
  siC, siCplusplus, siCrystal, siDart, siDotnet, siElixir, siFsharp, siGnubash, siGo,
  siHaxe, siJavascript, siJulia, siKotlin, siLua, siNim, siOpenjdk, siPhp,
  siPython, siRuby, siRust, siScala, siSwift, siTypescript, siZig,
} from 'simple-icons';

import search from 'lucide-static/icons/search.svg';
import sliders from 'lucide-static/icons/sliders-horizontal.svg';
import refresh from 'lucide-static/icons/refresh-cw.svg';
import plus from 'lucide-static/icons/plus.svg';
import close from 'lucide-static/icons/x.svg';
import filter from 'lucide-static/icons/list-filter.svg';
import star from 'lucide-static/icons/star.svg';
import fork from 'lucide-static/icons/git-fork.svg';
import calendar from 'lucide-static/icons/calendar.svg';
import boxes from 'lucide-static/icons/boxes.svg';
import code from 'lucide-static/icons/code-xml.svg';

import bookOpen from 'lucide-static/icons/book-open.svg';
import packageIcon from 'lucide-static/icons/package.svg';
import blocks from 'lucide-static/icons/blocks.svg';
import circleDot from 'lucide-static/icons/circle-dot.svg';
import pullRequest from 'lucide-static/icons/git-pull-request.svg';
import pencil from 'lucide-static/icons/pencil.svg';

import issueOpened from '@primer/octicons/build/svg/issue-opened-16.svg';
import issueClosed from '@primer/octicons/build/svg/issue-closed-16.svg';
import pullOpened from '@primer/octicons/build/svg/git-pull-request-16.svg';
import pullClosed from '@primer/octicons/build/svg/git-pull-request-closed-16.svg';
import pullMerged from '@primer/octicons/build/svg/git-merge-16.svg';
import pullDraft from '@primer/octicons/build/svg/git-pull-request-draft-16.svg';

const icons: Record<string, string> = {
  'issue-open': issueOpened, 'issue-closed': issueClosed,
  'pull-open': pullOpened, 'pull-closed': pullClosed,
  'pull-merged': pullMerged, 'pull-draft': pullDraft,
  'book-open': bookOpen, package: packageIcon, blocks, 'circle-dot': circleDot,
  'git-pull-request': pullRequest, pencil,
  search, star, calendar, boxes, 'git-fork': fork, 'sliders-horizontal': sliders, 'refresh-cw': refresh, plus, x: close, 'list-filter': filter,
};
const languages: Record<string, SimpleIcon> = {
  c: siC, 'c++': siCplusplus, 'c#': siDotnet, 'f#': siFsharp, crystal: siCrystal, dart: siDart,
  elixir: siElixir, go: siGo, haxe: siHaxe, java: siOpenjdk, javascript: siJavascript,
  julia: siJulia, kotlin: siKotlin, lua: siLua, nim: siNim, php: siPhp, python: siPython,
  ruby: siRuby, rust: siRust, scala: siScala, shell: siGnubash, swift: siSwift,
  typescript: siTypescript, zig: siZig,
};

export function renderIcons(root: ParentNode = document): void {
  for (const slot of root.querySelectorAll<HTMLElement>('[data-icon], [data-language-icon]')) {
    const language = slot.dataset.languageIcon;
    const brand = language && languages[language.toLowerCase()];
    slot.innerHTML = language ? (brand ? brand.svg : code) : icons[slot.dataset.icon ?? ''] ?? '';
    slot.setAttribute('aria-hidden', 'true');
  }
}
