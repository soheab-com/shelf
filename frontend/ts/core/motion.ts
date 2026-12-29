/**
 * How things move on Shelf. What travels is a spring, so it can be interrupted and turned round without
 * losing its speed. What is dragged past its end gives like a rubber band. Fades are timed.
 */

const reveals = new WeakMap<Element, Animation>();
/** Fades new content in. Only the opacity, so what is sticky or fixed inside it stays where it is. */
export function revealContent(element: Element, kind: MotionKind = 'pages'): void {
  reveals.get(element)?.cancel();
  if (reducedMotion(kind)) return;
  const animation = element.animate([{ opacity: .2 }, { opacity: 1 }], {
    id: 'shelf-content', duration: 220, easing: 'cubic-bezier(.2,0,0,1)',
  });
  reveals.set(element, animation);
}

export const RUBBER_BAND_COEFFICIENT = 0.55;

/** How far a thing moves when pulled `pull` past its end, given its size `dimension`. */
export function rubberBand(pull: number, dimension: number, coefficient = RUBBER_BAND_COEFFICIENT): number {
  if (dimension <= 0 || pull === 0) return 0;
  const offset = (1 - 1 / ((coefficient * Math.abs(pull)) / dimension + 1)) * dimension;
  return pull < 0 ? -offset : offset;
}

/** `value` followed 1:1 between `min` and `max`, rubber-banded beyond them. */
export function rubberBanded(value: number, min: number, max: number, dimension: number): number {
  if (value > max) return max + rubberBand(value - max, dimension);
  if (value < min) return min - rubberBand(min - value, dimension);
  return value;
}

/** What Settings → Display can turn off on its own. Effects on buttons and cards are CSS. */
export type MotionKind = 'pages' | 'shared' | 'sheets' | 'highlights' | 'books';

/** The device, a slow device or the visitor asks for no movement, at all or of this kind. */
export function reducedMotion(kind?: MotionKind): boolean {
  const root = document.documentElement;
  return matchMedia("(prefers-reduced-motion: reduce)").matches || root.dataset.motion === "off"
    || root.dataset.motionAll === "off" || (kind !== undefined && root.getAttribute(`data-motion-${kind}`) === "off");
}

/**
 * Each design moves in its own way: `pace` stretches every spring, and `damping` is how lively the highlights are.
 * Only highlights may swing past their place. A sheet that did would show what is under it.
 */
const FEELS: Record<string, { pace: number; damping: number }> = {
  material: { pace: 1.05, damping: .74 },
  glass: { pace: 1.2, damping: .84 },
  discord: { pace: .7, damping: 1 },
  server: { pace: .8, damping: .86 },
  burgundy: { pace: 1.25, damping: 1 },
};
function feel(): { pace: number; damping?: number } {
  const { style, motionDesign } = document.documentElement.dataset;
  return motionDesign !== 'off' && FEELS[style ?? ''] || { pace: 1 };
}

export interface SpringOptions {
  /** Roughly how long the spring takes to settle, in seconds. */
  response?: number;
  /** 1 is critically damped (no overshoot), 0.85 snappy, 0.7 bouncy. */
  dampingRatio?: number;
  /** Distance from the target that counts as arrived. 0.1 suits pixels; use 0.001 for a 0..1 value. */
  precision?: number;
  /** The switch in Settings that turns it off. */
  kind?: MotionKind;
  /** Called once each time the spring comes to rest on its target. */
  onRest?: (value: number) => void;
}

export interface Spring {
  /** Spring to `next`. Pass the gesture's release velocity (units per second) after a drag. */
  to(next: number, releaseVelocity?: number): void;
  /** Jump with no motion: during a drag, and for a first placement. */
  set(next: number): void;
  stop(): void;
  readonly value: number;
  readonly velocity: number;
  readonly target: number;
}

