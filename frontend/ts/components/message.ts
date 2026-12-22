/** The short message at the bottom of the page, which leaves by itself. */
let timer = 0;

export function notify(message: string, link?: { href: string; text: string }): void {
  const notice = document.querySelector<HTMLElement>('[data-favorite-notice]');
  if (!notice) return;
  clearTimeout(timer);
  notice.textContent = message;
  if (link) {
    const anchor = document.createElement('a');
    anchor.href = link.href;
    anchor.textContent = link.text;
    notice.append(' ', anchor);
  }
  const dismiss = (): void => {
    if (notice.matches(':focus-within, :hover')) timer = window.setTimeout(dismiss, 1000);
    else notice.textContent = '';
  };
  timer = window.setTimeout(dismiss, link ? 5500 : 3200);
}
