/**
 * The server draws the icons into the page (see `shelf/web/icons.py`). These are the few that
 * scripts add themselves.
 */
import blocks from '@phosphor-icons/core/assets/regular/puzzle-piece.svg';
import ellipsis from '@phosphor-icons/core/assets/regular/dots-three.svg';
import fork from '@phosphor-icons/core/assets/regular/git-fork.svg';
import library from '@phosphor-icons/core/assets/regular/books.svg';
import star from '@phosphor-icons/core/assets/regular/star.svg';
import starFill from '@phosphor-icons/core/assets/fill/star-fill.svg';

const ICONS = { blocks, ellipsis, 'git-fork': fork, library, star, 'star-fill': starFill };
export type IconName = keyof typeof ICONS;

export function setIcon(slot: HTMLElement, name: IconName): void {
  slot.dataset.icon = name;
  slot.setAttribute('aria-hidden', 'true');
  slot.innerHTML = ICONS[name];
}

export function icon(name: IconName): HTMLSpanElement {
  const slot = document.createElement('span');
  setIcon(slot, name);
  return slot;
}
