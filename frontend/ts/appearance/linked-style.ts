/** `?theme=burgundy` in an address: the design someone shared. `first-paint.ts` drew the page in it, and here it is saved. */
import { notify } from '../components/message.js';
import { saveChoice } from '../core/choices.js';
import { recordTheme } from '../core/signals.js';
import { stylesOf } from './server-styles.js';

const KEY = 'catalog-style';
const style = window.shelfLinkedStyle;

/** What the link changed, for the experiment. Nothing when they had this design already. */
export let linked: { style: string; before: string } | undefined;

if (style) {
  delete window.shelfLinkedStyle;
  const before = window.shelfChoice(KEY) ?? 'default';
  if (before !== style) {
    linked = { style, before };
    void stylesOf(style);
    saveChoice(KEY, style);
    recordTheme(style);
    // The Discord server design has a welcome of its own, with the way back.
    if (style !== 'server') {
      const settings = document.querySelector<HTMLAnchorElement>('a[data-catalog-destination=settings]');
      setTimeout(() => notify('This link changed Shelf’s design.', settings ? { href: settings.href, text: 'Change it' } : undefined), 800);
    }
  }
}
