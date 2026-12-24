/**
 * Every design draws the icons and the logo in its own way. The server puts the default ones in the page, so they are
 * there without scripts. This swaps them while the page is still being read, before anything is drawn, and does the
 * same for whatever is added later. `frontend/icons.mjs` makes the sets.
 */
export interface Drawings {
  icons: Record<string, string>;
  logo?: string;
  /** The colours in the logo: Material's palettes, or clear and holographic Glass. */
  colors?: Record<string, string[]>;
}

const root = document.documentElement;
const ICON = '[data-icon] > svg', LOGO = 'img[data-logo]';
const pieces = new Map<string, Element | undefined>();
let shown = 'default';
let logo: string | undefined;
let defaultLogo: string | undefined;
let held = false;

function drawingOf(name: string): Element | undefined {
  const key = `${shown} ${name}`;
  if (!pieces.has(key)) {
    const template = document.createElement('template');
    template.innerHTML = window.shelfDrawings?.[shown]?.icons[name] ?? '';
    const svg = template.content.firstElementChild ?? undefined;
    svg?.setAttribute('data-set', shown);
    pieces.set(key, svg);
  }
  return pieces.get(key);
}

function each(within: Element, selector: string, act: (element: Element) => void): void {
  if (within.matches(selector)) act(within);
  else within.querySelectorAll(selector).forEach(act);
}

/** Draws what is in `within`, which can be a page that isn't shown yet. */
export function redraw(within: Element): void {
  each(within, ICON, svg => {
    if ((svg.getAttribute('data-set') ?? 'default') === shown) return;
    const drawing = drawingOf(svg.parentElement!.dataset.icon!);
    if (drawing) svg.replaceWith(drawing.cloneNode(true));
  });
  each(within, LOGO, image => {
    if (logo && image.getAttribute('src') !== logo) image.setAttribute('src', logo);
  });
}

function logoOf({ logo: drawing, colors }: Drawings): string | undefined {
  if (!drawing) return defaultLogo;
  const names = ['seed', 'petal', 'spark'];
  const variant = shown === 'glass' ? root.dataset.catalogGlassHolographic ? 'holographic' : 'clear' : root.dataset.material ?? '';
  const palette = colors?.[variant] ?? names.map(name => root.style.getPropertyValue(`--${name}`));
  return `data:image/svg+xml,${encodeURIComponent(drawing.replace(/\{(\w+)\}/g, (_, name: string) => palette[names.indexOf(name)]))}`;
}

const observer = new MutationObserver(records => {
  for (const { addedNodes } of records) for (const node of addedNodes) if (node instanceof Element) redraw(node);
});

function show(style: string): void {
  shown = style;
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  defaultLogo ??= icon?.getAttribute('href') ?? undefined;
  logo = logoOf(window.shelfDrawings![style]!);
  if (icon && logo && icon.getAttribute('href') !== logo) icon.setAttribute('href', logo);
  redraw(root);
  observer.observe(root, { childList: true, subtree: true });
}

/** Draws the page as the chosen design does. Call it after the choices on <html> changed. */
export function drawDesign(): void {
  const sets = window.shelfIconSets ?? {};
  const wanted = sets[root.dataset.style ?? ''] ? root.dataset.style! : 'default';
  if (wanted === shown && !logo) return;                    // the page as it came
  if (window.shelfDrawings?.[wanted]) { show(wanted); return; }
  if (document.readyState === 'loading' && !document.body) {
    // Holds the page back until the set is here. It is small, and in the browser's cache after the first time.
    // When it doesn't come, the page keeps the default icons: asking again here would never end.
    if (held) return;
    held = true;
    document.write(`<script src="${sets[wanted]}"></script><script>shelfDraw()</script>`);
    return;
  }
  const script = document.createElement('script');
  script.src = sets[wanted];
  script.onload = () => { if (window.shelfDrawings?.[wanted]) drawDesign(); };
  document.head.append(script);
}
