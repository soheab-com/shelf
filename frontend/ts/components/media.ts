/** Pictures from elsewhere: card banners are only fetched when they are shown, and broken ones step aside. */
import { onChoicesChanged } from '../core/choices.js';
import { onContent } from '../core/page.js';

/** Banners wait in a template, so turning them off (or saving data) also saves the download. */
function showBanners(root: ParentNode): void {
  const { cardBanner, saveData } = document.documentElement.dataset;
  if (cardBanner === 'off' || saveData !== undefined) return;
  for (const template of root.querySelectorAll<HTMLTemplateElement>('template[data-card-banner]')) {
    template.replaceWith(document.importNode(template.content, true));
  }
}

function hideBroken(image: HTMLImageElement): void {
  // Perhaps the host only refuses to have the picture read (see banner-art.ts). Showing it can still work.
  if (image.crossOrigin !== null) {
    image.removeAttribute('crossorigin');
    return;
  }
  if (image.matches('.repo-avatar, .account-profile__avatar, .navbar-library-avatar')) {
    image.hidden = true;
    image.parentElement?.classList.remove('has-avatar');
    if (image.matches('.navbar-library-avatar')) image.nextElementSibling?.removeAttribute('hidden');
  } else if (image.matches('.face__avatar img[data-initial]')) {
    const initial = document.createElement('span');
    initial.setAttribute('aria-hidden', 'true');
    initial.textContent = image.dataset.initial!;
    image.replaceWith(initial);
  } else if (image.matches('.server-identity__icon img[data-media-view]')) {
    const button = document.createElement('button');
    button.type = 'button';
    Object.assign(button.dataset, image.dataset);
    button.setAttribute('aria-label', image.alt);
    button.textContent = image.alt.slice(0, 1).toUpperCase();
    image.replaceWith(button);
  } else if (image.matches('.server-card__art img')) {
    // The full-size link can still work when the thumbnail fails.
    const button = image.closest('button')!;
    button.textContent = button.getAttribute('aria-label');
  } else if (image.matches('.activity-avatar')) {
    // The text beside it keeps its place.
    const blank = document.createElement('span');
    blank.className = 'activity-avatar';
    image.replaceWith(blank);
  } else if (image.matches('.book img, .compare-ideas__names img, .shelf-home__release-faces img, .repository-compare__avatar')) {
    image.remove();
  } else if (image.matches('.card-banner, .cover-banner img, .gallery--banner')) {
    (image.closest('.banner-frame, .cover-banner') ?? image).remove();
  }
}

// Errors don't bubble, but the document can still catch them on the way down.
document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement) hideBroken(event.target);
}, { capture: true });
// Images in the page itself can fail before this script runs.
for (const image of [...document.images]) if (image.complete && !image.naturalWidth && image.currentSrc) hideBroken(image);

onContent(showBanners);
onChoicesChanged(keys => { if (keys.has('catalog-card-banner')) showBanners(document); });
