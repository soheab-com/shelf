import type { SimpleIcon } from 'simple-icons';
import {
  siC, siCplusplus, siCrystal, siDart, siDiscord, siDotnet, siElixir, siFsharp, siGnubash, siGo,
  siHaxe, siJavascript, siJulia, siKotlin, siLua, siNim, siOpenjdk, siPhp,
  siPython, siRuby, siRust, siScala, siSwift, siTypescript, siZig,
} from 'simple-icons';

import activity from '@phosphor-icons/core/assets/regular/pulse.svg';
import arrowDown from '@phosphor-icons/core/assets/regular/arrow-down.svg';
import arrowLeft from '@phosphor-icons/core/assets/regular/arrow-left.svg';
import arrowRight from '@phosphor-icons/core/assets/regular/arrow-right.svg';
import arrowUp from '@phosphor-icons/core/assets/regular/arrow-up.svg';
import arrowUpRight from '@phosphor-icons/core/assets/regular/arrow-up-right.svg';
import badgeCheck from '@phosphor-icons/core/assets/regular/seal-check.svg';
import blocks from '@phosphor-icons/core/assets/regular/puzzle-piece.svg';
import bookOpen from '@phosphor-icons/core/assets/regular/book-open.svg';
import boxes from '@phosphor-icons/core/assets/regular/cube.svg';
import calendar from '@phosphor-icons/core/assets/regular/calendar-blank.svg';
import calendarClock from '@phosphor-icons/core/assets/regular/calendar.svg';
import chartBar from '@phosphor-icons/core/assets/regular/chart-bar.svg';
import check from '@phosphor-icons/core/assets/regular/check.svg';
import chevronDown from '@phosphor-icons/core/assets/regular/caret-down.svg';
import chevronLeft from '@phosphor-icons/core/assets/regular/caret-left.svg';
import chevronRight from '@phosphor-icons/core/assets/regular/caret-right.svg';
import chevronsDown from '@phosphor-icons/core/assets/regular/caret-double-down.svg';
import chevronsUp from '@phosphor-icons/core/assets/regular/caret-double-up.svg';
import circleDot from '@phosphor-icons/core/assets/regular/circle.svg';
import circlePlus from '@phosphor-icons/core/assets/regular/plus-circle.svg';
import close from '@phosphor-icons/core/assets/regular/x.svg';
import code from '@phosphor-icons/core/assets/regular/code.svg';
import commit from '@phosphor-icons/core/assets/regular/git-commit.svg';
import ellipsis from '@phosphor-icons/core/assets/regular/dots-three.svg';
import externalLink from '@phosphor-icons/core/assets/regular/arrow-square-out.svg';
import filter from '@phosphor-icons/core/assets/regular/funnel.svg';
import fork from '@phosphor-icons/core/assets/regular/git-fork.svg';
import gauge from '@phosphor-icons/core/assets/regular/gauge.svg';
import gitBranch from '@phosphor-icons/core/assets/regular/git-branch.svg';
import github from '@phosphor-icons/core/assets/regular/github-logo.svg';
import heartPulse from '@phosphor-icons/core/assets/regular/heartbeat.svg';
import history from '@phosphor-icons/core/assets/regular/clock-counter-clockwise.svg';
import house from '@phosphor-icons/core/assets/regular/house.svg';
import imageIcon from '@phosphor-icons/core/assets/regular/image.svg';
import inbox from '@phosphor-icons/core/assets/regular/tray.svg';
import info from '@phosphor-icons/core/assets/regular/info.svg';
import issueClosed from '@phosphor-icons/core/assets/regular/check-circle.svg';
import layers from '@phosphor-icons/core/assets/regular/stack.svg';
import layoutGrid from '@phosphor-icons/core/assets/regular/squares-four.svg';
import library from '@phosphor-icons/core/assets/regular/books.svg';
import messagePlus from '@phosphor-icons/core/assets/regular/chat-centered-text.svg';
import minus from '@phosphor-icons/core/assets/regular/minus.svg';
import monitor from '@phosphor-icons/core/assets/regular/monitor.svg';
import moon from '@phosphor-icons/core/assets/regular/moon.svg';
import newspaper from '@phosphor-icons/core/assets/regular/newspaper.svg';
import packageIcon from '@phosphor-icons/core/assets/regular/package.svg';
import palette from '@phosphor-icons/core/assets/regular/palette.svg';
import pause from '@phosphor-icons/core/assets/regular/pause.svg';
import pencil from '@phosphor-icons/core/assets/regular/pencil-simple.svg';
import play from '@phosphor-icons/core/assets/regular/play.svg';
import plus from '@phosphor-icons/core/assets/regular/plus.svg';
import pullClosed from '@phosphor-icons/core/assets/regular/x-circle.svg';
import pullMerged from '@phosphor-icons/core/assets/regular/git-merge.svg';
import pullRequest from '@phosphor-icons/core/assets/regular/git-pull-request.svg';
import refresh from '@phosphor-icons/core/assets/regular/arrows-clockwise.svg';
import rotateCcw from '@phosphor-icons/core/assets/regular/arrows-counter-clockwise.svg';
import search from '@phosphor-icons/core/assets/regular/magnifying-glass.svg';
import settings from '@phosphor-icons/core/assets/regular/gear-six.svg';
import shield from '@phosphor-icons/core/assets/regular/shield.svg';
import shieldCheck from '@phosphor-icons/core/assets/regular/shield-check.svg';
import shuffle from '@phosphor-icons/core/assets/regular/shuffle.svg';
import sliders from '@phosphor-icons/core/assets/regular/faders-horizontal.svg';
import sparkles from '@phosphor-icons/core/assets/regular/sparkle.svg';
import star from '@phosphor-icons/core/assets/regular/star.svg';
import starFill from '@phosphor-icons/core/assets/fill/star-fill.svg';
import sun from '@phosphor-icons/core/assets/regular/sun.svg';
import tag from '@phosphor-icons/core/assets/regular/tag.svg';
import thumbsDown from '@phosphor-icons/core/assets/regular/thumbs-down.svg';
import thumbsUp from '@phosphor-icons/core/assets/regular/thumbs-up.svg';
import trendingUp from '@phosphor-icons/core/assets/regular/trend-up.svg';
import triangleAlert from '@phosphor-icons/core/assets/regular/warning.svg';
import user from '@phosphor-icons/core/assets/regular/users.svg';
import volume2 from '@phosphor-icons/core/assets/regular/speaker-high.svg';
import wrench from '@phosphor-icons/core/assets/regular/wrench.svg';
import zap from '@phosphor-icons/core/assets/regular/lightning.svg';
import zoomIn from '@phosphor-icons/core/assets/regular/magnifying-glass-plus.svg';
import zoomOut from '@phosphor-icons/core/assets/regular/magnifying-glass-minus.svg';

