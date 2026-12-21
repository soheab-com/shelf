/** Where Shelf lives on this domain, without a slash at the end. */
export const base = (document.body.dataset.catalogBase ?? '').replace(/\/+$/, '');

/** Clicks that should open a new tab or window are the browser's to handle. */
export const plainClick = (event: MouseEvent): boolean =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey;
