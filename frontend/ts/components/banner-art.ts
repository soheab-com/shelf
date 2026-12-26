/**
 * Some banners are bare logos: black or white letters without a background, which disappear in one of the two
 * modes. This looks at the picture and tells the stylesheet what it needs. It only works for hosts that let a
 * page read their pictures; the others (GitHub's social previews) are always solid.
 */
import { onContent } from '../core/page.js';

type Art = 'light' | 'dark' | 'neutral';
const SIZE = 24;
/** Answers for this visit, so a banner that comes back is right from the start. Empty for solid pictures. */
const known = new Map<string, Art | ''>();

/** The file, which the browser still has, is read and made small beside the page's own work. The picture on the page would hold that up. */
async function inspect(image: HTMLImageElement): Promise<Art | ''> {
  const small = await fetch(image.src, { cache: 'force-cache', referrerPolicy: image.referrerPolicy as ReferrerPolicy }).then(response => response.blob())
    .then(file => createImageBitmap(file, { resizeWidth: SIZE, resizeHeight: SIZE })).catch(() => image);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(small, 0, 0, SIZE, SIZE);
  const { data } = context.getImageData(0, 0, SIZE, SIZE);
  let filled = 0, atEdge = 0, light = 0, dark = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 100) continue;
    filled++;
    if (i / 4 % SIZE % (SIZE - 1) === 0) atEdge++;
    const luminance = (.2126 * data[i] + .7152 * data[i + 1] + .0722 * data[i + 2]) / 255;
    if (luminance > .8) light++;
    else if (luminance < .16) dark++;
  }
  // Solid up to both sides, so the stylesheet can stretch its edges.
  if (!filled || atEdge > SIZE * 2 * .8) return '';
  if (Math.max(light, dark) < filled * .2) return 'neutral';
  return light > dark ? 'light' : 'dark';
}

const BANNERS = '.cover-banner__art[crossorigin], .card-banner[crossorigin]';

async function show(image: HTMLImageElement): Promise<void> {
  const { src } = image;
  if (!known.has(src)) known.set(src, await inspect(image).catch(() => ''));
  const art = known.get(src);
  if (art && image.parentElement) image.parentElement.dataset.art = art;
}

onContent(root => {
  for (const image of root.querySelectorAll<HTMLImageElement>(BANNERS)) {
    if (known.has(image.src) || (image.complete && image.naturalWidth)) void show(image);
  }
});
// Loading doesn't bubble, but the document can still catch it on the way down.
document.addEventListener('load', event => {
  if (event.target instanceof HTMLImageElement && event.target.matches(BANNERS)) void show(event.target);
}, { capture: true });
