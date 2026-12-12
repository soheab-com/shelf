import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';

// Shelf uses the theme's native backdrop blur. In the pinned navbar release,
// refractionSources: false only skips refraction outside Chromium. Skip the
// hidden SVG layers and their per-frame hit tests there too, until upstream
// provides a cross-browser opt-out.
const nativeBlur = {
  name: 'shelf-native-blur',
  setup(builder) {
    let applied = false;
    builder.onLoad({ filter: /[\\/]@soheab-com[\\/]liquid-glass-navbar[\\/]dist[\\/]index\.js$/ }, async ({ path }) => {
      const source = await readFile(path, 'utf8');
      const mount = /const mode = refractionMode\(\);\s+const refraction = mode && [^;]+: void 0;/;
      if (source.split(mount).length !== 2) throw new Error('Review navbar refraction support after dependency update');
      applied = true;
      return { contents: source.replace(mount, 'const refraction = undefined;'), loader: 'js' };
    });
    builder.onEnd(result => {
      if (!applied && !result.errors.length) throw new Error('Navbar entry point changed. Review native blur support.');
    });
  },
};

await build({
  entryPoints: ['frontend/ts/discord-library-catalog.ts'],
  bundle: true,
  minify: true,
  loader: { '.svg': 'text', '.css': 'text' },
  format: 'esm',
  target: 'es2020',
  outfile: 'static/js/discord-library-catalog.js',
  plugins: [nativeBlur],
});