const icons: Record<string, string> = {
  'issue-open': circleDot, 'issue-closed': issueClosed,
  'pull-open': pullRequest, 'pull-closed': pullClosed,
  'pull-merged': pullMerged, 'pull-draft': gitBranch,
  'book-open': bookOpen, package: packageIcon, blocks, 'circle-dot': circleDot,
  'git-pull-request': pullRequest, 'git-branch': gitBranch, pencil, settings,
  'arrow-left': arrowLeft, 'layout-grid': layoutGrid, library, monitor, sun, moon,
  palette, user, shield, inbox, wrench, 'chevron-right': chevronRight,
  'chevron-down': chevronDown, 'chevron-left': chevronLeft,
  'message-square-plus': messagePlus, play, pause, 'rotate-ccw': rotateCcw,
  'arrow-right': arrowRight, 'arrow-up': arrowUp, 'arrow-down': arrowDown,
  history, ellipsis, tag, house, home: house,
  'chevrons-down': chevronsDown, 'chevrons-up': chevronsUp, code, github,
  'external-link': externalLink, 'git-commit': commit,
  'heart-pulse': heartPulse, sparkles, 'calendar-clock': calendarClock,
  'thumbs-up': thumbsUp, 'thumbs-down': thumbsDown, gauge,
  'trending-up': trendingUp, users: user, activity, 'shield-check': shieldCheck,
  newspaper, info, 'circle-plus': circlePlus, 'plus-circle': circlePlus,
  layers, image: imageIcon, shuffle, 'chart-bar': chartBar, 'bar-chart-3': chartBar,
  'arrow-up-right': arrowUpRight, discord: siDiscord.svg,
  'volume-2': volume2, 'badge-check': badgeCheck, zap,
  'zoom-in': zoomIn, 'zoom-out': zoomOut,
  search, star, 'star-fill': starFill, calendar, boxes,
  'git-fork': fork, 'sliders-horizontal': sliders, 'refresh-cw': refresh,
  plus, x: close, check, minus, 'alert-triangle': triangleAlert, 'list-filter': filter,
};

