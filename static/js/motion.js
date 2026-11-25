/**
 * Motion helpers shared by the site: springs for anything that moves, and the
 * rubber band for anything dragged past its end. See docs/motion.md.
 */
export const RUBBER_BAND_COEFFICIENT = 0.55;
/** How far a thing moves when pulled `pull` past its end, given its size `dimension`. */
export function rubberBand(pull, dimension, coefficient = RUBBER_BAND_COEFFICIENT) {
    if (dimension <= 0 || pull === 0)
        return 0;
    const offset = (1 - 1 / ((coefficient * Math.abs(pull)) / dimension + 1)) * dimension;
    return pull < 0 ? -offset : offset;
}
/** `value` followed 1:1 between `min` and `max`, rubber-banded beyond them. */
export function rubberBanded(value, min, max, dimension) {
    if (value > max)
        return max + rubberBand(value - max, dimension);
    if (value < min)
        return min - rubberBand(min - value, dimension);
    return value;
}
/** The OS setting or the site's own motion switch asks for no movement. */
export function reducedMotion() {
    return matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
}
/** A value that springs towards its target and can be retargeted mid-flight, keeping its speed. */
export function createSpring(initial, onUpdate, { response = 0.35, dampingRatio = 1, precision = 0.1, onRest } = {}) {
    const stiffness = ((2 * Math.PI) / response) ** 2;
    const damping = (4 * Math.PI * dampingRatio) / response;
    let value = initial, velocity = 0, target = initial, frame = 0, last = 0;
    const rest = () => {
        value = target;
        velocity = 0;
        frame = 0;
        onUpdate(value);
        onRest?.(value);
    };
    const step = (now) => {
        const dt = Math.min((now - last) / 1000, 0.1); // a stalled tab doesn't fling it
        last = now;
        // Substeps of at most 1/240 s keep stiff springs stable, and keep a slow frame rate in real time.
        const substeps = Math.max(4, Math.ceil(dt * 240));
        for (let i = 0; i < substeps; i++) {
            const h = dt / substeps;
            velocity += (-stiffness * (value - target) - damping * velocity) * h;
            value += velocity * h;
        }
        if (Math.abs(velocity) < precision * 10 && Math.abs(value - target) < precision) {
            rest();
            return;
        }
        onUpdate(value);
        frame = requestAnimationFrame(step);
    };
    return {
        to(next, releaseVelocity) {
            target = next;
            if (reducedMotion()) {
                cancelAnimationFrame(frame);
                rest();
                return;
            }
            if (releaseVelocity !== undefined)
                velocity = releaseVelocity;
            if (!frame) {
                last = performance.now();
                frame = requestAnimationFrame(step);
            }
        },
        set(next) {
            cancelAnimationFrame(frame);
            frame = 0;
            value = target = next;
            velocity = 0;
            onUpdate(value);
        },
        stop() { cancelAnimationFrame(frame); frame = 0; velocity = 0; },
        get value() { return value; },
        get target() { return target; },
        get moving() { return frame !== 0; },
    };
}
/** Release velocity from pointer or touch samples. */
export function createVelocityTracker() {
    let samples = [];
    return {
        add(position, time = performance.now()) {
            samples.push({ position, time });
            samples = samples.filter((sample) => time - sample.time <= 100);
        },
        velocity(time = performance.now()) {
            const recent = samples.filter((sample) => time - sample.time <= 100);
            const first = recent[0], last = recent.at(-1);
            if (!first || !last || last.time === first.time)
                return 0;
            return ((last.position - first.position) / (last.time - first.time)) * 1000;
        },
        reset() { samples = []; },
    };
}
