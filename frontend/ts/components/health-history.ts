import { presentSheet } from './snap-sheet.js';

const DAY = 86400000;
const NARROW = 560;

/**
 * The list of changes is the control; the chart mirrors the selection.
 * Wide layouts show the details beside the list, narrow ones in a bottom sheet.
 */
class HealthHistory extends HTMLElement {
  private observer = new ResizeObserver(() => this.draw());
  private index = 0;
  private drawn = false;
  private rows: HTMLButtonElement[] = [];
  private details: HTMLElement[] = [];
  private sheet?: { close: () => void; abort: AbortController };

  connectedCallback(): void {
    this.rows = [...this.querySelectorAll<HTMLButtonElement>('.history-event')];
    this.details = [...this.querySelectorAll<HTMLElement>('[data-health-detail]')];
    if (!this.rows.length) return;
    this.rows.forEach((row, i) => { row.onclick = () => this.open(i); });
    this.rows.forEach(row => row.addEventListener('keydown', event => this.arrow(event)));
    this.querySelectorAll<HTMLButtonElement>('[data-history-step]').forEach(button => {
      button.onclick = () => this.select(this.index + Number(button.dataset.historyStep));
    });
    this.select(0);
    this.observer.observe(this);
  }

  disconnectedCallback(): void {
    this.observer.disconnect();
    this.sheet?.abort.abort();
  }

  private arrow(event: KeyboardEvent): void {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(this.rows.length - 1, this.index + step));
    this.rows[next].focus();
    this.select(next);
  }

  private open(index: number): void {
    this.querySelector('details')!.open = true;
    this.select(index);
    if (this.clientWidth >= NARROW || this.sheet) return;
    const panel = this.querySelector<HTMLElement>('.history-detail')!;
    const abort = new AbortController();
    const row = this.rows[index];
    this.sheet = {
      abort,
      close: presentSheet(panel, this.sheetTitle(), abort.signal, () => {
        this.sheet = undefined;
        abort.abort();
        this.rows[this.index].focus({ preventScroll: true });
      }, { initial: 'full' }),
    };
    row.setAttribute('aria-expanded', 'true');
  }

  private sheetTitle(): string {
    return `Change on ${this.rows[this.index].dataset.healthLabel}`;
  }

  private select(index: number): void {
    this.index = Math.max(0, Math.min(this.rows.length - 1, index));
    this.rows.forEach((row, i) => {
      row.setAttribute('aria-pressed', String(i === this.index));
      row.removeAttribute('aria-expanded');
    });
    this.details.forEach((detail, i) => { detail.hidden = i !== this.index; });
    const [older, newer] = this.querySelectorAll<HTMLButtonElement>('[data-history-step]');
    if (older) older.disabled = this.index === this.rows.length - 1;
    if (newer) newer.disabled = this.index === 0;
    const title = this.querySelector('dialog.control-sheet header strong');
    if (title) title.textContent = this.sheetTitle();
    // The first time it is there already, and scrolling would lay out the page while it is being put together.
    if (this.drawn) this.querySelector('.history-detail')?.scrollTo({ top: 0 });
    this.mark();
  }

  /** Points live in chart order: oldest first. */
  private mark(): void {
    const chosen = this.rows.length - 1 - this.index;
    this.querySelectorAll('.score-line [data-point]').forEach((point, i) => {
      point.toggleAttribute('data-selected', i === chosen);
    });
    const guide = this.querySelector<SVGLineElement>('.score-line .guide');
    const point = this.querySelector<SVGGElement>('.score-line [data-selected]');
    if (guide && point) {
      const x = point.dataset.x!;
      guide.setAttribute('x1', x);
      guide.setAttribute('x2', x);
    }
  }

  private draw(): void {
    const svg = this.querySelector<SVGSVGElement>('svg.score-line');
    if (!svg || !svg.clientWidth) return;
    this.drawn = true;
    const width = svg.clientWidth, height = svg.clientHeight;
    const points = this.rows.map(row => ({
      date: Date.parse(row.dataset.healthAt!), score: Number(row.dataset.healthScoreValue),
    })).reverse();
    const first = points[0].date;
    const last = Math.max(Date.now(), points.at(-1)!.date);
    const duration = Math.max(DAY, last - first);
    const scores = points.map(p => p.score);
    // A one-point change should look like one point, so the scale spans at least ten.
    let low = Math.floor((Math.min(...scores) - 2) / 5) * 5;
    let high = Math.ceil((Math.max(...scores) + 2) / 5) * 5;
    if (high - low < 10) { const pad = (10 - (high - low)) / 2; low -= Math.ceil(pad); high += Math.floor(pad); }
    low = Math.min(90, Math.max(0, low)); high = Math.min(100, Math.max(high, low + 10));
    const step = high - low > 30 ? 10 : 5;
    const left = 30, right = 10, top = 24, bottom = 24;
    const x = (date: number) => left + (width - left - right) * (date - first) / duration;
    const y = (score: number) => top + (height - top - bottom) * (high - score) / (high - low);
    const add = (tag: string, attrs: Record<string, string | number>, parent: Element = svg, text = '') => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
      node.textContent = text;
      parent.append(node);
      return node;
    };
    svg.replaceChildren();
    for (let score = Math.ceil(low / step) * step; score <= high; score += step) {
      add('line', { x1: left, x2: width - right, y1: y(score), y2: y(score), class: 'grid-rule' });
      add('text', { x: left - 8, y: y(score) + 4, 'text-anchor': 'end' }, svg, String(score));
    }
    // A score holds until the next check changes it, so draw steps rather than slopes.
    let path = `M${x(points[0].date)},${y(points[0].score)}`;
    for (const p of points.slice(1)) path += `H${x(p.date)}V${y(p.score)}`;
    path += `H${x(last)}`;
    const base = height - bottom;
    add('line', { x1: 0, x2: 0, y1: top - 6, y2: base, class: 'guide' });
    add('path', { d: path, class: 'trace' });
    const day = (date: number) => new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    add('text', { x: x(first), y: height - 6, 'text-anchor': 'start' }, svg, day(first));
    if (last - first >= DAY) add('text', { x: x(last), y: height - 6, 'text-anchor': 'end' }, svg, last - points.at(-1)!.date < DAY ? day(last) : 'Today');
    points.forEach(({ date, score }, i) => {
      const cx = x(date), cy = y(score);
      const group = add('g', { 'data-point': i, 'data-x': cx });
      const size = points.length > 24 ? 5 : 8;
      add('rect', { x: cx - size / 2, y: cy - size / 2, width: size, height: size, class: 'dot' }, group);
      add('text', { x: Math.min(Math.max(cx, left + 10), width - right - 10), y: cy - 12, 'text-anchor': 'middle', class: 'value' }, group, String(score));
    });
    if (points.length === 1) {
      svg.onclick = null;
      this.mark();
      return;
    }
    svg.onclick = event => {
      const pos = event.clientX - svg.getBoundingClientRect().left;
      const nearest = points.reduce((best, p, i) =>
        Math.abs(x(p.date) - pos) < Math.abs(x(points[best].date) - pos) ? i : best, 0);
      this.open(points.length - 1 - nearest);
    };
    this.mark();
  }
}
customElements.define('shelf-health-history', HealthHistory);