const languages: Record<string, SimpleIcon> = {
  c: siC, 'c++': siCplusplus, 'c#': siDotnet, 'f#': siFsharp, crystal: siCrystal, dart: siDart,
  elixir: siElixir, go: siGo, haxe: siHaxe, java: siOpenjdk, javascript: siJavascript,
  julia: siJulia, kotlin: siKotlin, lua: siLua, nim: siNim, php: siPhp, python: siPython,
  ruby: siRuby, rust: siRust, scala: siScala, shell: siGnubash, swift: siSwift,
  typescript: siTypescript, zig: siZig,
};

// Where the icon's brand colour isn't the language's own: OpenJDK's mark is black (Java's cup is
// orange), the .NET purple stands in for C#'s own, and Rust's black wordmark for its orange gear.
const languageColors: Record<string, string> = { java: 'E76F00', 'c#': '9B4F96', rust: 'CE422B' };

// Logos with more than one colour: the mark is filled with the brand's own stops.
// Python's two snakes split diagonally (blue top-left, yellow bottom-right); Kotlin is a gradient.
const languageGradients: Record<string, [string, number][]> = {
  python: [['#3776AB', 0], ['#3776AB', .5], ['#FFD43B', .5], ['#FFD43B', 1]],
  kotlin: [['#7F52FF', 0], ['#C711E1', .5], ['#E44857', 1]],
};

// One shared, always-rendered <defs> per gradient: a gradient inside a hidden icon can't paint the others.
function gradientId(key: string): string | undefined {
  const stops = languageGradients[key];
  if (!stops) return undefined;
  const id = `lang-gradient-${key}`;
  if (!document.getElementById(id)) {
    let host = document.getElementById('lang-gradients');
    if (!host) {
      document.body.insertAdjacentHTML('beforeend', '<svg id="lang-gradients" width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><defs></defs></svg>');
      host = document.getElementById('lang-gradients')!;
    }
    host.firstElementChild!.insertAdjacentHTML('beforeend', `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${stops.map(([c, o]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`);
  }
  return id;
}

function applyGradient(svg: Element, key: string): void {
  const id = gradientId(key);
  if (id) svg.setAttribute('style', `fill:url(#${id})`);
}

export function languageColor(language: string): string | undefined {
  const key = language.toLowerCase();
  const hex = languageColors[key] ?? languages[key]?.hex;
  return hex ? `#${hex}` : undefined;
}

const parsedIcons = new Map<string, Element | null>();
let svgParser: HTMLTemplateElement | undefined;

function iconNode(key: string, markup: string): Node | null {
  let node = parsedIcons.get(key);
  if (node === undefined) {
    svgParser ??= document.createElement('template');
    svgParser.innerHTML = markup;
    node = svgParser.content.firstElementChild;
    parsedIcons.set(key, node);
  }
  return node ? node.cloneNode(true) : null;
}

export function renderIcons(root: ParentNode = document): void {
  for (const slot of root.querySelectorAll<HTMLElement>('[data-icon], [data-language-icon]')) {
    const language = slot.dataset.languageIcon;
    let iconName = slot.dataset.icon ?? '';
    if (!language && iconName === 'star' && slot.closest('.favorite-toggle[data-favorited]')) {
      iconName = 'star-fill';
    }
    const key = language ? `lang:${language.toLowerCase()}` : `icon:${iconName}`;
    if (slot.dataset.renderedIcon !== key || !slot.firstElementChild) {
      const brand = language && languages[language.toLowerCase()];
      const markup = language ? (brand ? brand.svg : code) : icons[iconName] ?? '';
      const node = markup ? iconNode(key, markup) : null;
      if (node) {
        if (language && node instanceof Element) applyGradient(node, language.toLowerCase());
        slot.replaceChildren(node);
      }
      else slot.replaceChildren();
      slot.dataset.renderedIcon = key;
      slot.setAttribute('aria-hidden', 'true');
    }
    // Language labels take the colour of their logo (the stylesheet keeps it readable on the theme).
    const color = language && languageColor(language);
    if (color) slot.closest<HTMLElement>('.language-pill, .info-language, .subfilter')?.style.setProperty('--language-color', color);
  }
}
