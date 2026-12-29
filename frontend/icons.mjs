/**
 * Collects the icons the templates use into `shelf/web/icons.json`, which `shelf/web/icons.py` draws them from.
 * Also makes `static/js/icons-<style>.js`: the same icons as another design draws them, and its logo.
 * `frontend/ts/appearance/drawings.ts` puts those in the page.
 */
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
  compass: 'regular/compass',
  code: 'regular/code',
  copy: 'regular/copy',
  'external-link': 'regular/arrow-square-out',
  eye: 'regular/eye',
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
  binoculars: 'regular/binoculars',
  settings: 'regular/gear-six',
  shield: 'regular/shield',
  'shield-check': 'regular/shield-check',
  'sliders-horizontal': 'regular/faders-horizontal',
  sliders: 'regular/sliders-horizontal',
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

// ---- Each design's own drawings. Brands keep their logo: GitHub's isn't in any set, Discord's never was. ----
const inWeight = (file, weight) => {
  const name = file.split('/')[1].replace(/-fill$/, '');
  return phosphor(weight === 'regular' ? `regular/${name}` : `${weight}/${name}-${weight}`);
};
const paths = svg => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');

// Phosphor puts these in a filled square, or hardly changes them. As a solid icon they are bold lines.
const LINES = new Set(['activity', 'arrow-down', 'arrow-left', 'arrow-right', 'arrow-up', 'arrow-up-right', 'check', 'chevron-down',
  'chevron-left', 'chevron-right', 'circle-dot', 'code', 'ellipsis', 'external-link', 'git-branch', 'git-commit', 'git-fork', 'git-pull-request',
  'grip', 'history', 'issue-open', 'list-filter', 'minus', 'plus', 'pull-draft', 'pull-merged', 'pull-open', 'refresh-cw', 'rotate-ccw',
  'search', 'share', 'sliders-horizontal', 'trending-up', 'x']);
// Behind these a second tone is only a block.
const MARKS = new Set(['arrow-down', 'arrow-left', 'arrow-right', 'arrow-up', 'arrow-up-right', 'check', 'chevron-down', 'chevron-left',
  'chevron-right', 'code', 'ellipsis', 'external-link', 'grip', 'history', 'minus', 'plus', 'refresh-cw', 'rotate-ccw', 'sliders-horizontal', 'x']);
// Material fills the icon of the page you're on.
const PAGES = new Set(['home', 'house', 'layout-grid', 'library', 'blocks', 'git-fork', 'code', 'newspaper', 'layers', 'star', 'settings', 'shield', 'tag',
  'heart-pulse', 'book-open', 'package', 'palette', 'users']);

const solid = (name, file) => inWeight(file, LINES.has(name) ? 'bold' : name === 'star' ? 'regular' : 'fill');
const DESIGNS = {
  default: (name, file) => phosphor(file),
  material: async (name, file) => {
    const line = await inWeight(file, 'bold');
    if (file.startsWith('fill/')) return phosphor(file);
    return PAGES.has(name) ? line.replace('</svg>', `${paths(await inWeight(file, 'fill')).replaceAll('<path', '<path class="when-current"')}</svg>`) : line;
  },
  glass: (name, file) => file.startsWith('fill/') ? phosphor(file) : inWeight(file, 'light'),
  discord: solid,
  server: solid,
  burgundy: async (name, file) => file.startsWith('fill/') || MARKS.has(name) ? phosphor(file)
    : (await inWeight(file, 'duotone')).replace(/ opacity="0?\.2"/g, ' class="soft"'),
};

const css = await readFile(new URL('css/designs.css', import.meta.url), 'utf8');
// Material's logo takes the colours of its palette.
const materialColors = Object.fromEntries([...css.matchAll(/\[data-material=(\w+)\] \{ --seed: (#\w+); --petal: (#\w+); --spark: (#\w+)/g)]
  .map(([, name, ...colors]) => [name, colors]));

for (const [style, draw] of Object.entries(DESIGNS)) {
  const drawings = {};
  for (const [name, file] of Object.entries({ ...ICONS, ellipsis: 'regular/dots-three' })) {
    if (name !== 'github') drawings[name] = await draw(name, file);
  }
  const set = { icons: drawings };
  if (style !== 'default') {
    set.logo = (await readFile(new URL(`logos/${style}.svg`, import.meta.url), 'utf8')).replace(/\n\s*/g, '');
  }
  if (style === 'material') set.colors = materialColors;
  if (style === 'glass') set.colors = { clear: ['#7cc4ff', '#5a7df5', '#8d5be8'], holographic: ['#ff8ad6', '#8b8dff', '#35cfd8'] };
  await writeFile(new URL(`../static/js/icons-${style}.js`, import.meta.url),
    `(window.shelfDrawings=window.shelfDrawings||{}).${style}=${JSON.stringify(set)};\n`);
}
