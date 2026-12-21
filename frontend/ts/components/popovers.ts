/** A popover with `data-sheet-title` opens as a sheet on a small screen, where it would cover what it points at. */
import { pageSignal } from '../core/page.js';
import { presentSheet, sheets } from './snap-sheet.js';

document.addEventListener('click', event => {
  if (!sheets.matches || !(event.target instanceof Element)) return;
  const button = event.target.closest('[popovertarget]');
  const panel = button && document.getElementById(button.getAttribute('popovertarget')!);
  const signal = pageSignal();
  if (!panel?.dataset.sheetTitle || !signal) return;
  event.preventDefault();
  presentSheet(panel, panel.dataset.sheetTitle, signal, () => {}, { outside: true });
});