/** A value that springs towards its target and can be retargeted mid-flight, keeping its speed. */
export function createSpring(initial: number, onUpdate: (value: number) => void,
  { response = 0.35, dampingRatio = 1, precision = 0.1, kind, onRest }: SpringOptions = {}): Spring {
  let stiffness = 0, damping = 0;
  let value = initial, velocity = 0, target = initial, frame = 0, last = 0;

  const rest = (): void => {
    value = target; velocity = 0; frame = 0;
    onUpdate(value);
    onRest?.(value);
  };
  const step = (now: number): void => {
    const dt = Math.min((now - last) / 1000, 0.1);     // a stalled tab doesn't fling it
    last = now;
    // Substeps of at most 1/240 s keep stiff springs stable, and keep a slow frame rate in real time.
    const substeps = Math.max(4, Math.ceil(dt * 240));
    for (let i = 0; i < substeps; i++) {
      const h = dt / substeps;
      velocity += (-stiffness * (value - target) - damping * velocity) * h;
      value += velocity * h;
    }
    if (Math.abs(velocity) < precision * 10 && Math.abs(value - target) < precision) { rest(); return; }
    onUpdate(value);
    frame = requestAnimationFrame(step);
  };

  return {
    to(next, releaseVelocity) {
      target = next;
      if (reducedMotion(kind)) { cancelAnimationFrame(frame); rest(); return; }
      if (releaseVelocity !== undefined) velocity = releaseVelocity;
      const { pace, damping: ratio } = feel(), settles = response * pace;
      stiffness = ((2 * Math.PI) / settles) ** 2;
      damping = (4 * Math.PI * (kind === 'highlights' && ratio || dampingRatio)) / settles;
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
    },
    set(next) {
      cancelAnimationFrame(frame); frame = 0; value = target = next; velocity = 0; onUpdate(value);
    },
    stop() { cancelAnimationFrame(frame); frame = 0; velocity = 0; },
    get value() { return value; },
    get velocity() { return velocity; },
    get target() { return target; },
  };
}

const offsets = new WeakMap<HTMLElement, { x: Spring; y: Spring }>();
/** The springs that hold an element away from its own place, in pixels. Both rest at 0. */
export function offsetOf(element: HTMLElement): { x: Spring; y: Spring } {
  let offset = offsets.get(element);
  if (!offset) {
    const draw = (): void => {
      const { x, y } = offset!;
      element.style.translate = x.value || y.value ? `${x.value}px ${y.value}px` : '';
    };
    offset = { x: createSpring(0, draw), y: createSpring(0, draw) };
    offsets.set(element, offset);
  }
  return offset;
}

/** Runs `update`, which puts `elements` in other places, and lets them glide there from where they were. */
export function moveSmoothly(elements: Iterable<HTMLElement>, update: () => void, kind?: MotionKind): void {
  if (reducedMotion(kind)) { update(); return; }
  const before = new Map([...elements].map(element => [element, element.getBoundingClientRect()]));
  update();
  const after = [...before.keys()].map(element => element.getBoundingClientRect());
  [...before].forEach(([element, from], i) => {
    if (!element.isConnected || !from.width || !after[i].width) return;
    const { x, y } = offsetOf(element);
    for (const [spring, distance] of [[x, from.left - after[i].left], [y, from.top - after[i].top]] as const) {
      if (!distance && !spring.value) continue;
      // An element that is still on its way keeps its speed.
      const { velocity } = spring;
      spring.set(spring.value + distance);
      spring.to(0, velocity);
    }
  });
}

export interface VelocityTracker {
  add(position: number, time?: number): void;
  /** Units per second over the last 100 ms; 0 when the pointer paused before letting go. */
  velocity(time?: number): number;
  reset(): void;
}

/** Release velocity from pointer or touch samples. */
export function createVelocityTracker(): VelocityTracker {
  let samples: { position: number; time: number }[] = [];
  return {
    add(position, time = performance.now()) {
      samples.push({ position, time });
      samples = samples.filter((sample) => time - sample.time <= 100);
    },
    velocity(time = performance.now()) {
      const recent = samples.filter((sample) => time - sample.time <= 100);
      const first = recent[0], last = recent[recent.length - 1];
      if (!first || !last || last.time === first.time) return 0;
      return ((last.position - first.position) / (last.time - first.time)) * 1000;
    },
    reset() { samples = []; },
  };
}
