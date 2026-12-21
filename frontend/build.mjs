/** Builds what the browser gets: `static/js/` and `static/css/`. Both are committed, so a server needs no build step. */
import { readdirSync } from 'node:fs';
import { build } from 'esbuild';

const scripts = { bundle: true, minify: true, target: 'es2020', loader: { '.svg': 'text', '.css': 'text' } };

await build({
  ...scripts,
  entryPoints: ['frontend/ts/main.ts', 'frontend/ts/glass-navbar.ts'],
  format: 'esm',
  outdir: 'static/js',
});

// The templates put these in the page itself.
await build({
  ...scripts,
  entryPoints: ['frontend/ts/inline/first-paint.ts', 'frontend/ts/inline/home.ts'],
  format: 'iife',
  outdir: 'static/js/inline',
});

// Tailwind builds ui.css.
await build({
  entryPoints: readdirSync('frontend/css').filter(name => name !== 'ui.css').map(name => `frontend/css/${name}`),
  minify: true,
  outdir: 'static/css',
});
