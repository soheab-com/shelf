/**
 * Holographic Liquid Glass with a mouse. The card under the pointer leans away from it while light runs over its foil,
 * and on Home the rays behind the page turn along. A phone turns them by scrolling, which is CSS.
 *
 * Cards and rays are placed by an animation that stands still, whose keyframes are replaced. Writing to `style` would
 * make the browser go through every rule for the card again, on every move.
 */
import { createSpring, reducedMotion } from '../core/motion.js';
import type { Spring } from '../core/motion.js';
import { onPage } from '../core/page.js';

const CARDS = '.library-card, .library-hero, .news-card, .catalog-totals a';
/** Degrees at the edge of a card of 320 pixels. A wider card leans less, so its edge moves just as far. */
const LEAN = 5;
/** Degrees the rays turn to each side. */
const TURN = 5;

const root = document.documentElement;
const holographic = (): boolean => root.dataset.style === 'glass' && root.hasAttribute('data-catalog-glass-holographic')
  && root.dataset.motionPress !== 'off' && !reducedMotion();

interface Lean { x: Spring; y: Spring; light: HTMLElement }
const leans = new WeakMap<HTMLElement, Lean>();

/** What holds a card at an angle. It lets go once the card lies flat again. */
function leanOf(card: HTMLElement): Lean {
  let lean = leans.get(card);
  if (!lean) {
    const light = document.createElement('i');
    light.className = 'card-light';
    light.ariaHidden = 'true';
    card.append(light);
    const angle = new KeyframeEffect(card, null, { duration: 1, fill: 'both' });
    const holder = new Animation(angle);
    holder.play();
    const draw = (): void => {
      const { x, y } = lean!;
      const transform = `perspective(900px) rotateX(${x.value.toFixed(2)}deg) rotateY(${y.value.toFixed(2)}deg)`;
      angle.setKeyframes({ transform: [transform, transform] });
    };
    const onRest = (): void => {
      const { x, y } = lean!;
      if (card.dataset.lit !== 'off' || x.value || y.value) return;
      leans.delete(card);
      holder.cancel();
      light.remove();
      card.removeAttribute('data-lit');
    };
    const options = { response: .45, dampingRatio: .8, precision: .02, onRest };
    lean = { x: createSpring(0, draw, options), y: createSpring(0, draw, options), light };
    leans.set(card, lean);
  }
  return lean;
}

/** Lets `card` follow the pointer from where it came in until it leaves. */
function follow(card: HTMLElement, entry: PointerEvent, signal: AbortSignal): void {
  const { left, top, width, height } = card.getBoundingClientRect();
  const from = { x: left + scrollX, y: top + scrollY };
  const degrees = LEAN * Math.min(1, 320 / width);
  const { x, y, light } = leanOf(card);
  const away = new AbortController();
  const listen = { passive: true, signal: AbortSignal.any([signal, away.signal]) };
  const move = ({ pageX, pageY }: PointerEvent): void => {
    const across = pageX - from.x, down = pageY - from.y;
    light.style.translate = `calc(${across}px - 50%) calc(${down}px - 50%)`;
    x.to((.5 - down / height) * 2 * degrees * Math.min(1, height / 160));
    y.to((across / width - .5) * 2 * degrees);
  };
  card.dataset.lit = 'on';
  move(entry);
  card.addEventListener('pointermove', move, listen);
  card.addEventListener('pointerleave', () => {
    away.abort();
    card.dataset.lit = 'off';
    x.to(0);
    y.to(0);
  }, listen);
}

let rays: Animation | undefined;

onPage(signal => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.addEventListener('pointerover', event => {
    const card = (event.target as Element).closest<HTMLElement>(CARDS);
    if (card && !card.contains(event.relatedTarget as Node | null) && holographic()) follow(card, event, signal);
  }, { passive: true, signal });

  if (!document.querySelector('main.shelf-home')) return;
  const turn = createSpring(0, part => { if (rays) rays.currentTime = (part + 1) * 500; }, { response: 1.1, precision: .002 });
  document.addEventListener('pointermove', ({ clientX }) => {
    if (!holographic()) return;
    if (!rays) {
      rays = document.body.animate({ rotate: [`-${TURN}deg`, `${TURN}deg`] }, { duration: 1000, fill: 'both', pseudoElement: '::before' });
      rays.pause();
    }
    turn.to((clientX / innerWidth - .5) * 2);
  }, { passive: true, signal });
  signal.addEventListener('abort', () => {
    turn.stop();
    rays?.cancel();
    rays = undefined;
  });
});
