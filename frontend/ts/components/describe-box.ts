/** The box to describe a library in: it offers whole descriptions while you type, and lights up while Shelf looks. */
import { complete, detect, EXAMPLES, type Words } from '../core/phrases.js';
import { reducedMotion } from '../core/motion.js';
import { onPage } from '../core/page.js';
import { another } from '../core/random.js';
import { isOne } from '../pages/one-search.js';

type Box = HTMLInputElement | HTMLTextAreaElement;
/** How long the lights are worth looking at. The results are fetched in the meantime. */
const SHOW_FOR = 1150;

let words: Words = { languages: [], names: [] };

/** Home has every active library with it. A list has its filters and what is on it. */
function readWords(): Words {
  const data = document.querySelector('[data-home-repositories]')?.textContent;
  if (data) {
    const rows = JSON.parse(data) as { name: string; language: string; stars: number }[];
    const count = new Map<string, number>();
    for (const { language } of rows) if (language) count.set(language, (count.get(language) ?? 0) + 1);
    return {
      languages: [...count].sort((one, other) => other[1] - one[1]).map(([language]) => language),
      names: [...new Set(rows.sort((one, other) => other.stars - one.stars).slice(0, 150).map(row => row.name))],
    };
  }
  const languages = [...document.querySelectorAll<HTMLOptionElement>('#catalog-filters select[name="language"] option')].map(option => option.value).filter(Boolean);
  const often = ['Python', 'TypeScript', 'JavaScript', 'Go', 'Java', 'C#', 'Rust', 'C++', 'Kotlin'];
  return {
    languages: [...new Set([...often, ...languages])],
    names: [...new Set([...document.querySelectorAll('.library-card .card-title')].map(title => title.textContent!.trim()))],
  };
}

const TEXT = ['font', 'letterSpacing', 'lineHeight', 'textIndent', 'padding', 'borderWidth', 'textAlign'] as const;

/** Marks the words Shelf looks for, in a copy of the text that lies exactly over it. */
function markWords(box: Box, signal: AbortSignal): void {
  const copy = document.createElement('div');
  copy.className = 'detected';
  copy.setAttribute('aria-hidden', 'true');
  copy.toggleAttribute('data-lines', box instanceof HTMLTextAreaElement);
  box.after(copy);
  const fit = (): void => {
    const style = getComputedStyle(box);
    for (const name of TEXT) copy.style[name] = style[name];
    // A one-line box centers its text.
    if (box instanceof HTMLInputElement) copy.style.lineHeight = `${box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)}px`;
    Object.assign(copy.style, { left: `${box.offsetLeft}px`, top: `${box.offsetTop}px`, width: `${box.offsetWidth}px`, height: `${box.offsetHeight}px` });
    follow();
  };
  const follow = (): void => { copy.scrollTop = box.scrollTop; copy.scrollLeft = box.scrollLeft; };
  let shown = 0;
  const draw = (): void => {
    const text = box.value, parts: (Node | string)[] = [], ranges = detect(text, words);
    let end = 0;
    ranges.forEach(([from, to], index) => {
      const mark = document.createElement('mark');
      mark.textContent = text.slice(from, to);
      mark.style.setProperty('--i', String(index));
      // Only a word that was just finished pops in.
      if (index >= shown) mark.dataset.fresh = '';
      parts.push(text.slice(end, from), mark);
      end = to;
    });
    shown = ranges.length;
    // A line that ends the text only counts in the copy with something on it.
    copy.replaceChildren(...parts, `${text.slice(end)}\u200b`);
    follow();
  };
  const options = { signal };
  box.addEventListener('input', draw, options);
  box.addEventListener('scroll', follow, { signal, passive: true });
  const size = new ResizeObserver(fit);
  size.observe(box);
  void document.fonts.ready.then(fit);
  signal.addEventListener('abort', () => { size.disconnect(); copy.remove(); }, { once: true });
  draw();
}

