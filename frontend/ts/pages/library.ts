/** A library's own pages: its Discord server, and the activity tab you use most. */
import { choiceValue, saveChoice } from '../core/choices.js';
import { plainClick } from '../core/base.js';
import { onContent, onPage, prepareContent } from '../core/page.js';

/** The card with the library's Discord server needs an answer from Discord, so it comes after the page. */
onContent(root => {
  const placeholder = root.querySelector<HTMLElement>('[data-support-server-card]');
  const address = placeholder?.dataset.supportServerCard;
  if (!placeholder || !address) return;
  delete placeholder.dataset.supportServerCard;
  void fetch(address).then(async response => {
    if (response.status === 204) placeholder.remove();
    if (response.status !== 200) return;
    const card = document.createElement('template');
    card.innerHTML = await response.text();
    prepareContent(card.content);
    placeholder.replaceWith(card.content);
  }).catch(() => { /* The page works without it. */ });
});

const TABS = ['issues', 'pulls', 'commits', 'stars', 'changes'];

/** "Activity" opens the tab that was used last. */
onContent(root => {
  const tab = root.querySelector<HTMLElement>('[data-detail-content]')?.dataset.detailContent?.split('-').pop();
  if (tab && TABS.includes(tab)) saveChoice('catalog-activity-tab', tab, '');
  const last = choiceValue('catalog-activity-tab');
  if (!last || !TABS.includes(last)) return;
  for (const link of root.querySelectorAll<HTMLAnchorElement>('a[data-catalog-destination="issues-and-pulls"]')) {
    // /library/<owner>/<repo>, or its short form /library/<id>, and then the tab.
    link.pathname = link.pathname.replace(/(\/library\/(?:\d+|[^/]+\/[^/]+))(?:\/[^/]+)?$/, `$1/${last}`);
  }
});

/** Discord's own widget loads things from Discord, so only when asked. */
document.addEventListener('click', event => {
  const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-widget-embed]') : null;
  const frame = button?.closest('.support-widget-box')?.querySelector<HTMLElement>('[data-widget-frame]');
  if (!button || !frame) return;
  const { colorScheme } = getComputedStyle(document.documentElement);
  const dark = colorScheme === 'dark' || (colorScheme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  const widget = document.createElement('iframe');
  widget.title = 'Discord server widget';
  widget.width = '100%';
  widget.height = '420';
  widget.setAttribute('sandbox', 'allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts');
  widget.src = `https://discord.com/widget?id=${encodeURIComponent(button.dataset.widgetEmbed!)}&theme=${dark ? 'dark' : 'light'}`;
  frame.replaceChildren(widget);
  frame.hidden = false;
  button.remove();
});

// Leave native links, modifier clicks and text selections alone.
onPage(signal => {
  document.querySelector('.activity-section .activity-list')?.addEventListener('click', event => {
    if (!(event instanceof MouseEvent) || !plainClick(event) || event.defaultPrevented) return;
    if (!(event.target instanceof Element) || event.target.closest('a, button') || window.getSelection()?.isCollapsed === false) return;
    event.target.closest('.activity-row')?.querySelector<HTMLAnchorElement>('.activity-text a')?.click();
  }, { signal });
});
