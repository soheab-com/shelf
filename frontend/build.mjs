import { build } from 'esbuild';

await build({
  entryPoints: ['frontend/ts/discord-library-catalog.ts'],
  bundle: true,
  minify: true,
  loader: { '.svg': 'text', '.css': 'text' },
  format: 'esm',
  target: 'es2020',
  outfile: 'static/js/discord-library-catalog.js',
});

await build({
  entryPoints: ['frontend/ts/feature-sheet.ts'],
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2020',
  outfile: 'static/js/feature-sheet.js',
});
