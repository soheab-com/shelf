/**
 * The books on Home's search box: other libraries, in another arrangement, on every visit.
 * Most show their spine. Some lean, lie in a pile, face the room, stand the wrong way round or lie open with a library on each page.
 */
import { reducedMotion } from '../core/motion.js';
import { another, between, chance, shuffled } from '../core/random.js';

export interface ShelfBook { name: string; href: string; language: string; stars: number; avatar: string }
type Side = 'spine' | 'flat' | 'cover' | 'edge' | 'page';

const BOOKS = 16;

function make({ name, href, language, stars, avatar }: ShelfBook, side: Side = 'spine'): HTMLAnchorElement {
  const book = document.createElement('a');
  book.className = 'book';
  book.href = href;
  book.tabIndex = -1;
  book.dataset.side = side;
  book.dataset.language = language.toLowerCase();
  book.dataset.tip = language ? `${name}, ${language}` : name;
  book.style.setProperty('--letters', `${name.length}`);
  book.style.setProperty('--digits', `${`${stars}`.length}`);
  book.dataset.shade = `${Math.floor(between(0, 4))}`;
  book.toggleAttribute('data-upward', side === 'spine' && chance(.18));
  if (avatar && (side === 'cover' || side === 'page')) {
    const logo = new Image(40, 40);
    logo.alt = '';
    logo.referrerPolicy = 'no-referrer';
    logo.src = avatar;
    book.append(logo);
  }
  const title = document.createElement('span');
  title.textContent = name;
  book.append(title);
  return book;
}

function together(className: string, ...books: HTMLElement[]): HTMLElement {
  const set = document.createElement('div');
  set.className = `book-set ${className}`;
  set.append(...books);
  return set;
}

export function stockShelf(libraries: ShelfBook[]): void {
  const row = document.querySelector<HTMLElement>('.book-row');
  if (!row) return;
  // Some repositories share a name, and two of the same book look like a mistake.
  const stock = shuffled([...new Map(shuffled([...libraries]).map(item => [item.name, item])).values()]);
  /** The next libraries whose names fit, or none when there aren't enough. */
  const take = (count: number, longest = Infinity): ShelfBook[] => {
    const found = stock.filter(({ name }) => name.length <= longest).slice(0, count);
    if (found.length < count) return [];
    for (const item of found) stock.splice(stock.indexOf(item), 1);
    return found;
  };

  const leaning = (): HTMLElement | undefined => {
    // The taller one stands and holds the other.
    const [leaner, upright] = take(2).sort((a, b) => a.name.length - b.name.length).map(item => make(item));
    if (!upright) return undefined;
    const left = chance(.5);
    leaner.dataset.lean = left ? 'left' : 'right';
    leaner.style.setProperty('--angle', `${between(6, 11).toFixed(1)}deg`);
    return together('', ...left ? [upright, leaner] : [leaner, upright]);
  };
  const pile = (): HTMLElement | undefined => {
    const books = take(chance(.5) ? 3 : 2, 10).sort((a, b) => a.name.length - b.name.length).map(item => make(item, 'flat'));
    for (const book of books) book.style.setProperty('--shift', `${between(-.3, .3).toFixed(2)}rem`);
    return books.length ? together('book-set--pile', ...books) : undefined;
  };
  const open = (): HTMLElement | undefined => {
    const pages = take(2, 13).map(item => make(item, 'page'));
    return pages.length ? together('book-set--open', ...pages) : undefined;
  };
  const single = (side: Side, longest?: number) => (): HTMLElement | undefined => take(1, longest).map(item => make(item, side))[0];

  // Three or four different things, with ordinary books between them. Material's shelf stands beside its headline and has
  // room for two, a phone for one. Those come near the start: something wide at the end would drop off the row and leave a gap.
  const most = innerWidth < 600 ? 1 : document.documentElement.dataset.style === 'material' ? 2 : chance(.5) ? 3 : 4;
  const specials = shuffled([leaning, leaning, pile, open, single('cover', 11), single('edge')]).slice(0, most)
    .map(build => build()).filter(piece => piece !== undefined);
  const count = specials.reduce((sum, piece) => sum + (piece.matches('.book') ? 1 : piece.childElementCount), 0);
  const plain = stock.splice(0, Math.max(0, BOOKS - count)).map(item => make(item));
  const pieces: HTMLElement[] = [];
  specials.forEach((piece, i) => {
    const before = most < 3 ? between(0, innerWidth < 360 ? .4 : 2.4) : plain.length / (specials.length + 1 - i) * between(.5, 1.4);
    pieces.push(...plain.splice(0, Math.round(before)), piece);
  });
  row.replaceChildren(...pieces, ...plain);
  row.dataset.arrive = styled() ? another(ARRIVALS, 'shelf-books-arrive')! : 'rise';
}

