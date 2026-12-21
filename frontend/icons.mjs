/** Collects the icons the templates use into `shelf/web/icons.json`, which `shelf/web/icons.py` draws them from. */
import { readFile, writeFile } from 'node:fs/promises';
import {
  siC, siCplusplus, siCrystal, siDart, siDiscord, siDotnet, siElixir, siFsharp, siGnubash, siGo, siHaxe, siJavascript, siJulia,
  siKotlin, siLua, siNim, siOpenjdk, siPhp, siPython, siRuby, siRust, siScala, siSwift, siTypescript, siZig,
} from 'simple-icons';

/** Shelf's names, and the Phosphor icons behind them. */
const ICONS = {
  activity: 'regular/pulse',
  'alert-triangle': 'regular/warning',
  'arrow-down': 'regular/arrow-down',
  'arrow-left': 'regular/arrow-left',
  'arrow-right': 'regular/arrow-right',
  'arrow-up': 'regular/arrow-up',
  'arrow-up-right': 'regular/arrow-up-right',
  'badge-check': 'regular/seal-check',
  'bar-chart-3': 'regular/chart-bar',
  blocks: 'regular/puzzle-piece',
  'book-open': 'regular/book-open',
  boxes: 'regular/cube',
  calendar: 'regular/calendar-blank',
  'calendar-clock': 'regular/calendar',
  'chart-bar': 'regular/chart-bar',
  changelog: 'regular/scroll',
  check: 'regular/check',
  'chevron-down': 'regular/caret-down',
  'chevron-left': 'regular/caret-left',
  'chevron-right': 'regular/caret-right',
  'circle-dot': 'regular/circle',
  clock: 'regular/clock',
  code: 'regular/code',
  copy: 'regular/copy',
  'external-link': 'regular/arrow-square-out',
  gauge: 'regular/gauge',
  'git-branch': 'regular/git-branch',
  'git-commit': 'regular/git-commit',
  'git-fork': 'regular/git-fork',
  'git-pull-request': 'regular/git-pull-request',
  github: 'regular/github-logo',
  'heart-pulse': 'regular/heartbeat',
  grip: 'regular/dots-six-vertical',
  history: 'regular/clock-counter-clockwise',
  home: 'regular/house',
  house: 'regular/house',
  image: 'regular/image',
  inbox: 'regular/tray',
  info: 'regular/info',
  'issue-closed': 'regular/check-circle',
  'issue-open': 'regular/circle',
  layers: 'regular/stack',
  share: 'regular/share-network',
  'layout-grid': 'regular/squares-four',
  library: 'regular/books',
  'list-filter': 'regular/funnel',
  'message-square-plus': 'regular/chat-centered-text',
  minus: 'regular/minus',
  monitor: 'regular/monitor',
  moon: 'regular/moon',
  newspaper: 'regular/newspaper',
  package: 'regular/package',
  palette: 'regular/palette',
  pause: 'regular/pause',
  pencil: 'regular/pencil-simple',
  play: 'regular/play',
  plus: 'regular/plus',
  'plus-circle': 'regular/plus-circle',
  'pull-closed': 'regular/x-circle',
  'pull-draft': 'regular/git-branch',
  'pull-merged': 'regular/git-merge',
  'pull-open': 'regular/git-pull-request',
  'refresh-cw': 'regular/arrows-clockwise',
  'rotate-ccw': 'regular/arrows-counter-clockwise',
  search: 'regular/magnifying-glass',
  settings: 'regular/gear-six',
  shield: 'regular/shield',
  'shield-check': 'regular/shield-check',
  'sliders-horizontal': 'regular/faders-horizontal',
  sparkles: 'regular/sparkle',
  star: 'regular/star',
  'star-fill': 'fill/star-fill',
  sun: 'regular/sun',
  tag: 'regular/tag',
  'thumbs-down': 'regular/thumbs-down',
  'thumbs-up': 'regular/thumbs-up',
  'trending-up': 'regular/trend-up',
  user: 'regular/users',
  users: 'regular/users',
  'volume-2': 'regular/speaker-high',
  wrench: 'regular/wrench',
  x: 'regular/x',
  zap: 'regular/lightning',
  'zoom-in': 'regular/magnifying-glass-plus',
  'zoom-out': 'regular/magnifying-glass-minus',
};

const LANGUAGES = {
  c: siC, 'c++': siCplusplus, 'c#': siDotnet, 'f#': siFsharp, crystal: siCrystal, dart: siDart, elixir: siElixir, go: siGo,
  haxe: siHaxe, java: siOpenjdk, javascript: siJavascript, julia: siJulia, kotlin: siKotlin, lua: siLua, nim: siNim, php: siPhp,
  python: siPython, ruby: siRuby, rust: siRust, scala: siScala, shell: siGnubash, swift: siSwift, typescript: siTypescript, zig: siZig,
};

// Where the logo's color isn't the language's own: OpenJDK's mark is black (Java's cup is orange),
// the .NET purple stands in for C#'s own, and Rust's black wordmark for its orange gear.
const COLORS = { java: 'E76F00', 'c#': '9B4F96', rust: 'CE422B' };
// These logos have more colors. The base template defines the gradients.
const GRADIENTS = ['python', 'kotlin'];

const phosphor = async file => {
  const svg = await readFile(new URL(`../node_modules/@phosphor-icons/core/assets/${file}.svg`, import.meta.url), 'utf8');
  return svg.trim().replace(' xmlns="http://www.w3.org/2000/svg"', '');
};
const logo = ({ path }, attributes = '') => `<svg viewBox="0 0 24 24"${attributes}><path d="${path}"/></svg>`;

const icons = { discord: logo(siDiscord) };
for (const [name, file] of Object.entries(ICONS)) icons[name] = await phosphor(file);
const languages = {};
for (const [name, brand] of Object.entries(LANGUAGES)) {
  const gradient = GRADIENTS.includes(name) ? ` style="fill:url(#lang-gradient-${name})"` : '';
  languages[name] = { color: `#${COLORS[name] ?? brand.hex}`, svg: logo(brand, gradient) };
}

// One icon per line, so a change is easy to review.
const lines = entries => Object.entries(entries).sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([name, value]) => `    ${JSON.stringify(name)}: ${JSON.stringify(value)}`).join(',\n');
await writeFile(new URL('../shelf/web/icons.json', import.meta.url),
  `{\n  "icons": {\n${lines(icons)}\n  },\n  "languages": {\n${lines(languages)}\n  }\n}\n`);
