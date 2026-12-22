/**
 * A long list takes the browser a while to lay out, and a page change waits for that. So the cards below the screen
 * only take up room at first, and are filled in a few per frame once the page has arrived.
 */
const PER_FRAME = 3;

/** Holds back the cards in `next` that can't be seen at the top of the page. What it returns fills them in. */
export function holdBackCards(next: Document): () => void {
  // The smallest cards are 160 high, and never more than one per 400 pixels stands in a row.
  const inView = Math.ceil(innerHeight / 160) * Math.max(1, Math.floor(innerWidth / 400));
  const later = [...next.querySelectorAll<HTMLElement>('main .card-grid > .library-card')].slice(inView);
  for (const card of later) card.dataset.later = '';
  return () => {
    const fill = (): void => {
      if (scrollY > 0 || !document.documentElement.classList.contains('page-swap')) {
        for (const card of later.splice(0, PER_FRAME)) card.removeAttribute('data-later');
      }
      if (later[0]?.isConnected) requestAnimationFrame(fill);
    };
    requestAnimationFrame(fill);
  };
}
