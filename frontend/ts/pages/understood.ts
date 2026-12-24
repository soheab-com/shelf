/**
 * Described searches show what the words find right away. What the AI makes of the description comes after that, and
 * sorts the list again. Someone who is reading by then keeps their list, and gets a button.
 */
import { base } from '../core/base.js';
import { onPage } from '../core/page.js';
import { startProgress } from '../core/progress.js';
import { rememberPage } from '../navigation/pages.js';
import { announceResults, readPage } from '../navigation/visit.js';
import { show } from './catalog-search.js';

const asked = new Map<string, Promise<boolean>>();

/** Asks once for a description. Says whether there is something the words don't say. */
export function askMeaning(description: string): Promise<boolean> {
  const text = description.trim();
  let answer = asked.get(text);
  if (!answer) {
    answer = fetch(`${base}/understand?${new URLSearchParams({ q: text })}`, { headers: { 'X-Shelf-Ask': '1' } })
      .then(async response => response.ok && Boolean((await response.json() as { understood: string[] }).understood.length))
      .catch(() => false);
    asked.set(text, answer);
  }
  return answer;
}

onPage(signal => {
  const results = document.querySelector<HTMLElement>('#results[data-ask-ai]');
  const query = document.querySelector<HTMLInputElement>('#catalog-search-input')?.value.trim();
  if (!results || !query) return;
  let reading = false;
  const mark = (): void => { reading = true; };
  for (const event of ['scroll', 'pointerdown', 'keydown'] as const) addEventListener(event, mark, { signal, passive: true, once: true });

  async function sortAgain(): Promise<void> {
    const url = new URL(location.href), finishProgress = startProgress();
    try {
      const response = await fetch(url, { signal, headers: { 'X-Shelf-Sorted': '1' } });
      const html = await response.text();
      if (!response.ok || signal.aborted || !show(readPage(html), query!)) return;
      rememberPage({ url, html });
      announceResults();
    } catch { /* The first list is still right. */ } finally { finishProgress(); }
  }

  void askMeaning(query).then(found => {
    // They typed something else, or went on.
    if (!found || signal.aborted || !results.isConnected) return;
    if (!reading && scrollY < 80) {
      void sortAgain();
      return;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button primary better-matches';
    button.textContent = 'Show better matches';
    button.addEventListener('click', () => {
      button.remove();
      void sortAgain().then(() => document.querySelector('#results')?.scrollIntoView({ block: 'nearest' }));
    });
    document.body.append(button);
    signal.addEventListener('abort', () => button.remove(), { once: true });
  });
});
