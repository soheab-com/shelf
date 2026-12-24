/** One box for searching and describing, for who chose that in Settings: what they type decides which of the two it is. */
import { choice } from '../core/choices.js';
import { describes } from '../core/describes.js';
import { onPage } from '../core/page.js';

const boxes = (): { home: boolean; lists: boolean } => {
  const where = choice('catalog-one-search', ['off', 'home', 'everywhere'], 'off');
  return { home: where !== 'off', lists: where === 'everywhere' };
};
export const isOne = (form: HTMLElement): boolean => {
  const { home, lists } = boxes();
  return (home && form.matches('.shelf-home__search')) || (lists && form.matches('.catalog-controls__row'));
};

/** Call with what a search form is about to send. */
export function chooseKind(form: HTMLElement, fields: URLSearchParams): void {
  if (!isOne(form)) return;
  if (describes(fields.get('q') ?? '')) fields.set('intent', '1');
  else fields.delete('intent');
}

onPage(() => {
  for (const input of document.querySelectorAll<HTMLInputElement>('#shelf-home-search, #catalog-search-input')) {
    if (input.form && isOne(input.form)) {
      input.placeholder = 'Search or describe';
      input.maxLength = 300;
    }
  }
});
