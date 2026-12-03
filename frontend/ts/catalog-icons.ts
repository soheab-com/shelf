import type { SimpleIcon } from 'simple-icons';
import {
  siC, siCplusplus, siCrystal, siDart, siDiscord, siDotnet, siElixir, siFsharp, siGnubash, siGo,
  siHaxe, siJavascript, siJulia, siKotlin, siLua, siNim, siOpenjdk, siPhp,
  siPython, siRuby, siRust, siScala, siSwift, siTypescript, siZig,
} from 'simple-icons';

import search from 'lucide-static/icons/search.svg';
import sliders from 'lucide-static/icons/sliders-horizontal.svg';
import refresh from 'lucide-static/icons/refresh-cw.svg';
import plus from 'lucide-static/icons/plus.svg';
import close from 'lucide-static/icons/x.svg';
import check from 'lucide-static/icons/check.svg';
import minus from 'lucide-static/icons/minus.svg';
import triangleAlert from 'lucide-static/icons/triangle-alert.svg';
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
import layoutGrid from 'lucide-static/icons/layout-grid.svg';
import library from 'lucide-static/icons/library.svg';
import monitor from 'lucide-static/icons/monitor.svg';
import sun from 'lucide-static/icons/sun.svg';
import moon from 'lucide-static/icons/moon.svg';
import palette from 'lucide-static/icons/palette.svg';
import user from 'lucide-static/icons/user.svg';
import shield from 'lucide-static/icons/shield.svg';
import inbox from 'lucide-static/icons/inbox.svg';
import wrench from 'lucide-static/icons/wrench.svg';
import chevronRight from 'lucide-static/icons/chevron-right.svg';
import messagePlus from 'lucide-static/icons/message-square-plus.svg';
import play from 'lucide-static/icons/play.svg';
import pause from 'lucide-static/icons/pause.svg';
import rotateCcw from 'lucide-static/icons/rotate-ccw.svg';
import chevronsDown from 'lucide-static/icons/chevrons-down.svg';
import chevronsUp from 'lucide-static/icons/chevrons-up.svg';
import house from 'lucide-static/icons/house.svg';
import tag from 'lucide-static/icons/tag.svg';
import arrowUp from 'lucide-static/icons/arrow-up.svg';
import arrowDown from 'lucide-static/icons/arrow-down.svg';
import history from 'lucide-static/icons/history.svg';
import ellipsis from 'lucide-static/icons/ellipsis.svg';
import chevronLeft from 'lucide-static/icons/chevron-left.svg';
import arrowRight from 'lucide-static/icons/arrow-right.svg';
import arrowLeft from 'lucide-static/icons/arrow-left.svg';
import externalLink from 'lucide-static/icons/external-link.svg';
import github from '@primer/octicons/build/svg/mark-github-16.svg';
import settings from 'lucide-static/icons/settings.svg';
import commit from 'lucide-static/icons/git-commit-horizontal.svg';
import sparkles from 'lucide-static/icons/sparkles.svg';
import heartPulse from 'lucide-static/icons/heart-pulse.svg';
import calendarClock from 'lucide-static/icons/calendar-clock.svg';
import thumbsUp from 'lucide-static/icons/thumbs-up.svg';
import thumbsDown from 'lucide-static/icons/thumbs-down.svg';
import gauge from 'lucide-static/icons/gauge.svg';
import trendingUp from 'lucide-static/icons/trending-up.svg';
import users from 'lucide-static/icons/users.svg';
import activity from 'lucide-static/icons/activity.svg';
import shieldCheck from 'lucide-static/icons/shield-check.svg';
import newspaper from 'lucide-static/icons/newspaper.svg';
import info from 'lucide-static/icons/info.svg';
import circlePlus from 'lucide-static/icons/circle-plus.svg';
import layers from 'lucide-static/icons/layers.svg';
import imageIcon from 'lucide-static/icons/image.svg';
import shuffle from 'lucide-static/icons/shuffle.svg';
import chartBar from 'lucide-static/icons/chart-bar.svg';
import arrowUpRight from 'lucide-static/icons/arrow-up-right.svg';
import volume2 from 'lucide-static/icons/volume-2.svg';
import badgeCheck from 'lucide-static/icons/badge-check.svg';
import zap from 'lucide-static/icons/zap.svg';
import zoomIn from 'lucide-static/icons/zoom-in.svg';
import zoomOut from 'lucide-static/icons/zoom-out.svg';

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
  'git-pull-request': pullRequest, pencil, settings, 'arrow-left': arrowLeft, 'layout-grid': layoutGrid, library, monitor, sun, moon, palette, user, shield, inbox, wrench, 'chevron-right': chevronRight, 'message-square-plus': messagePlus, play, pause, 'rotate-ccw': rotateCcw, 'arrow-right': arrowRight, 'arrow-up': arrowUp, 'arrow-down': arrowDown, history, ellipsis, 'chevron-left': chevronLeft, tag, house, 'chevrons-down': chevronsDown, 'chevrons-up': chevronsUp, code, github, 'external-link': externalLink, 'git-commit': commit,
  'heart-pulse': heartPulse, sparkles, 'calendar-clock': calendarClock, 'thumbs-up': thumbsUp, 'thumbs-down': thumbsDown, gauge, 'trending-up': trendingUp, users, activity, 'shield-check': shieldCheck,
  newspaper, info, 'circle-plus': circlePlus, layers, image: imageIcon, shuffle, 'chart-bar': chartBar, 'arrow-up-right': arrowUpRight,
  discord: siDiscord.svg, 'volume-2': volume2, 'badge-check': badgeCheck, zap, 'zoom-in': zoomIn, 'zoom-out': zoomOut,
  search, star, calendar, boxes, 'git-fork': fork, 'sliders-horizontal': sliders, 'refresh-cw': refresh, plus, x: close, check, minus, 'alert-triangle': triangleAlert, 'list-filter': filter,
};
const languages: Record<string, SimpleIcon> = {
  c: siC, 'c++': siCplusplus, 'c#': siDotnet, 'f#': siFsharp, crystal: siCrystal, dart: siDart,
  elixir: siElixir, go: siGo, haxe: siHaxe, java: siOpenjdk, javascript: siJavascript,
  julia: siJulia, kotlin: siKotlin, lua: siLua, nim: siNim, php: siPhp, python: siPython,
  ruby: siRuby, rust: siRust, scala: siScala, shell: siGnubash, swift: siSwift,
  typescript: siTypescript, zig: siZig,
};

// Where the icon's brand colour isn't the language's own: OpenJDK's mark is black, Java's cup is orange.
const languageColors: Record<string, string> = { java: 'E76F00' };

export function languageColor(language: string): string | undefined {
  const key = language.toLowerCase();
  const hex = languageColors[key] ?? languages[key]?.hex;
  return hex ? `#${hex}` : undefined;
}

export function renderIcons(root: ParentNode = document): void {
  for (const slot of root.querySelectorAll<HTMLElement>('[data-icon], [data-language-icon]')) {
    const language = slot.dataset.languageIcon;
    const brand = language && languages[language.toLowerCase()];
    slot.innerHTML = language ? (brand ? brand.svg : code) : icons[slot.dataset.icon ?? ''] ?? '';
    slot.setAttribute('aria-hidden', 'true');
    // Language labels take the colour of their logo (the stylesheet keeps it readable on the theme).
    const color = language && languageColor(language);
    if (color) slot.closest<HTMLElement>('.language-pill, .info-language')?.style.setProperty('--language-color', color);
  }
}
