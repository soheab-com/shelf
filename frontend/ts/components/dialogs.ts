/** Dialogs in the markup: `data-dialog-open` with an id opens one; `data-dialog-close` or a click next to it closes it. */

document.addEventListener('click', event => {
  const { target } = event;
  if (event.defaultPrevented || !(target instanceof Element)) return;
  const opener = target.closest<HTMLElement>('[data-dialog-open]');
  if (opener) {
    const dialog = document.getElementById(opener.dataset.dialogOpen!);
    if (dialog instanceof HTMLDialogElement) dialog.showModal();
  } else if (target.closest('[data-dialog-close]')) target.closest('dialog')?.close();
  else if (target instanceof HTMLDialogElement && target.matches('.feature-dialog, .media-lightbox')) target.close();
});

document.addEventListener('close', event => {
  if (!(event.target instanceof HTMLDialogElement)) return;
  for (const video of event.target.querySelectorAll('video')) video.pause();
}, { capture: true });
