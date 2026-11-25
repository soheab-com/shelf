import { mountLiquidGlassNavbar } from '@soheab-com/liquid-glass-navbar';
import navbarCss from '@soheab-com/liquid-glass-navbar/navbar.css' with { type: 'text' };
import { BottomSheet } from './components/bottom-sheet.js';
import { renderIcons } from "./catalog-icons.js";

renderIcons();

const navbars = document.querySelectorAll<HTMLElement>('[data-catalog-navbar]');
if (navbars.length) {
  const stylesheet = document.createElement('style');
  stylesheet.dataset.liquidGlassNavbar = '';
  stylesheet.textContent = navbarCss;
  document.head.append(stylesheet);
  for (const navbar of navbars) {
    mountLiquidGlassNavbar(navbar, {
      layout: 'wrap',
      overflow: true,
    });
  }
}

const panel = document.getElementById('catalog-filters');
const opener = document.getElementById('open-catalog-filters');
const close = document.getElementById('close-catalog-filters');
const handle = document.getElementById('catalog-filter-handle');
const backdrop = document.getElementById('catalog-filter-backdrop');

if (panel && opener instanceof HTMLButtonElement && close instanceof HTMLButtonElement
    && handle instanceof HTMLButtonElement && backdrop instanceof HTMLButtonElement) {
  const breakpoint = '(max-width: 720px)';
  const media = matchMedia(breakpoint);
  panel.hidden = media.matches;
  handle.hidden = false;
  const sheet = new BottomSheet(panel, {
    breakpoint,
    handle,
    backdrop,
    labelledBy: 'catalog-filter-title',
    initialFocus: close,
    snapPoints: [0.42, 0.66, 0.92, 1],
    initialSnap: 0.42,
  });

  const updateLayout = (): void => {
    opener.hidden = !media.matches;
    close.hidden = !media.matches;
    if (media.matches) {
      void sheet.close({ animate: false });
    } else {
      sheet.open();
    }
  };
  updateLayout();
  media.addEventListener('change', updateLayout);
  opener.addEventListener('click', () => {
    sheet.setSnap(0.42, { notify: false });
    sheet.open();
    sheet.animateEntrance();
  });
  close.addEventListener('click', () => void sheet.dismiss());
}

interface CatalogSuggestion {
  name: string;
  repo: string;
  lang: string;
  href: string;
  stars: number;
}

const searchInput = document.querySelector<HTMLInputElement>('#catalog-search-input');
const suggestions = document.getElementById('catalog-suggestions');
const index = document.getElementById('catalog-search-index');

