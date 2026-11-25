import { mountLiquidGlassNavbar, type LiquidGlassNavbar } from '@soheab-com/liquid-glass-navbar';
import navbarCss from '@soheab-com/liquid-glass-navbar/navbar.css' with { type: 'text' };
import { BottomSheet } from './components/bottom-sheet.js';
import { renderIcons } from "./catalog-icons.js";

const stylesheet = document.createElement('style');
stylesheet.dataset.liquidGlassNavbar = '';
stylesheet.textContent = navbarCss;
document.head.append(stylesheet);

const navbars = new Map<HTMLElement, LiquidGlassNavbar>();
const colorScheme = matchMedia('(prefers-color-scheme: dark)');
const floatingNav = document.querySelector<HTMLElement>('.catalog-floating-navigation');

function themeNavbar(navbar: LiquidGlassNavbar): void {
  navbar.setBackground(colorScheme.matches ? '#1a2438' : undefined);
  navbar.setColors(colorScheme.matches ? { selected: '#e2eaff', unselected: '#bdc9dd' } : undefined);
}
colorScheme.addEventListener('change', () => navbars.forEach(themeNavbar));

function mountNavbars(root: ParentNode): void {
  for (const element of root.querySelectorAll<HTMLElement>('[data-catalog-navbar]')) {
    if (navbars.has(element)) continue;
    const navbar = mountLiquidGlassNavbar(element, {
      layout: 'wrap', maxRows: 2, overflow: true, magnify: true, animations: true,
      scrollCompact: { threshold: 24 },
    });
    navbars.set(element, navbar);
    themeNavbar(navbar);
  }
}

if (floatingNav) {
  new ResizeObserver(() => {
    document.body.style.setProperty('--catalog-navigation-space', `${floatingNav.offsetHeight + 28}px`);
  }).observe(floatingNav);
}

let disposePage: (() => void) | undefined;
function initializePage(): void {
  disposePage?.();
  const listeners = new AbortController();
  let filterSheet: BottomSheet | undefined;
  disposePage = () => {
    listeners.abort();
    filterSheet?.destroy();
  };
  renderIcons();
  mountNavbars(document);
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

    filterSheet = sheet;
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
    media.addEventListener('change', updateLayout, { signal: listeners.signal });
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
    window.addEventListener('hashchange', revealSuggestion, { signal: listeners.signal });
    document.querySelector('[data-open-suggestion]')?.addEventListener('click', () => {
      additionForm.open = true;
    }, { signal: listeners.signal });
  }
}

