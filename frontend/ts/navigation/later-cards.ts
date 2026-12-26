/**
 * A long list takes the browser a while to lay out, and a page change waits for that. So the cards below the screen
 * only take up room at first, and are filled in one per frame once the page has arrived.
 *
 * Holds back the cards in `next` that can't be seen at the top of the page. What it returns fills them in.
 * It goes by the size of the screen: to tell that of the window, the browser first lays out the page that is leaving.
 */
export function holdBackCards(next: Document): (() => void) | undefined {
  const cards = [...next.querySelectorAll<HTMLElement>('main .card-grid > .library-card')];
  if (!cards.length) return undefined;
  // The smallest cards are 160 high, and never more than one per 400 pixels stands in a row.
  const inView = Math.ceil(screen.height / 160) * Math.max(1, Math.floor(screen.width / 400));
  const later = cards.slice(inView);
  for (const card of later) card.dataset.later = '';
  return () => {
    const fill = (): void => {
      if (!document.documentElement.classList.contains('page-swap') || scrollY > 0) {
        later.shift()!.removeAttribute('data-later');
      }
      if (later[0]?.isConnected) requestAnimationFrame(fill);
    };
    requestAnimationFrame(fill);
  };
}
