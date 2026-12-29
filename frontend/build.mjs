/** Builds what the browser gets: `static/js/` and `static/css/`. Both are committed, so a server needs no build step. */
import { readdirSync, writeFileSync } from 'node:fs';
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

/** Splits at commas that aren't inside brackets. */
function layers(value) {
  const found = [''];
  let depth = 0;
  for (const char of value) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ',' && !depth) found.push('');
    else found[found.length - 1] += char;
  }
  return found;
}
/** A shadow with a blur gives depth. Without one it is a line or a ring, which says something. */
function blurred(layer) {
  // `var(--name, shadow)`: it is about the shadow.
  let bare = layer.trim().replace(/^var\(--[\w-]+,(.*)\)$/s, '$1');
  while (/\([^()]*\)/.test(bare)) bare = bare.replace(/[\w-]*\([^()]*\)/g, '');
  const lengths = bare.trim().split(/\s+/).filter(word => /^-?[\d.]+(?:px|r?em)?$/.test(word));
  return lengths.length > 2 && parseFloat(lengths[2]) > 0;
}
/** Lets one setting, Flat look, take away every shadow: `--flat` is only set when it is on. */
const flattened = css => css.replace(/(box-shadow|--[\w-]*(?:shadow|raised|lift|depth|shade)[\w-]*):([^;{}]+)/g, (_, name, value) => {
  const [, shadow, important] = value.match(/^(.*?)(\s*!important)?$/s);
  return `${name}:${layers(shadow).map(layer => blurred(layer) ? `var(--flat,${layer.trim()})` : layer).join(',')}${important ?? ''}`;
});

const styles = await build({
  entryPoints: readdirSync('frontend/css').map(name => `frontend/css/${name}`),
  minify: true,
  outdir: 'static/css',
  write: false,
});
for (const { path, text } of styles.outputFiles) writeFileSync(path, flattened(text));
