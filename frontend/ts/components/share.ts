/** The buttons in a library's share dialog. */
import { onPage } from '../core/page.js';

onPage(signal => {
  const dialog = document.querySelector<HTMLElement>('[data-share]');
  if (!dialog) return;
  const url = dialog.querySelector<HTMLInputElement>('[data-share-url]')!;
  const copy = dialog.querySelector<HTMLButtonElement>('[data-share-copy]')!;
  const native = dialog.querySelector<HTMLButtonElement>('[data-share-native]')!;
  const label = copy.querySelector('[data-share-label]')!;
  const status = dialog.querySelector('[role=status]')!;
  let timer = 0;

  native.hidden = !navigator.share;
  native.addEventListener('click', () => {
    // Closing the phone's own share menu again rejects this.
    navigator.share({ title: dialog.dataset.share, url: url.value }).catch(() => {});
  }, { signal });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url.value);
    } catch {
      url.focus();
      url.select();
      status.textContent = 'The link is selected. Copy it from there.';
      return;
    }
    label.textContent = 'Copied';
    status.textContent = 'Link copied.';
    clearTimeout(timer);
    timer = window.setTimeout(() => { label.textContent = 'Copy link'; }, 2000);
  }, { signal });
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
});