const ARRIVALS = ['rise', 'drop', 'stand', 'slide'];
const EXITS = ['tumble', 'topple', 'fly'] as const;
/** Pixels per second, twice over. */
const GRAVITY = 5000;
const FRAMES = 14;

const styled = (): boolean => document.documentElement.dataset.motionDesign !== 'off';

/** Where a book is after `t` seconds. */
type Path = (t: number) => { x?: number; y: number; turn: number; scale?: number };

function leave(piece: HTMLElement, seconds: number, delay: number, path: Path, fade = false): Promise<unknown> {
  const frames = Array.from({ length: FRAMES + 1 }, (_, i) => {
    const { x = 0, y, turn, scale = 1 } = path(seconds * i / FRAMES);
    return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(${scale.toFixed(3)})`, opacity: fade ? 1 - (i / FRAMES) ** 2 : 1 };
  });
  return piece.animate(frames, { duration: seconds * 1000, delay, fill: 'both' }).finished;
}

/** Leaving Home, its books come off the shelf in front of the next page. The page never waits for them. */
export function emptyShelf(to: URL): (() => void) | undefined {
  const row = document.querySelector<HTMLElement>('main .book-row');
  if (!row || !styled() || reducedMotion('pages')) return undefined;
  const { top, left, width, height } = row.getBoundingClientRect();
  if (!height || top + height < 0 || top > innerHeight) return undefined;
  const places = new Map([...row.children as HTMLCollectionOf<HTMLElement>].map(piece => [piece, piece.getBoundingClientRect()]));
  // Home's own stylesheet, which knows the colour of a language, leaves with it.
  const tones = [...row.querySelectorAll<HTMLElement>('.book')].map(book => [book, getComputedStyle(book).getPropertyValue('--tone')] as const);

  document.querySelector('.falling-books')?.remove();
  // Letting go of the focus first, or the browser lays out the page once more when the book leaves it.
  if (row.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
  const layer = document.createElement('div');
  layer.className = 'falling-books';
  layer.ariaHidden = 'true';
  const gap = row.cloneNode(false) as HTMLElement;
  gap.removeAttribute('data-arrive');
  row.replaceWith(gap);
  Object.assign(row.style, { top: `${top}px`, left: `${left}px`, width: `${width}px` });
  for (const [book, tone] of tones) if (tone) book.style.setProperty('--tone', tone);
  // What had wrapped out of sight stays out of sight.
  const pieces = [...places].filter(([piece, place]) => place.top < top + height - 4 || (piece.remove(), false));
  layer.append(row);
  document.body.append(layer);

  return () => {
    const exit = another(EXITS, 'shelf-books-leave');
    const fromRight = chance(.5);
    const moves = pieces.map(([piece, place], i) => {
      const delay = (fromRight ? pieces.length - 1 - i : i) * 16;
      const below = innerHeight - place.top + 40;
      if ([piece, ...piece.querySelectorAll('a')].some(book => (book as HTMLAnchorElement).pathname === to.pathname)) {
        // The one that was opened comes towards you.
        piece.style.zIndex = '1';
        return leave(piece, .36, 0, t => ({ y: -90 * t, turn: 0, scale: 1 + 1.6 * t }), true);
      }
      if (exit === 'fly') {
        const spin = between(-60, 60), pull = between(4200, 7000);
        return leave(piece, Math.sqrt(2 * (place.bottom + 40) / pull), delay, t => ({ y: -pull * t * t / 2, turn: spin * t }));
      }
      if (exit === 'topple') {
        // Each knocks over the next, and then there is no shelf under it.
        const tip = .24, side = fromRight ? -1 : 1;
        piece.style.transformOrigin = fromRight ? '0 100%' : '100% 100%';
        return leave(piece, tip + Math.sqrt(2 * (below + 60) / GRAVITY), delay * 1.6, t => {
          const fall = Math.max(0, t - tip);
          return { y: GRAVITY * fall * fall / 2, turn: side * (80 * Math.min(1, t / tip) ** 2 + 120 * fall) };
        });
      }
      const hop = between(240, 600), drift = between(-170, 170), spin = between(-320, 320);
      const seconds = (hop + Math.sqrt(hop * hop + 2 * GRAVITY * below)) / GRAVITY;
      return leave(piece, seconds, delay, t => ({ x: drift * t, y: -hop * t + GRAVITY * t * t / 2, turn: spin * t }));
    });
    void Promise.allSettled(moves).then(() => layer.remove());
  };
}
