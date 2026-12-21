/** `<details>` that are used as a menu close with Escape and with a press somewhere else. */
const OPEN = 'details:is(.section-tabs__more, .catalog-sort)[open]';

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !(event.target instanceof Element)) return;
  const menu = event.target.closest<HTMLDetailsElement>(OPEN);
  // On a phone the menu can be in a sheet, which closes itself.
  if (!menu || menu.querySelector('dialog[open]')) return;
  event.preventDefault();
  menu.open = false;
  menu.querySelector('summary')?.focus();
});

document.addEventListener('pointerdown', event => {
  for (const menu of document.querySelectorAll<HTMLDetailsElement>(OPEN)) {
    if (!menu.contains(event.target as Node)) menu.open = false;
  }
}, { passive: true });
