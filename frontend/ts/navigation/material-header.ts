/** Material's app bar: a page's title with back, settings and refresh in it. Other designs hide those buttons. */
import { onContent, onPage } from '../core/page.js';

const HEADER = 'main > :is(.material-only-header, .site-header:not(.gf-head)), .settings-workspace__body > .site-header';

onContent(root => {
  const actions = root.querySelector<HTMLTemplateElement>('template[data-material-actions]');
  const header = root.querySelector(HEADER);
  if (!actions || !header) return;
  header.classList.add('material-header');
  if (actions.content.querySelector('.material-back')) header.prepend(actions.content);
  else header.append(actions.content);
  actions.remove();
});

onPage(signal => {
  const header = document.querySelector<HTMLElement>('main .material-header');
  if (!header) return;
  header.querySelector('.material-refresh')?.addEventListener('click', () => location.reload(), { signal });
  // The section tabs stick right under it.
  const observer = new ResizeObserver(() => {
    if (document.documentElement.dataset.style !== 'material') return;
    for (const tabs of document.querySelectorAll<HTMLElement>('main .section-tabs')) {
      tabs.style.setProperty('--section-header-height', `${header.offsetHeight}px`);
    }
  });
  observer.observe(header);
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
});