function mount(box: Box, signal: AbortSignal): void {
  const { form } = box;
  if (!form) return;
  const options = { signal };
  const row = document.createElement('div');
  row.className = 'phrases';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Finish the description');
  row.hidden = true;
  if (box instanceof HTMLTextAreaElement) box.after(row);
  else form.after(row);

  let offers: string[] = [];
  function draw(): void {
    offers = document.activeElement === box ? complete(box.value, words) : [];
    const typed = box.value.trim().length;
    row.replaceChildren(...offers.map((offer, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'phrase';
      const matches = offer.toLowerCase().startsWith(box.value.trim().toLowerCase());
      const known = document.createElement('span');
      // Of a long text, only its end: the new part is what matters.
      known.textContent = !matches ? '' : typed > 24 ? `…${offer.slice(0, typed).slice(-18).replace(/^\S*\s/, '')}` : offer.slice(0, typed);
      button.setAttribute('aria-label', offer);
      const added = document.createElement('b');
      added.textContent = matches ? offer.slice(typed) : offer;
      button.append(known, added);
      if (!index && typed) button.dataset.first = '';
      button.addEventListener('click', () => accept(offer));
      return button;
    }));
    row.hidden = !offers.length;
    row.scrollLeft = 0;
    // The list of repositories opens below the row.
    form!.style.setProperty('--phrases', row.hidden || box instanceof HTMLTextAreaElement ? '0px' : `${row.offsetHeight + 6}px`);
  }
  function accept(offer: string): void {
    box.value = `${offer} `;
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
    box.dispatchEvent(new InputEvent('input', { bubbles: true }));
  }
  // The box keeps the focus, so the keyboard of a phone stays open.
  row.addEventListener('pointerdown', event => { if (event.pointerType === 'mouse') event.preventDefault(); }, options);
  box.addEventListener('input', event => { if (!(event instanceof InputEvent && event.isComposing)) draw(); }, options);
  box.addEventListener('focus', draw, options);
  box.addEventListener('blur', () => setTimeout(() => { if (!row.contains(document.activeElement) && document.activeElement !== box) draw(); }, 200), options);
  box.addEventListener('keydown', event => {
    const key = event as KeyboardEvent;
    if (key.key === 'Tab' && !key.shiftKey && box.value.trim() && offers.length) {
      key.preventDefault();
      accept(offers[0]);
    } else if (key.key === 'Escape' && !row.hidden) {
      row.hidden = true;
      offers = [];
    } else if (key.key === 'Enter' && !key.shiftKey && box instanceof HTMLTextAreaElement) {
      key.preventDefault();
      form!.requestSubmit();
    }
  }, options);
  signal.addEventListener('abort', () => row.remove(), { once: true });
  markWords(box, signal);
}

onPage(signal => {
  const boxes = [...document.querySelectorAll<Box>('#shelf-intent-query, #shelf-home-search, #catalog-search-input')]
    .filter(box => box.matches('textarea') || (box.form && isOne(box.form)));
  if (!boxes.length) return;
  words = readWords();
  for (const box of boxes) {
    // Another example on every visit. The box that also searches says what it does instead.
    if (box instanceof HTMLTextAreaElement) box.placeholder = another(EXAMPLES, 'shelf-example') ?? box.placeholder;
    mount(box, signal);
  }
});

/** Lights around the box, for as long as something is looked for. */
export function setLooking(form: HTMLElement, looking: boolean): void {
  form.toggleAttribute('data-looking', looking && !reducedMotion());
}

/** Before the results open: the words Shelf looks for light up one by one, and the books are gone through. */
export async function lookFor(form: HTMLFormElement): Promise<void> {
  if (reducedMotion()) return;
  setLooking(form, true);
  document.querySelector('.book-row')?.setAttribute('data-looking', '');
  const row = form.querySelector<HTMLElement>('.phrases') ?? form.nextElementSibling;
  if (row instanceof HTMLElement && row.matches('.phrases')) row.style.visibility = 'hidden';
  await new Promise(resolve => setTimeout(resolve, SHOW_FOR));
}
