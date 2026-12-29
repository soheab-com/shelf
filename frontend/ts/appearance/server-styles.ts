/** The Discord server design has a stylesheet of its own, which only who uses it gets (base.html.jinja2 asks for it). */
import { loadStylesheet } from '../navigation/page-styles.js';

const root = document.documentElement;

/** Wait for this before the design is shown. When it fails the design still works, and the next page tries again. */
export async function stylesOf(style: string | undefined): Promise<void> {
  const { serverStyles } = root.dataset;
  // It has to come after every other stylesheet.
  if (style === 'server' && serverStyles) await loadStylesheet(serverStyles, null).catch(() => {});
}

// Settings that arrive from another device, a preset or a reset don't wait.
new MutationObserver(() => void stylesOf(root.dataset.style)).observe(root, { attributeFilter: ['data-style'] });