function updateNavbars(next: Document): void {
  if (!floatingNav) return;
  for (const selector of ['.detail-tabs', '.site-navbar']) {
    const current = floatingNav.querySelector<HTMLElement>(selector);
    const replacement = next.querySelector<HTMLElement>(selector);
    const links = (root: Element | null): HTMLAnchorElement[] => root
      ? Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href]'))
      : [];
    const currentLinks = links(current);
    const nextLinks = links(replacement);
    if (current && replacement && currentLinks.length === nextLinks.length
        && currentLinks.every((link, index) => link.getAttribute('href') === nextLinks[index].getAttribute('href'))) {
      currentLinks.forEach((link, index) => {
        if (nextLinks[index].hasAttribute('aria-current')) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      navbars.get(current)?.sync();
      continue;
    }
    if (current) {
      navbars.get(current)?.destroy();
      navbars.delete(current);
      if (replacement) current.replaceWith(replacement);
      else current.remove();
    } else if (replacement) {
      if (selector === '.detail-tabs') floatingNav.prepend(replacement);
      else floatingNav.append(replacement);
    }
  }
  renderIcons(floatingNav);
  mountNavbars(floatingNav);
}

let pendingVisit: AbortController | undefined;
let pollId: number | undefined;
const scrollHistory = new Map<string, number>();
const catalogPath = location.pathname;

function readPage(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

function replacePage(next: Document): boolean {
  const currentMain = document.querySelector('main');
  const nextMain = next.querySelector('main');
  if (!currentMain || !nextMain) return false;

  const currentDetail = currentMain.querySelector<HTMLElement>('[data-detail-content]');
  const nextDetail = nextMain.querySelector<HTMLElement>('[data-detail-content]');
  const sameDetail = Boolean(currentDetail && nextDetail && currentDetail.dataset.detailContent === nextDetail.dataset.detailContent);
  if (sameDetail && currentDetail && nextDetail) {
    nextDetail.classList.add('catalog-swapped');
    currentDetail.replaceWith(nextDetail);
    currentMain.querySelector('[data-scan-status]')?.remove();
    const status = nextMain.querySelector('[data-scan-status]');
    if (status) nextDetail.before(status);
    renderIcons(nextDetail);
  } else {
    disposePage?.();
    disposePage = undefined;
    nextMain.classList.add('catalog-swapped');
    currentMain.replaceWith(nextMain);
    initializePage();
  }
  document.title = next.title;
  document.body.toggleAttribute('data-catalog-busy', next.body.hasAttribute('data-catalog-busy'));
  updateNavbars(next);
  return sameDetail;
}

function scheduleScanCheck(): void {
  clearTimeout(pollId);
  if (document.body.hasAttribute('data-catalog-busy')) {
    pollId = window.setTimeout(checkScan, 2500);
  }
}

async function checkScan(): Promise<void> {
  const current = location.href;
  try {
    const response = await fetch(current, { cache: 'no-store' });
    if (response.ok && location.href === current && !pendingVisit) {
      const next = readPage(await response.text());
      if (!next.body.hasAttribute('data-catalog-busy') && location.href === current && !pendingVisit) {
        replacePage(next);
      }
    }
  } catch {
    // Keep the current page during a temporary network failure.
  } finally {
    scheduleScanCheck();
  }
}

function revealAnchor(hash: string): boolean {
  const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (!target) return false;
  const panel = target.closest('details');
  if (panel) panel.open = true;
  target.scrollIntoView();
  return true;
}

async function visit(url: URL, mode: 'push' | 'pop', body?: URLSearchParams): Promise<void> {
  pendingVisit?.abort();
  const controller = new AbortController();
  pendingVisit = controller;
  const main = document.querySelector('main');
  main?.setAttribute('aria-busy', 'true');
  try {
    const response = await fetch(url, {
      method: body ? 'POST' : 'GET', body, signal: controller.signal, cache: 'no-store',
    });
    if (!response.ok) throw new Error('Catalog request failed.');
    const next = readPage(await response.text());
    if (controller.signal.aborted) return;
    if (!next.querySelector('main') || !next.querySelector('.catalog-floating-navigation')) {
      throw new Error('Catalog response was incomplete.');
    }
    if (mode === 'push') {
      scrollHistory.set(location.href, scrollY);
      const target = new URL(response.url);
      target.hash = url.hash;
      if (target.href !== location.href) history.pushState(null, '', target);
    }
    const sameDetail = replacePage(next);
    if (mode === 'pop') scrollTo(0, scrollHistory.get(location.href) ?? 0);
    else if (!revealAnchor(location.hash) && !body) {
      if (!sameDetail) {
        scrollTo(0, 0);
        const heading = document.querySelector<HTMLElement>('main h1');
        heading?.setAttribute('tabindex', '-1');
        heading?.focus({ preventScroll: true });
      } else if (scrollY > 0) {
        document.querySelector('[data-detail-content]')?.scrollIntoView({ block: 'start' });
      }
    }
  } catch {
    if (!controller.signal.aborted) {
      if (!body) location.assign(url);
      else {
        const notice = document.createElement('p');
        notice.className = 'status';
        notice.setAttribute('role', 'alert');
        notice.textContent = 'Could not start the GitHub refresh. Try again in a moment.';
        main?.prepend(notice);
      }
    }
  } finally {
    if (pendingVisit === controller) {
      pendingVisit = undefined;
      main?.removeAttribute('aria-busy');
      scheduleScanCheck();
    }
  }
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!link || link.target || link.hasAttribute('download')) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.pathname !== catalogPath || (url.search === location.search && url.hash)) return;
  event.preventDefault();
  if (url.href !== location.href) void visit(url, 'push');
});

document.addEventListener('submit', event => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const action = event.submitter instanceof HTMLButtonElement ? event.submitter.value : '';
  const scan = form.method === 'post' && ['discover', 'refresh-all', 'refresh'].includes(action);
  if (form.id !== 'catalog-query' && !scan) return;
  event.preventDefault();
  if (scan && (pendingVisit || document.body.hasAttribute('data-catalog-busy'))) return;
  const fields = new URLSearchParams();
  for (const [key, value] of new FormData(form, event.submitter)) {
    if (typeof value === 'string') fields.append(key, value);
  }
  const url = new URL(form.getAttribute('action') || location.href, location.href);
  if (!scan) url.search = fields.toString();
  void visit(url, 'push', scan ? fields : undefined);
});

window.addEventListener('popstate', () => void visit(new URL(location.href), 'pop'));
initializePage();
scheduleScanCheck();
