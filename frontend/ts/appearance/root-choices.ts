/**
 * Every setting that is a `data-*` attribute on <html>: the attribute, then its values. The first
 * value is the default. It has no attribute, so the styles only say what differs from it.
 *
 * `first-paint.ts` applies these before anything is drawn, and a control in Settings has its key as
 * its name. `shelf/web/preferences.py` lists what an account may save.
 */
export type RootChoice = readonly [attribute: string, fallback: string, ...others: string[]];

const switches = (prefix: string, names: string, fallback: 'on' | 'off'): [string, RootChoice][] =>
  names.split(' ').map(name => [`catalog-${name}`, [prefix + name, fallback, fallback === 'on' ? 'off' : 'on']]);

export const ROOT_CHOICES = new Map<string, RootChoice>([
  ['discord-libraries-mode', ['theme', 'device', 'light', 'dark']],
  ['catalog-style', ['style', 'default', 'material', 'glass', 'discord', 'server', 'burgundy',
    // Settings no longer offers these, but whoever chose one keeps it.
    'classic', 'matte', 'nord', 'solarized', 'rose-pine', 'midnight']],
  ['catalog-discord-theme', ['discord-theme', 'default', 'ash', 'onyx', 'mint-apple', 'citrus-sherbert', 'retro-raincloud', 'hanami', 'sunrise', 'cotton-candy', 'lofi-vibes', 'desert-khaki', 'sunset', 'chroma-glow', 'forest', 'crimson-moon', 'midnight-blurple', 'mars', 'dusk', 'under-the-sea', 'retro-storm', 'neon-nights', 'strawberry-lemonade', 'aurora', 'sepia', 'blurple-twilight']],
  ['catalog-server-recent', ['server-recent', 'on', 'off']],
  ['catalog-server-members', ['server-members', 'on', 'off']],
  ['catalog-font', ['catalog-font', 'default', 'dm-sans', 'saira', 'inter', 'manrope', 'nunito', 'plus-jakarta-sans',
    'atkinson-hyperlegible-next', 'system', 'serif']],
  ['catalog-font-size', ['catalog-font-size', 'default', 'tiny', 'extra-small', 'small', 'large', 'extra-large']],
  ['catalog-corners', ['corners', 'default', 'square', 'sharp', 'round', 'extra']],
  ['catalog-borders', ['borders', 'subtle', 'off', 'crisp', 'bold', 'accent']],
  ['catalog-shadow', ['shadow', 'default', 'off', 'soft', 'strong']],
  ['catalog-result-view', ['catalog-result-view', 'cards', 'list', 'strips', 'tiles']],
  ['catalog-grid-columns', ['catalog-grid-columns', 'auto', '1', '2', '3', '4']],
  ['catalog-banner-size', ['banner-size', 'medium', 'small', 'large']],
  ['catalog-card-banner-placement', ['card-banner-placement', 'top-right', 'above', 'background']],
  ['catalog-card-review-style', ['card-review-style', 'compact', 'stars', 'count', 'off']],
  ['catalog-card-preview', ['card-preview', 'open', 'collapsed']],
  ['catalog-health-score-style', ['health-score-style', 'round', 'minimal']],
  ['catalog-reviews', ['catalog-reviews', 'on', 'off']],
  ['catalog-news-teaser', ['news-teaser', 'on', 'collapsed', 'off']],
  ['catalog-hints', ['hints', 'on', 'off']],
  ['catalog-one-search', ['one-search', 'off', 'home', 'everywhere']],
  ['catalog-search-bar', ['search-bar', 'on', 'off']],
  ['catalog-motion', ['motion-all', 'on', 'off']],
  ...switches('', 'motion-pages motion-shared motion-sheets motion-highlights motion-press motion-books motion-design home-books', 'on'),
  ...switches('', 'color-accents navbar-sticky', 'on'),
  ...switches('', 'style-gradient card-compact flat', 'off'),
  ...switches('', 'card-avatar card-banner card-repository card-description card-language card-language-icon '
    + 'card-relationship card-archived card-stars card-forks card-activity card-favorites', 'on'),
  ...switches('', 'health-icon health-score health-notice health-card health-tab health-stats health-history health-outlook '
    + 'health-refresh health-reasons health-alternatives health-breakdown health-sorting', 'on'),
  ...switches('catalog-', 'glass-holographic glass-soft-blur glass-flat-panels material-neutral-surfaces material-compact-header '
    + 'section-navbar-bottom', 'off'),
  ...switches('catalog-', 'touch-zoom', 'on'),
]);
