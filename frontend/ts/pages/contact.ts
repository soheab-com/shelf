import { onPage } from '../core/page.js';

// These native forms leave the page on success. Re-enable them on a history restore.
onPage(signal => {
  for (const form of document.querySelectorAll<HTMLFormElement>('form.suggest-form, form.site-review-form, form.editor-form[action$="/suggest"]')) {
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"], button.primary');
    if (!submit) continue;
    form.addEventListener('submit', event => {
      if (submit.disabled) event.preventDefault();
      else if (!event.defaultPrevented) submit.disabled = true;
    }, { signal });
    window.addEventListener('pageshow', () => { submit.disabled = false; }, { signal });
  }
});

onPage(signal => {
  const status = document.querySelector<HTMLElement>('[data-copy-status]');
  if (!status) return;
  for (const button of document.querySelectorAll<HTMLButtonElement>('.contact-copy')) {
    const value = button.parentElement!.querySelector('code')!;
    button.addEventListener('click', async () => {
      status.textContent = '';
      try {
        await navigator.clipboard.writeText(value.textContent!);
        status.textContent = button.dataset.copied!;
      } catch {
        if (signal.aborted) return;
        const range = document.createRange();
        range.selectNodeContents(value);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        status.textContent = 'Couldn’t copy automatically. Copy the selected text manually.';
      }
    }, { signal });
  }
});
