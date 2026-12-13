/** Keep the grid, labels, line and hit targets in the same CSS-pixel coordinate system. */
class HealthHistory extends HTMLElement {
  private observer = new ResizeObserver(() => this.draw());
  private index = 0;
  private entries: HTMLDetailsElement[] = [];

  connectedCallback(): void {
    this.entries = [...this.querySelectorAll<HTMLDetailsElement>('[data-health-at]')].reverse();
    if (!this.entries.length) return;
    this.entries.forEach((entry, i) => {
      entry.querySelector('summary')!.onclick = () => this.select(i, false);
    });
    this.select(this.entries.length - 1, false);
    this.observer.observe(this);
  }

  disconnectedCallback(): void {
    this.observer.disconnect();
  }

  private select(index: number, expand = true): void {
    this.index = index;
    const entry = this.entries[index];
    const score = Number(entry.dataset.healthScoreValue);
    const previous = this.entries[index - 1];
    const delta = previous ? score - Number(previous.dataset.healthScoreValue) : 0;
    const output = this.querySelector('.history-readout')!;
    output.querySelector('strong')!.textContent = String(score);
    const change = output.querySelector('span')!;
    change.textContent = previous ? `${delta > 0 ? '+' : ''}${delta} ${Math.abs(delta) === 1 ? 'point' : 'points'}` : '';
    change.classList.toggle('loss', delta < 0);
    output.querySelector('time')!.textContent = new Date(entry.dataset.healthAt!).toLocaleString(undefined,
      { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    this.querySelectorAll('[data-point]').forEach((point, i) => {
      point.setAttribute('aria-pressed', String(i === index));
    });
    if (expand) {
      this.entries.forEach(item => item.open = item === entry);
      const list = entry.parentElement!;
      list.scrollTop = entry.offsetTop;
    }
  }

  private draw(): void {
    const svg = this.querySelector<SVGSVGElement>('svg.score-line');
    if (!svg || !svg.clientWidth) return;
    const width = svg.clientWidth;
    const points = this.entries.map(entry => ({
      date: Date.parse(entry.dataset.healthAt!), score: Number(entry.dataset.healthScoreValue),
    }));
    const first = points[0].date;
    const duration = Math.max(1, points.at(-1)!.date - first);
    const scores = points.map(p => p.score);
    const low = Math.max(0, Math.min(...scores) - 1);
    const high = Math.min(100, Math.max(...scores) + 1);
    const step = Math.max(1, Math.ceil((high - low) / 5));
    const x = (date: number) => 42 + (width - 76) * (date - first) / duration;
    const y = (score: number) => 22 + 132 * (high - score) / (high - low);
    const add = (tag: string, attrs: Record<string, string | number>, parent: Element = svg, label = '') => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
      node.textContent = label;
      parent.append(node);
      return node;
    };
    svg.replaceChildren();
    for (let score = low; score <= high; score += step) {
      add('line', { x1: 34, x2: width - 25, y1: y(score), y2: y(score), class: 'grid-rule' });
      add('text', { x: 25, y: y(score) + 4, 'text-anchor': 'end' }, svg, String(score));
    }
    const coords = points.map(p => `${x(p.date)},${y(p.score)}`).join(' ');
    add('polygon', { points: `${coords} ${width - 34},154 42,154`, fill: 'currentColor', opacity: .06 });
    add('polyline', { points: coords, fill: 'none', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    let lastLabel = -Infinity;
    points.forEach(({ date, score }, i) => {
      const cx = x(date), cy = y(score);
      const end = i === points.length - 1;
      const label = new Date(date).toLocaleString(undefined, duration < 86400000
        ? { hour: '2-digit', minute: '2-digit' } : { month: 'short', day: 'numeric' });
      if (end || (cx - lastLabel >= 70 && width - 34 - cx >= 70)) {
        add('text', { x: cx, y: 180, 'text-anchor': 'middle' }, svg, label);
        lastLabel = cx;
      }
      const group = add('g', { 'data-point': i, role: 'button', tabindex: 0,
        'aria-label': `${new Date(date).toLocaleString()}, ${score} out of 100` });
      add('circle', { cx, cy, r: 12, class: 'halo' }, group);
      add('circle', { cx, cy, r: points.length > 20 ? 3 : 5, class: 'dot' }, group);
      if ((!i || cx - x(points[i - 1].date) > 32) && (end || x(points[i + 1].date) - cx > 32)) {
        add('text', { x: cx, y: cy - 13, 'text-anchor': 'middle', class: 'value' }, group, String(score));
      }
      group.onkeydown = event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.select(i);
        }
      };
    });
    const inspect = (event: MouseEvent) => {
      const pos = event.clientX - svg.getBoundingClientRect().left;
      this.select(points.reduce((best, p, i) =>
        Math.abs(x(p.date) - pos) < Math.abs(x(points[best].date) - pos) ? i : best, 0));
    };
    svg.onclick = inspect;
    svg.onpointermove = event => { if (event.buttons === 1) inspect(event); };
    this.select(this.index, false);
  }
}
customElements.define('shelf-health-history', HealthHistory);