if (searchInput && suggestions && index) {
  const entries: CatalogSuggestion[] = JSON.parse(index.textContent ?? '[]');
  let links: HTMLAnchorElement[] = [];
  let active = -1;
  searchInput.setAttribute('role', 'combobox');
  searchInput.setAttribute('aria-autocomplete', 'list');
  searchInput.setAttribute('aria-controls', suggestions.id);
  searchInput.setAttribute('aria-expanded', 'false');

  const hide = (): void => {
    suggestions.hidden = true;
    active = -1;
    searchInput.setAttribute('aria-expanded', 'false');
    searchInput.removeAttribute('aria-activedescendant');
  };

  const select = (offset: number): void => {
    active = (offset + links.length) % links.length;
    links.forEach((link, index) => link.parentElement?.setAttribute('aria-selected', String(index === active)));
    const option = links[active].parentElement;
    if (option) {
      searchInput.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView({ block: 'nearest' });
    }
  };

  const update = (): void => {
    const value = searchInput.value.trim().toLowerCase();
    if (value.length < 2) return hide();
    const terms = value.split(/\s+/);
    const matches = entries.flatMap(entry => {
      const name = entry.name.toLowerCase();
      const repo = entry.repo.toLowerCase();
      const haystack = `${name} ${repo} ${entry.lang.toLowerCase()}`;
      if (!terms.every(term => haystack.includes(term))) return [];
      return [{ entry, score: name === value ? 4 : name.startsWith(value) ? 3 : repo.startsWith(value) ? 2 : 1 }];
    }).sort((a, b) => b.score - a.score || b.entry.stars - a.entry.stars).slice(0, 7);
    if (!matches.length) return hide();

    suggestions.replaceChildren();
    links = matches.map(({ entry }, i) => {
      const option = document.createElement('li');
      option.id = `catalog-option-${i}`;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      const link = document.createElement('a');
      link.href = entry.href;
      link.className = 'button';
      link.tabIndex = -1;
      const icon = document.createElement('span');
      icon.dataset.languageIcon = entry.lang;
      const text = document.createElement('span');
      const title = document.createElement('strong');
      title.textContent = entry.name;
      const repo = document.createElement('small');
      repo.textContent = entry.repo;
      text.append(title, repo);
      link.append(icon, text);
      option.append(link);
      suggestions.append(option);
      return link;
    });
    active = -1;
    renderIcons(suggestions);
    suggestions.hidden = false;
    searchInput.setAttribute('aria-expanded', 'true');
    searchInput.removeAttribute('aria-activedescendant');
  };

  searchInput.addEventListener('input', update);
  searchInput.addEventListener('focus', update);
  searchInput.addEventListener('blur', hide);
  suggestions.addEventListener('mousedown', event => event.preventDefault());
  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !suggestions.hidden) {
      event.preventDefault();
      hide();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (suggestions.hidden) update();
      if (suggestions.hidden || !links.length) return;
      event.preventDefault();
      select(event.key === 'ArrowDown' ? active + 1 : active < 0 ? links.length - 1 : active - 1);
    } else if (event.key === 'Enter' && !suggestions.hidden && active >= 0) {
      event.preventDefault();
      links[active].click();
      hide();
    }
  });
  suggestions.addEventListener('click', hide);
}

const fontSelect = document.querySelector<HTMLSelectElement>('#catalog-font');
const artworkToggle = document.querySelector<HTMLInputElement>('#catalog-artwork');
const fontChoices = new Set(['discord', 'system', 'serif']);
let savedFont: string | null = null;
let savedArtwork: string | null = null;
try {
  savedFont = localStorage.getItem('catalog-font');
  savedArtwork = localStorage.getItem('catalog-artwork');
} catch { /* Preferences still work for this page. */ }

const setAppearance = (font: string, artwork: boolean): void => {
  document.documentElement.dataset.catalogFont = font;
  document.documentElement.dataset.catalogArtwork = artwork ? 'on' : 'off';
};
const font = savedFont && fontChoices.has(savedFont) ? savedFont : 'discord';
setAppearance(font, savedArtwork !== 'off');

if (fontSelect && artworkToggle) {
  fontSelect.value = font;
  artworkToggle.checked = savedArtwork !== 'off';
  const apply = (): void => {
    setAppearance(fontSelect.value, artworkToggle.checked);
    try {
      localStorage.setItem('catalog-font', fontSelect.value);
      localStorage.setItem('catalog-artwork', artworkToggle.checked ? 'on' : 'off');
    } catch { /* No persistence when storage is unavailable. */ }
  };
  fontSelect.addEventListener('change', apply);
  artworkToggle.addEventListener('change', apply);
}

for (const avatar of document.querySelectorAll<HTMLImageElement>('.repo-avatar')) {
  const useFallback = (): void => {
    avatar.hidden = true;
    avatar.parentElement?.classList.remove('has-avatar');
  };
  avatar.addEventListener('error', useFallback, { once: true });
  if (avatar.complete && !avatar.naturalWidth) useFallback();
}

const additionForm = document.querySelector<HTMLDetailsElement>('#suggest-library');
if (additionForm) {
  const revealSuggestion = (): void => {
    if (location.hash === '#suggest-library-repository') additionForm.open = true;
  };
  revealSuggestion();
  window.addEventListener('hashchange', revealSuggestion);
  document.querySelector('[data-open-suggestion]')?.addEventListener('click', () => {
    additionForm.open = true;
  });
}
