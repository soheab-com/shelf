/** Asks whether people use Shelf: a line on the page, then one question at a time. It stays until the answer is sent; closing it lasts until the next reload. */
import { notify } from '../components/message.js';
import { openDialog } from '../components/snap-sheet.js';
import { base } from '../core/base.js';
import { createSpring, createVelocityTracker, rubberBand } from '../core/motion.js';
import { onPage } from '../core/page.js';
import { signalOff } from '../core/signals.js';
import { read, remember } from './invitation.js';

/** Also read before the first paint (inline/first-paint.ts). */
const DONE = 'shelf-support-done';
/** The answer so far, to go on with on another page: its key, the answer and the reasons. */
const DRAFT = 'shelf-support-draft';
/** Questions that follow from the reasons next to them. */
const FOLLOW_UPS: [string, string[]][] = [
  ['made', ['ai', 'vibe', 'slop']], ['matters', ['ai', 'vibe', 'slop']], ['where', ['ui', 'slow', 'confusing']], ['trust', ['trust']], ['missing', ['missing']], ['much', ['much']], ['sites', ['sites']],
];

onPage(signal => {
  const note = document.querySelector<HTMLElement>('[data-support]');
  const dialog = document.querySelector<HTMLDialogElement>('[data-support-dialog]');
  if (!note || !dialog) return;
  const form = dialog.querySelector('form')!, next = dialog.querySelector<HTMLButtonElement>('[data-support-next]')!;
  const back = dialog.querySelector<HTMLElement>('[data-support-back]')!, dots = dialog.querySelector<HTMLElement>('[data-support-dots]')!;
  const viewport = dialog.querySelector<HTMLElement>('[data-sheet-scroll]')!;
  const steps = new Map([...dialog.querySelectorAll<HTMLElement>('[data-step]')].map(step => [step.dataset.step!, step]));
  const options = { signal };
  const draft = read(DRAFT)?.split('|') ?? [];
  let [key = '', answer = ''] = draft;
  let at = '', sent = false, changed = false;
  for (const reason of draft[2]?.split(',') ?? []) dialog.querySelector(`[data-support-reason="${CSS.escape(reason)}"]`)?.setAttribute('aria-pressed', 'true');
  let queue: Promise<unknown> = Promise.resolve();

  const pressed = (step: string): string[] =>
    [...steps.get(step)!.querySelectorAll<HTMLElement>('[aria-pressed="true"]')].map(reason => reason.dataset.supportReason!);
  const field = (step: string): HTMLInputElement | HTMLTextAreaElement | null => steps.get(step)!.querySelector('input, textarea');
  /** The questions for this answer, which follow from the reasons picked so far. */
  const path = (): string[] => answer === 'no'
    ? ['reasons', ...FOLLOW_UPS.filter(([, reasons]) => pressed('reasons').some(reason => reasons.includes(reason))).map(([step]) => step), 'words']
    : ['again', 'often', 'recommend', 'words'];
  const message = (): string => path().flatMap(step => {
    const text = field(step)?.value.trim(), { label } = field(step)?.dataset ?? {};
    return text ? [label ? `${label}: ${text}` : text] : [];
  }).join('\n');
  const body = (finished: boolean): URLSearchParams => new URLSearchParams({
    key, answer, reasons: path().flatMap(pressed).join(','), message: finished ? message() : '', sent: String(finished),
  });
  /** One after the other, so that the latest is what stays. */
  const send = (finished = false): Promise<boolean> => {
    const data = body(finished);
    const result = queue.then(async () => {
      try { return (await fetch(`${base}/support/answer`, { method: 'POST', keepalive: true, body: data })).ok; } catch { return false; }
    });
    queue = result;
    return result;
  };
  const flush = (): void => {
    if (changed && !sent && !signalOff('views')) navigator.sendBeacon(`${base}/support/answer`, body(false));
    changed = false;
  };
  const keep = (): void => remember(DRAFT, [key, answer, path().flatMap(pressed).join(',')].join('|'));
  /** Also on the pages after this one, until a reload. */
  const hide = (): void => {
    document.documentElement.dataset.supportDone = '';
  };

  /** What the button at the end does now. */
  const label = (): void => {
    const given = Boolean(pressed(at).length || field(at)?.value.trim());
    next.textContent = at === 'thanks' ? 'Done' : at === 'words' ? 'Send' : given ? 'Next' : 'Skip';
    next.classList.toggle('primary', next.textContent !== 'Skip');
    const way = path();
    const shown = at === 'thanks' ? [] : way;
    if (shown.join() !== [...dots.children].map(dot => (dot as HTMLElement).dataset.to).join()) dots.replaceChildren(...shown.map(step => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.dataset.to = step;
      dot.setAttribute('aria-label', steps.get(step)!.querySelector('h2')!.textContent!);
      return dot;
    }));
    [...dots.children].forEach((dot, i) => {
      dot.toggleAttribute('data-on', i <= way.indexOf(at));
      if (shown[i] === at) dot.setAttribute('aria-current', 'step');
      else dot.removeAttribute('aria-current');
    });
    back.style.visibility = at === 'thanks' || way.indexOf(at) === 0 ? 'hidden' : '';
  };
  const height = createSpring(0, value => { viewport.style.height = `${value}px`; }, {
    response: .3, precision: .5, kind: 'sheets', onRest() { viewport.style.height = ''; },
  });
  /** The question next to the one on screen, while they slide: on its left (-1) or right (1). */
  let beside: HTMLElement | undefined, side = 0;
  const slide = createSpring(0, x => {
    steps.get(at)!.style.transform = x ? `translate3d(${x}px,0,0)` : '';
    if (beside) beside.style.transform = `translate3d(${x + side * viewport.clientWidth}px,0,0)`;
  }, { response: .36, precision: .5, kind: 'sheets', onRest() { part(); } });
  function part(): void {
    if (!beside) return;
    beside.hidden = beside !== steps.get(at);
    beside.inert = false;
    beside.style.transform = beside.style.top = '';
    beside.classList.remove('support-dialog__beside');
    beside = undefined;
  }
  function putBeside(step: string, where: number): void {
    part();
    explain(step);
    beside = steps.get(step)!;
    side = where;
    beside.hidden = false;
    beside.inert = true;
    beside.style.top = `${viewport.scrollTop}px`;
    beside.classList.add('support-dialog__beside');
  }
  /** Says which reasons a question is about. */
  function explain(step: string): void {
    const because = steps.get(step)!.querySelector('[data-because]');
    if (!because) return;
    const reasons = FOLLOW_UPS.find(([name]) => name === step)![1];
    const names = [...steps.get('reasons')!.querySelectorAll<HTMLElement>('[aria-pressed="true"]')]
      .filter(reason => reasons.includes(reason.dataset.supportReason!)).map(reason => `“${reason.textContent}”`);
    because.textContent = `Because you picked ${new Intl.ListFormat('en').format(names)}.`;
  }
  /** `direction` is where the question comes from, `from` how far it still has to go after a swipe. */
  function show(step: string, direction = 0, from = direction * viewport.clientWidth, speed = 0): void {
    const before = viewport.offsetHeight, last = at;
    height.stop();
    slide.stop();
    part();
    steps.get(last)?.style.removeProperty('transform');
    viewport.style.height = '';
    at = step;
    for (const [name, section] of steps) section.hidden = name !== step;
    explain(step);
    label();
    const moves = direction !== 0 && dialog!.open;
    if (moves) putBeside(last, -direction);
    viewport.scrollTop = 0;
    if (!moves) return;
    const after = viewport.offsetHeight;
    if (after !== before) {
      height.set(before);
      height.to(after);
    }
    slide.set(from);
    slide.to(0, speed);
    // A keyboard that comes up by itself hides half of a phone's screen.
    const text = matchMedia('(hover: hover)').matches && ['trust', 'missing', 'words'].includes(step) ? field(step) : null;
    (text ?? steps.get(step)!.querySelector('h2')!).focus({ preventScroll: true });
  }
  const move = (by: number): void => {
    const way = path();
    show(way[way.indexOf(at) + by], by);
  };

  for (const button of note.querySelectorAll<HTMLElement>('[data-support-answer]')) button.addEventListener('click', () => {
    key ||= crypto.randomUUID();
    answer = button.dataset.supportAnswer!;
    dialog.querySelector('[data-support-more]')!.textContent = answer === 'no' ? 'Anything else?' : button.dataset.more!;
    keep();
    void send();
    show(path()[0]);
    openDialog(dialog, { initial: 'full' });
    steps.get(at)!.querySelector('h2')!.focus({ preventScroll: true });
  }, options);
  for (const reason of dialog.querySelectorAll<HTMLElement>('[data-support-reason]')) reason.addEventListener('click', () => {
    const on = reason.getAttribute('aria-pressed') !== 'true' || at === 'again';
    const step = steps.get(at)!;
    if (step.hasAttribute('data-one')) for (const other of step.querySelectorAll('[data-support-reason]')) other.setAttribute('aria-pressed', 'false');
    reason.setAttribute('aria-pressed', String(on));
    changed = true;
    keep();
    if (at === 'again') move(1);
    else label();
  }, options);
  back.addEventListener('click', () => move(-1), options);
  dots.addEventListener('click', event => {
    const to = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-to]')?.dataset.to : undefined, way = path();
    if (to && to !== at) show(to, Math.sign(way.indexOf(to) - way.indexOf(at)));
  }, options);

  const velocity = createVelocityTracker();
  let swipe: { x: number; y: number; base: number; held: boolean } | undefined;
  const neighbour = (x: number): string | undefined => path()[path().indexOf(at) - Math.sign(x)];
  viewport.addEventListener('touchstart', event => {
    const { clientX: x, clientY: y } = event.touches[0];
    // The edge of the screen is the browser's own way back.
    if (event.touches.length > 1 || x < 20 || at === 'thanks' || (event.target as Element).closest('input, textarea')) return;
    swipe = { x, y, base: 0, held: false };
  }, { signal, passive: true });
  viewport.addEventListener('touchmove', event => {
    if (!swipe) return;
    const { clientX: x, clientY: y } = event.touches[0];
    if (!swipe.held) {
      const across = Math.abs(x - swipe.x), along = Math.abs(y - swipe.y);
      if (Math.max(across, along) < 5) return;
      // Up and down belongs to the sheet.
      if (across <= along || !event.cancelable) {
        swipe = undefined;
        return;
      }
      swipe = { x, y, base: slide.value, held: true };
      velocity.reset();
    }
    event.preventDefault();
    velocity.add(x);
    const moved = swipe.base + x - swipe.x, next = neighbour(moved);
    if (next && beside !== steps.get(next)) putBeside(next, -Math.sign(moved));
    slide.set(next ? moved : rubberBand(moved, viewport.clientWidth));
  }, { signal, passive: false });
  const release = (cancelled: boolean): void => {
    const held = swipe?.held;
    swipe = undefined;
    if (!held) return;
    const x = slide.value, speed = velocity.velocity(), next = neighbour(x);
    const far = (x + speed * .18) * Math.sign(x) > viewport.clientWidth * .4;
    if (next && far && !cancelled) show(next, -Math.sign(x), x - Math.sign(x) * viewport.clientWidth, speed);
    else slide.to(0, speed);
  };
  viewport.addEventListener('touchend', () => release(false), options);
  viewport.addEventListener('touchcancel', () => release(true), options);
  form.addEventListener('input', label, options);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (at === 'thanks') {
      dialog.querySelector<HTMLElement>('[data-dialog-close]')!.click();
      return;
    }
    if (at !== 'words') {
      move(1);
      return;
    }
    next.disabled = true;
    sent = await send(true);
    next.disabled = false;
    if (!sent) notify('That didn’t work. Try again in a minute.');
    else {
      remember(DONE, document.documentElement.dataset.supportRound!);
      try { localStorage.removeItem(DRAFT); } catch { /* It wasn't kept either. */ }
      hide();
      if (dialog.open && !signal.aborted) show('thanks', 1);
    }
  }, options);
  dialog.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a:not([target])')) dialog.close();
  }, options);
  dialog.addEventListener('close', () => {
    height.stop();
    slide.set(0);
    part();
    viewport.style.height = '';
    flush();
  }, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); }, options);
  signal.addEventListener('abort', flush, { once: true });
  note.querySelector('[data-support-close]')!.addEventListener('click', hide, options);
});
