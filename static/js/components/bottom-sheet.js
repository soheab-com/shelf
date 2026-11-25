/** Responsive bottom sheet. See docs/components/bottom-sheet.md. */
import { createSpring, reducedMotion, rubberBanded } from '../motion.js';
let activeSheet = null;
export class BottomSheet {
    element;
    options;
    points;
    media;
    ratio;
    active;
    drag;
    frame;
    destroyed;
    listeners;
    originalAttributes;
    originalHandleLabel;
    originalHeight;
    opener = null;
    bodyOverflow = "";
    isolated = new Map();
    ignoreClick = false;
    pendingHeight = 0;
    closeTask = null;
    closeResolve = null;
    slideDistance = 0;
    /** Height in px while a snap is settling; at rest the height goes back to dvh. */
    heightSpring;
    /** How far the sheet is slid down: 0 is open, slideDistance is off screen. */
    slide;
    constructor(element, options) {
        const points = options.snapPoints ?? [0.65, 0.92, 1];
        if (!points.length || points.some((point) => !Number.isFinite(point) || point < 0.4 || point > 1)) {
            throw new RangeError('snapPoints must contain ratios between 0.4 and 1.');
        }
        this.element = element;
        this.options = options;
        this.points = [...new Set(points)].sort((a, b) => a - b);
        this.media = matchMedia(options.breakpoint ?? '(max-width: 600px)');
        this.ratio = typeof options.initialSnap === "number" && this.points.includes(options.initialSnap) ? options.initialSnap : this.points[Math.max(0, this.points.length - 2)];
        this.active = false;
        this.drag = null;
        this.frame = 0;
        this.destroyed = false;
        this.listeners = new AbortController();
        this.originalAttributes = new Map(['role', 'aria-modal', 'aria-labelledby'].map((name) => [name, element.getAttribute(name)]));
        this.originalHandleLabel = options.handle.getAttribute('aria-label');
        this.originalHeight = element.style.getPropertyValue('--bottom-sheet-height');
        element.classList.add('bottom-sheet');
        options.handle.classList.add('bottom-sheet-handle');
        options.backdrop.classList.add('bottom-sheet-backdrop');
        options.backdrop.hidden = true;
        this.heightSpring = createSpring(0, (height) => element.style.setProperty('--bottom-sheet-height', `${height}px`), {
            onRest: () => element.style.setProperty('--bottom-sheet-height', `${this.ratio * 100}dvh`),
        });
        this.slide = createSpring(0, (y) => {
            element.style.transform = y ? `translateY(${Math.max(0, y)}px)` : '';
            options.backdrop.style.opacity = y && this.slideDistance ? String(Math.max(0, Math.min(1, 1 - y / this.slideDistance))) : '';
        }, { onRest: (y) => { if (this.closeTask && y)
                this.finishClose(); } });
        const signal = this.listeners.signal;
        this.media.addEventListener('change', () => this.sync(), { signal });
        options.backdrop.addEventListener('click', () => this.dismiss(), { signal });
        options.handle.addEventListener('pointerdown', (event) => this.startDrag(event), { signal });
        options.handle.addEventListener('pointermove', (event) => this.moveDrag(event), { signal, passive: true });
        options.handle.addEventListener('pointerup', (event) => this.endDrag(event), { signal });
        options.handle.addEventListener('pointercancel', (event) => this.endDrag(event), { signal });
        options.handle.addEventListener('click', () => {
            if (this.ignoreClick) {
                this.ignoreClick = false;
                return;
            }
            this.setSnap(this.ratio === this.points[this.points.length - 1] ? this.points[0] : this.points[this.points.length - 1], { animate: true });
        }, { signal });
        options.handle.addEventListener('keydown', (event) => {
            if (!['ArrowUp', 'ArrowDown'].includes(event.key))
                return;
            event.preventDefault();
            const index = this.points.indexOf(this.ratio) + (event.key === 'ArrowUp' ? 1 : -1);
            this.setSnap(this.points[Math.max(0, Math.min(this.points.length - 1, index))], { animate: true });
        }, { signal });
        element.addEventListener('keydown', (event) => this.keydown(event), { signal });
        this.setSnap(this.ratio, { notify: false });
        this.sync();
    }
    get dragging() { return this.drag !== null; }
    /** Slide up from below. Interrupting it (a close, a drag) carries on from where it is. */
    animateEntrance() {
        if (reducedMotion())
            return;
        this.slideDistance = this.element.getBoundingClientRect().height;
        if (!this.slide.moving)
            this.slide.set(this.slideDistance);
        this.slide.to(0);
    }
    cancelClose() {
        const resolve = this.closeResolve;
        this.closeTask = null;
        this.closeResolve = null;
        resolve?.();
    }
    finishClose() {
        this.slide.set(0);
        this.element.hidden = true;
        this.sync();
        this.cancelClose();
    }
    open() {
        const turnRound = this.closeTask !== null;
        this.cancelClose();
        this.element.hidden = false;
        this.sync();
        if (turnRound)
            this.slide.to(0);
    }
    close({ animate = true, velocity } = {}) {
        if (this.closeTask && animate)
            return this.closeTask;
        this.cancelDrag(false);
        if (!animate || !this.active || reducedMotion()) {
            this.finishClose();
            return Promise.resolve();
        }
        this.slideDistance = this.element.getBoundingClientRect().height;
        this.closeTask = new Promise((resolve) => { this.closeResolve = resolve; });
        this.slide.to(this.slideDistance, velocity);
        return this.closeTask;
    }
    dismiss(options = {}) {
        return this.close(options).then(() => {
            if (!this.destroyed && this.element.hidden)
                this.options.onDismiss?.();
        });
    }
    /** Synchronize after the host changes element.hidden. Desktop stays inline. */
    sync() {
        if (this.destroyed)
            return;
        const active = this.media.matches && !this.element.hidden;
        if (active === this.active)
            return;
        if (active && activeSheet && activeSheet !== this)
            activeSheet.dismiss({ animate: false });
        this.active = active;
        this.element.classList.toggle('bottom-sheet-active', active);
        this.options.backdrop.hidden = !active;
        if (active) {
            activeSheet = this;
            this.opener = document.activeElement;
            this.bodyOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            // Isolate all siblings along the ancestor path, preserving existing inert state.
            this.isolated = new Map();
            let branch = this.element;
            while (branch.parentElement) {
                for (const sibling of branch.parentElement.children) {
                    if (sibling !== branch && sibling !== this.options.backdrop && sibling instanceof HTMLElement) {
                        this.isolated.set(sibling, sibling.inert);
                        sibling.inert = true;
                    }
                }
                branch = branch.parentElement;
                if (branch === document.body)
                    break;
            }
            this.element.setAttribute('role', 'dialog');
            this.element.setAttribute('aria-modal', 'true');
            this.element.setAttribute('aria-labelledby', this.options.labelledBy);
            (this.options.initialFocus ?? this.options.handle).focus({ preventScroll: true });
            this.animateEntrance();
        }
        else {
            this.slide.set(0);
            this.cancelDrag();
            document.body.style.overflow = this.bodyOverflow;
            for (const [element, inert] of this.isolated)
                element.inert = inert;
            for (const [name, value] of this.originalAttributes) {
                if (value === null)
                    this.element.removeAttribute(name);
                else
                    this.element.setAttribute(name, value);
            }
            if (this.opener instanceof HTMLElement && this.opener.isConnected)
                this.opener.focus({ preventScroll: true });
            if (activeSheet === this)
                activeSheet = null;
        }
    }
    /** Set a configured snap ratio; notification can be suppressed during state restoration. */
    setSnap(ratio, { animate = false, notify = true, velocity } = {}) {
        if (!this.points.includes(ratio))
            throw new RangeError('Unknown sheet snap point.');
        const from = this.active ? this.element.getBoundingClientRect().height : 0;
        this.ratio = ratio;
        this.element.classList.toggle('bottom-sheet-full', ratio === 1);
        if (animate && from) {
            if (!this.heightSpring.moving)
                this.heightSpring.set(from);
            this.heightSpring.to(ratio * innerHeight, velocity);
        }
        else {
            this.heightSpring.stop();
            this.element.style.setProperty('--bottom-sheet-height', `${ratio * 100}dvh`);
        }
        this.options.handle.setAttribute('aria-label', `Sheet at ${Math.round(ratio * 100)} percent. Drag up or down to resize; pull down farther to dismiss. Tap to ${ratio === this.points[this.points.length - 1] ? 'shrink' : 'expand'}.`);
        if (notify)
            this.options.onSnap?.(ratio);
    }
    startDrag(event) {
        if (!this.active || this.closeTask || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0))
            return;
        this.cancelDrag(false);
        this.heightSpring.stop();
        this.drag = { pointer: event.pointerId, y: event.clientY, height: this.element.getBoundingClientRect().height,
            lastY: event.clientY, lastTime: performance.now(), velocity: 0, moved: false };
        this.ignoreClick = false;
        this.options.handle.setPointerCapture(event.pointerId);
    }
    moveDrag(event) {
        if (!this.drag || event.pointerId !== this.drag.pointer)
            return;
        const now = performance.now();
        const delta = event.clientY - this.drag.y;
        if (Math.abs(delta) > 5)
            this.drag.moved = true;
        this.drag.velocity = this.drag.velocity * 0.4 + ((event.clientY - this.drag.lastY) / Math.max(1, now - this.drag.lastTime)) * 0.6;
        this.drag.lastY = event.clientY;
        this.drag.lastTime = now;
        // Past the tallest snap point the sheet gives like a rubber band instead of following the finger.
        this.pendingHeight = Math.max(80, rubberBanded(this.drag.height - delta, 0, this.points[this.points.length - 1] * innerHeight, innerHeight));
        if (!this.frame)
            this.frame = requestAnimationFrame(() => {
                this.frame = 0;
                this.element.style.setProperty('--bottom-sheet-height', `${this.pendingHeight}px`);
            });
    }
    cancelDrag(reset = true) {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
        if (this.drag && this.options.handle.hasPointerCapture(this.drag.pointer))
            this.options.handle.releasePointerCapture(this.drag.pointer);
        this.drag = null;
        if (reset) {
            this.heightSpring.stop();
            this.element.style.setProperty('--bottom-sheet-height', `${this.ratio * 100}dvh`);
        }
    }
    endDrag(event) {
        if (!this.drag || event.pointerId !== this.drag.pointer)
            return;
        const drag = this.drag;
        this.cancelDrag(false);
        this.ignoreClick = drag.moved;
        if (event.type === 'pointercancel' || !drag.moved) {
            this.setSnap(this.ratio, { notify: false });
            return;
        }
        const delta = event.clientY - drag.y;
        const height = drag.height - delta;
        const velocity = performance.now() - drag.lastTime < 100 ? drag.velocity : 0;
        if (height < innerHeight * 0.4 || (delta > 100 && velocity > 1.2)) {
            this.dismiss({ velocity: velocity * 1000 });
            return;
        }
        const projected = (height - velocity * 100) / innerHeight;
        this.setSnap(this.points.reduce((best, stop) => Math.abs(stop - projected) < Math.abs(best - projected) ? stop : best), { animate: true, velocity: -velocity * 1000 });
    }
    keydown(event) {
        if (!this.active)
            return;
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            this.dismiss();
            return;
        }
        if (event.key !== 'Tab' || event.defaultPrevented)
            return;
        const focusable = [...this.element.querySelectorAll('button, a[href], textarea, input, select, summary, [tabindex]')]
            .filter((element) => !element.matches(':disabled') && element.tabIndex >= 0 && !element.closest('[inert]') && element.getClientRects().length);
        const first = focusable[0], last = focusable.at(-1);
        if (!first || !last) {
            event.preventDefault();
            this.options.handle.focus();
            return;
        }
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        }
        else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
    /** Release listeners, focus isolation, timers and component-owned styles. */
    destroy() {
        if (this.destroyed)
            return;
        this.cancelClose();
        if (this.active) {
            this.element.hidden = true;
            this.sync();
        }
        this.cancelDrag();
        this.heightSpring.stop();
        this.slide.set(0);
        this.listeners.abort();
        this.element.classList.remove('bottom-sheet', 'bottom-sheet-active', 'bottom-sheet-full');
        this.element.style.setProperty('--bottom-sheet-height', this.originalHeight);
        this.options.handle.classList.remove('bottom-sheet-handle');
        if (this.originalHandleLabel === null)
            this.options.handle.removeAttribute('aria-label');
        else
            this.options.handle.setAttribute('aria-label', this.originalHandleLabel);
        this.options.backdrop.classList.remove('bottom-sheet-backdrop');
        this.options.backdrop.hidden = true;
        this.destroyed = true;
    }
}
