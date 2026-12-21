/**
 * Dialogs in the markup: `data-dialog-open` with an id opens one; `data-dialog-close` or a click next to it closes
 * it. On a small screen they are sheets, which do their own closing.
 */
import { openDialog } from './snap-sheet.js';

document.addEventListener('click', event => {
  const { target } = event;
  if (event.defaultPrevented || !(target instanceof Element)) return;
  const opener = target.closest<HTMLElement>('[data-dialog-open]');
  if (opener) {
    const dialog = document.getElementById(opener.dataset.dialogOpen!);
    if (!(dialog instanceof HTMLDialogElement)) return;
    // Without this script it can be a link to a page that does the same.
    event.preventDefault();
    openDialog(dialog);
    return;
  }
  const dialog = target.closest('dialog');
  if (!dialog || dialog.matches('.snap-sheet, .side-panel')) return;
  if (target.closest('[data-dialog-close]') || (target === dialog && dialog.matches('.feature-dialog, .media-lightbox'))) dialog.close();
});

document.addEventListener('close', event => {
  if (!(event.target instanceof HTMLDialogElement)) return;
  for (const video of event.target.querySelectorAll('video')) video.pause();
}, { capture: true });
