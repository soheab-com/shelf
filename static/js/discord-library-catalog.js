// frontend/ts/motion.ts
var RUBBER_BAND_COEFFICIENT = 0.55;
function rubberBand(pull, dimension, coefficient = RUBBER_BAND_COEFFICIENT) {
  if (dimension <= 0 || pull === 0) return 0;
  const offset = (1 - 1 / (coefficient * Math.abs(pull) / dimension + 1)) * dimension;
  return pull < 0 ? -offset : offset;
}
function rubberBanded(value, min, max, dimension) {
  if (value > max) return max + rubberBand(value - max, dimension);
  if (value < min) return min - rubberBand(min - value, dimension);
  return value;
}
function reducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
}
function createSpring(initial, onUpdate, { response = 0.35, dampingRatio = 1, precision = 0.1, onRest } = {}) {
  const stiffness = (2 * Math.PI / response) ** 2;
  const damping = 4 * Math.PI * dampingRatio / response;
  let value = initial, velocity = 0, target = initial, frame = 0, last = 0;
  const rest = () => {
    value = target;
    velocity = 0;
    frame = 0;
    onUpdate(value);
    onRest?.(value);
  };
  const step = (now) => {
    const dt = Math.min((now - last) / 1e3, 0.1);
    last = now;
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
      if (releaseVelocity !== void 0) velocity = releaseVelocity;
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
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      velocity = 0;
    },
    get value() {
      return value;
    },
    get target() {
      return target;
    },
    get moving() {
      return frame !== 0;
    }
  };
}

// frontend/ts/components/bottom-sheet.ts
var activeSheet = null;
var BottomSheet = class {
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
  isolated = /* @__PURE__ */ new Map();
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
      throw new RangeError("snapPoints must contain ratios between 0.4 and 1.");
    }
    this.element = element;
    this.options = options;
    this.points = [...new Set(points)].sort((a2, b) => a2 - b);
    this.media = matchMedia(options.breakpoint ?? "(max-width: 600px)");
    this.ratio = typeof options.initialSnap === "number" && this.points.includes(options.initialSnap) ? options.initialSnap : this.points[Math.max(0, this.points.length - 2)];
    this.active = false;
    this.drag = null;
    this.frame = 0;
    this.destroyed = false;
    this.listeners = new AbortController();
    this.originalAttributes = new Map(["role", "aria-modal", "aria-labelledby"].map((name) => [name, element.getAttribute(name)]));
    this.originalHandleLabel = options.handle.getAttribute("aria-label");
    this.originalHeight = element.style.getPropertyValue("--bottom-sheet-height");
    element.classList.add("bottom-sheet");
    options.handle.classList.add("bottom-sheet-handle");
    options.backdrop.classList.add("bottom-sheet-backdrop");
    options.backdrop.hidden = true;
    this.heightSpring = createSpring(0, (height) => element.style.setProperty("--bottom-sheet-height", `${height}px`), {
      onRest: () => element.style.setProperty("--bottom-sheet-height", `${this.ratio * 100}dvh`)
    });
    this.slide = createSpring(0, (y) => {
      element.style.transform = y ? `translateY(${Math.max(0, y)}px)` : "";
      options.backdrop.style.opacity = y && this.slideDistance ? String(Math.max(0, Math.min(1, 1 - y / this.slideDistance))) : "";
    }, { onRest: (y) => {
      if (this.closeTask && y) this.finishClose();
    } });
    const signal = this.listeners.signal;
    this.media.addEventListener("change", () => this.sync(), { signal });
    options.backdrop.addEventListener("click", () => this.dismiss(), { signal });
    options.handle.addEventListener("pointerdown", (event) => this.startDrag(event), { signal });
    options.handle.addEventListener("pointermove", (event) => this.moveDrag(event), { signal, passive: true });
    options.handle.addEventListener("pointerup", (event) => this.endDrag(event), { signal });
    options.handle.addEventListener("pointercancel", (event) => this.endDrag(event), { signal });
    options.handle.addEventListener("click", () => {
      if (this.ignoreClick) {
        this.ignoreClick = false;
        return;
      }
      this.setSnap(this.ratio === this.points[this.points.length - 1] ? this.points[0] : this.points[this.points.length - 1], { animate: true });
    }, { signal });
    options.handle.addEventListener("keydown", (event) => {
      if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      const index2 = this.points.indexOf(this.ratio) + (event.key === "ArrowUp" ? 1 : -1);
      this.setSnap(this.points[Math.max(0, Math.min(this.points.length - 1, index2))], { animate: true });
    }, { signal });
    element.addEventListener("keydown", (event) => this.keydown(event), { signal });
    this.setSnap(this.ratio, { notify: false });
    this.sync();
  }
  get dragging() {
    return this.drag !== null;
  }
  /** Slide up from below. Interrupting it (a close, a drag) carries on from where it is. */
  animateEntrance() {
    if (reducedMotion()) return;
    this.slideDistance = this.element.getBoundingClientRect().height;
    if (!this.slide.moving) this.slide.set(this.slideDistance);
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
    if (turnRound) this.slide.to(0);
  }
  close({ animate = true, velocity } = {}) {
    if (this.closeTask && animate) return this.closeTask;
    this.cancelDrag(false);
    if (!animate || !this.active || reducedMotion()) {
      this.finishClose();
      return Promise.resolve();
    }
    this.slideDistance = this.element.getBoundingClientRect().height;
    this.closeTask = new Promise((resolve) => {
      this.closeResolve = resolve;
    });
    this.slide.to(this.slideDistance, velocity);
    return this.closeTask;
  }
  dismiss(options = {}) {
    return this.close(options).then(() => {
      if (!this.destroyed && this.element.hidden) this.options.onDismiss?.();
    });
  }
  /** Synchronize after the host changes element.hidden. Desktop stays inline. */
  sync() {
    if (this.destroyed) return;
    const active = this.media.matches && !this.element.hidden;
    if (active === this.active) return;
    if (active && activeSheet && activeSheet !== this) activeSheet.dismiss({ animate: false });
    this.active = active;
    this.element.classList.toggle("bottom-sheet-active", active);
    this.options.backdrop.hidden = !active;
    if (active) {
      activeSheet = this;
      this.opener = document.activeElement;
      this.bodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      this.isolated = /* @__PURE__ */ new Map();
      let branch = this.element;
      while (branch.parentElement) {
        for (const sibling of branch.parentElement.children) {
          if (sibling !== branch && sibling !== this.options.backdrop && sibling instanceof HTMLElement) {
            this.isolated.set(sibling, sibling.inert);
            sibling.inert = true;
          }
        }
        branch = branch.parentElement;
        if (branch === document.body) break;
      }
      this.element.setAttribute("role", "dialog");
      this.element.setAttribute("aria-modal", "true");
      this.element.setAttribute("aria-labelledby", this.options.labelledBy);
      (this.options.initialFocus ?? this.options.handle).focus({ preventScroll: true });
      this.animateEntrance();
    } else {
      this.slide.set(0);
      this.cancelDrag();
      document.body.style.overflow = this.bodyOverflow;
      for (const [element, inert] of this.isolated) element.inert = inert;
      for (const [name, value] of this.originalAttributes) {
        if (value === null) this.element.removeAttribute(name);
        else this.element.setAttribute(name, value);
      }
      if (this.opener instanceof HTMLElement && this.opener.isConnected) this.opener.focus({ preventScroll: true });
      if (activeSheet === this) activeSheet = null;
    }
  }
  /** Set a configured snap ratio; notification can be suppressed during state restoration. */
  setSnap(ratio, { animate = false, notify = true, velocity } = {}) {
    if (!this.points.includes(ratio)) throw new RangeError("Unknown sheet snap point.");
    const from = this.active ? this.element.getBoundingClientRect().height : 0;
    this.ratio = ratio;
    this.element.classList.toggle("bottom-sheet-full", ratio === 1);
    if (animate && from) {
      if (!this.heightSpring.moving) this.heightSpring.set(from);
      this.heightSpring.to(ratio * innerHeight, velocity);
    } else {
      this.heightSpring.stop();
      this.element.style.setProperty("--bottom-sheet-height", `${ratio * 100}dvh`);
    }
    this.options.handle.setAttribute("aria-label", `Sheet at ${Math.round(ratio * 100)} percent. Drag up or down to resize; pull down farther to dismiss. Tap to ${ratio === this.points[this.points.length - 1] ? "shrink" : "expand"}.`);
    if (notify) this.options.onSnap?.(ratio);
  }
  startDrag(event) {
    if (!this.active || this.closeTask || !event.isPrimary || event.pointerType === "mouse" && event.button !== 0) return;
    this.cancelDrag(false);
    this.heightSpring.stop();
    this.drag = {
      pointer: event.pointerId,
      y: event.clientY,
      height: this.element.getBoundingClientRect().height,
      lastY: event.clientY,
      lastTime: performance.now(),
      velocity: 0,
      moved: false
    };
    this.ignoreClick = false;
    this.options.handle.setPointerCapture(event.pointerId);
  }
  moveDrag(event) {
    if (!this.drag || event.pointerId !== this.drag.pointer) return;
    const now = performance.now();
    const delta = event.clientY - this.drag.y;
    if (Math.abs(delta) > 5) this.drag.moved = true;
    this.drag.velocity = this.drag.velocity * 0.4 + (event.clientY - this.drag.lastY) / Math.max(1, now - this.drag.lastTime) * 0.6;
    this.drag.lastY = event.clientY;
    this.drag.lastTime = now;
    this.pendingHeight = Math.max(80, rubberBanded(this.drag.height - delta, 0, this.points[this.points.length - 1] * innerHeight, innerHeight));
    if (!this.frame) this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.element.style.setProperty("--bottom-sheet-height", `${this.pendingHeight}px`);
    });
  }
  cancelDrag(reset = true) {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (this.drag && this.options.handle.hasPointerCapture(this.drag.pointer)) this.options.handle.releasePointerCapture(this.drag.pointer);
    this.drag = null;
    if (reset) {
      this.heightSpring.stop();
      this.element.style.setProperty("--bottom-sheet-height", `${this.ratio * 100}dvh`);
    }
  }
  endDrag(event) {
    if (!this.drag || event.pointerId !== this.drag.pointer) return;
    const drag = this.drag;
    this.cancelDrag(false);
    this.ignoreClick = drag.moved;
    if (event.type === "pointercancel" || !drag.moved) {
      this.setSnap(this.ratio, { notify: false });
      return;
    }
    const delta = event.clientY - drag.y;
    const height = drag.height - delta;
    const velocity = performance.now() - drag.lastTime < 100 ? drag.velocity : 0;
    if (height < innerHeight * 0.4 || delta > 100 && velocity > 1.2) {
      this.dismiss({ velocity: velocity * 1e3 });
      return;
    }
    const projected = (height - velocity * 100) / innerHeight;
    this.setSnap(this.points.reduce((best, stop) => Math.abs(stop - projected) < Math.abs(best - projected) ? stop : best), { animate: true, velocity: -velocity * 1e3 });
  }
  keydown(event) {
    if (!this.active) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.dismiss();
      return;
    }
    if (event.key !== "Tab" || event.defaultPrevented) return;
    const focusable = [...this.element.querySelectorAll("button, a[href], textarea, input, select, summary, [tabindex]")].filter((element) => !element.matches(":disabled") && element.tabIndex >= 0 && !element.closest("[inert]") && element.getClientRects().length);
    const first = focusable[0], last = focusable.at(-1);
    if (!first || !last) {
      event.preventDefault();
      this.options.handle.focus();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  /** Release listeners, focus isolation, timers and component-owned styles. */
  destroy() {
    if (this.destroyed) return;
    this.cancelClose();
    if (this.active) {
      this.element.hidden = true;
      this.sync();
    }
    this.cancelDrag();
    this.heightSpring.stop();
    this.slide.set(0);
    this.listeners.abort();
    this.element.classList.remove("bottom-sheet", "bottom-sheet-active", "bottom-sheet-full");
    this.element.style.setProperty("--bottom-sheet-height", this.originalHeight);
    this.options.handle.classList.remove("bottom-sheet-handle");
    if (this.originalHandleLabel === null) this.options.handle.removeAttribute("aria-label");
    else this.options.handle.setAttribute("aria-label", this.originalHandleLabel);
    this.options.backdrop.classList.remove("bottom-sheet-backdrop");
    this.options.backdrop.hidden = true;
    this.destroyed = true;
  }
};

// node_modules/simple-icons/index.mjs
var c = '<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>';
var t = '</title><path d="';
var a = '"/></svg>';
var siDotnet = { title: ".NET", slug: "dotnet", get svg() {
  return c + ".NET" + t + this.path + a;
}, path: "M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.829 0 0 1-.869.829.868.829 0 0 1-.868-.83.868.829 0 0 1 .868-.828.868.829 0 0 1 .869.829Z", source: "https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg", hex: "512BD4", guidelines: "https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/dotnet-styleGuide-2024.pdf", license: { type: "CC0-1.0", url: "https://spdx.org/licenses/CC0-1.0" } };
var siC = { title: "C", slug: "c", get svg() {
  return c + "C" + t + this.path + a;
}, path: "M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z", source: "https://commons.wikimedia.org/wiki/File:The_C_Programming_Language_logo.svg", hex: "A8B9CC" };
var siCplusplus = { title: "C++", slug: "cplusplus", get svg() {
  return c + "C++" + t + this.path + a;
}, path: "M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z", source: "https://github.com/isocpp/logos/tree/64ef037049f87ac74875dbe72695e59118b52186", hex: "00599C" };
var siCrystal = { title: "Crystal", slug: "crystal", get svg() {
  return c + "Crystal" + t + this.path + a;
}, path: "M23.964 15.266l-8.687 8.669c-.034.035-.086.052-.121.035L3.29 20.79c-.052-.017-.087-.052-.087-.086L.007 8.856c-.018-.053 0-.087.035-.122L8.728.065c.035-.035.087-.052.121-.035l11.866 3.18c.052.017.087.052.087.086l3.18 11.848c.034.053.016.087-.018.122zm-11.64-9.433L.667 8.943c-.017 0-.035.034-.017.052l8.53 8.512c.017.017.052.017.052-.017l3.127-11.64c.017 0-.018-.035-.035-.017Z", source: "https://crystal-lang.org/media/", hex: "000000" };
var siDart = { title: "Dart", slug: "dart", get svg() {
  return c + "Dart" + t + this.path + a;
}, path: "M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z", source: "https://github.com/dart-lang/site-shared/tree/18458ff440afd3d06f04e5cb871c4c5eda29c9d5/src/_assets/image/dart/logo", hex: "0175C2" };
var siElixir = { title: "Elixir", slug: "elixir", get svg() {
  return c + "Elixir" + t + this.path + a;
}, path: "M19.793 16.575c0 3.752-2.927 7.426-7.743 7.426-5.249 0-7.843-3.71-7.843-8.29 0-5.21 3.892-12.952 8-15.647a.397.397 0 0 1 .61.371 9.716 9.716 0 0 0 1.694 6.518c.522.795 1.092 1.478 1.763 2.352.94 1.227 1.637 1.906 2.644 3.842l.015.028a7.107 7.107 0 0 1 .86 3.4z", source: "https://github.com/elixir-lang/elixir-lang.github.com/tree/031746384ee23b9be19298c92a9699c56cc05845/images/logo", hex: "8847B9", guidelines: "https://elixir-lang.org/trademarks/" };
var siFsharp = { title: "F#", slug: "fsharp", get svg() {
  return c + "F#" + t + this.path + a;
}, path: "M0 12 11.39.61v5.695L5.695 12l5.695 5.695v5.695L0 12zm7.322 0 4.068-4.068v8.136L7.322 12zM24 12 12.203.61v5.695L17.898 12l-5.695 5.695v5.695L24 12z", source: "https://foundation.fsharp.org/logo", hex: "378BBA", guidelines: "https://foundation.fsharp.org/logo" };
var siGnubash = { title: "GNU Bash", slug: "gnubash", get svg() {
  return c + "GNU Bash" + t + this.path + a;
}, path: "M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z", source: "https://github.com/odb/official-bash-logo/tree/61eff022f2dad3c7468f5deb4f06652d15f2c143", hex: "4EAA25", guidelines: "https://github.com/odb/official-bash-logo", license: { type: "MIT", url: "https://spdx.org/licenses/MIT" } };
var siGo = { title: "Go", slug: "go", get svg() {
  return c + "Go" + t + this.path + a;
}, path: "M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z", source: "https://blog.golang.org/go-brand", hex: "00ADD8", guidelines: "https://blog.golang.org/go-brand" };
var siHaxe = { title: "Haxe", slug: "haxe", get svg() {
  return c + "Haxe" + t + this.path + a;
}, path: "M23.784 0a.221.221 0 0 0-.043.003h-5.853a.221.221 0 0 0-.1.023L12 2.918 6.21.026a.221.221 0 0 0-.098-.023H.238a.221.221 0 0 0-.026 0 .221.221 0 0 0-.21.256v5.853a.221.221 0 0 0 .024.1l2.894 5.785L.026 17.79a.221.221 0 0 0-.024.099v5.84a.221.221 0 0 0 .002.078.221.221 0 0 0 .253.19h5.855a.221.221 0 0 0 .099-.023L12 21.076l5.789 2.898a.221.221 0 0 0 .099.023h5.877a.221.221 0 0 0 .232-.257V17.89a.221.221 0 0 0-.023-.1l-2.895-5.792 2.895-5.786a.221.221 0 0 0 .023-.099V.267a.221.221 0 0 0-.005-.098.221.221 0 0 0-.208-.169zM2.022.445H6.06l4.038 2.017zm15.918 0h4.038l-8.075 2.017zM.528.528l11.039 2.76-8.28 8.275-.238-.953zM23.47.535l-2.76 11.031-8.277-8.279zm.084 1.487V6.06l-2.019 4.035zm-23.11.003L2.29 9.398l.175.7L.445 6.06zM12 3.48L20.52 12l-8.517 8.516-8.241-8.234L3.48 12zm8.712 8.952l.088.351 2.672 10.688-11.04-2.76zm-17.424 0l8.274 8.274L.531 23.46l.266-1.065zm18.247 1.466l2.02 4.042v4.027zm-19.07 0l-2.02 8.08v-4.038zm7.626 7.638l-4.032 2.018H2.02zm3.818 0l8.071 2.018h-4.04z", source: "https://haxe.org/foundation/branding.html", hex: "EA8220", guidelines: "https://haxe.org/foundation/branding.html" };
var siJavascript = { title: "JavaScript", slug: "javascript", get svg() {
  return c + "JavaScript" + t + this.path + a;
}, path: "M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z", source: "https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg", hex: "F7DF1E", license: { type: "MIT", url: "https://spdx.org/licenses/MIT" } };
var siJulia = { title: "Julia", slug: "julia", get svg() {
  return c + "Julia" + t + this.path + a;
}, path: "M11.138 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zm6.431-11.138a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zM24 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0z", source: "https://github.com/JuliaLang/julia-logo-graphics/blob/b5551ca7946b4a25746c045c15fbb8806610f8d0/images/julia-dots.svg", hex: "9558B2" };
var siKotlin = { title: "Kotlin", slug: "kotlin", get svg() {
  return c + "Kotlin" + t + this.path + a;
}, path: "M24 24H0V0h24L12 12Z", source: "https://www.jetbrains.com/company/brand/logos/", hex: "7F52FF", guidelines: "https://www.jetbrains.com/company/brand/" };
var siLua = { title: "Lua", slug: "lua", get svg() {
  return c + "Lua" + t + this.path + a;
}, path: "M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z", source: "https://www.lua.org/images/", hex: "000080", guidelines: "https://www.lua.org/images/" };
var siNim = { title: "Nim", slug: "nim", get svg() {
  return c + "Nim" + t + this.path + a;
}, path: "M12.095 3.2s-.92.778-1.857 1.55c-.964-.032-2.856.199-3.88.598C5.412 4.708 4.582 4 4.582 4s-.709 1.305-1.154 2.07c-.662.377-1.325.8-1.917 1.36C.824 7.14.026 6.782 0 6.77c.911 1.967 1.524 3.936 3.19 5.12 2.654-4.483 14.983-4.07 17.691-.025 1.75-.977 2.43-3.078 3.119-5.018-.075.026-1.012.362-1.619.61-.363-.423-1.217-1.072-1.702-1.385a96.008 96.008 0 00-1.131-2.122s-.794.632-1.715 1.322c-1.243-.246-2.747-.544-4.012-.47A52.988 52.988 0 0112.095 3.2zM.942 10.95l2.189 5.67c3.801 5.367 13.508 5.74 17.74.105 1.001-2.415 2.352-5.808 2.352-5.808-1.086 1.72-2.852 2.909-3.94 3.549-.774.453-2.558.727-2.558.727l-4.684-2.597-4.71 2.545s-1.761-.303-2.558-.701c-1.608-.92-2.69-2.004-3.83-3.49z", source: "https://nim-lang.org", hex: "FFE953" };
var siOpenjdk = { title: "OpenJDK", slug: "openjdk", get svg() {
  return c + "OpenJDK" + t + this.path + a;
}, path: "M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z", source: "https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg", hex: "000000", license: { type: "BSD-3-Clause", url: "https://spdx.org/licenses/BSD-3-Clause" } };
var siPhp = { title: "PHP", slug: "php", get svg() {
  return c + "PHP" + t + this.path + a;
}, path: "M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z", source: "https://php.net/download-logos.php", hex: "777BB4", license: { type: "CC-BY-SA-4.0", url: "https://spdx.org/licenses/CC-BY-SA-4.0" } };
var siPython = { title: "Python", slug: "python", get svg() {
  return c + "Python" + t + this.path + a;
}, path: "M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088", source: "https://www.python.org/community/logos/", hex: "3776AB", guidelines: "https://www.python.org/community/logos/" };
var siRuby = { title: "Ruby", slug: "ruby", get svg() {
  return c + "Ruby" + t + this.path + a;
}, path: "M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z", source: "https://www.ruby-lang.org/en/about/logo/", hex: "CC342D", license: { type: "CC-BY-SA-2.5", url: "https://spdx.org/licenses/CC-BY-SA-2.5" } };
var siRust = { title: "Rust", slug: "rust", get svg() {
  return c + "Rust" + t + this.path + a;
}, path: "M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z", source: "https://www.rust-lang.org", hex: "000000", guidelines: "https://www.rust-lang.org/policies/media-guide", license: { type: "CC-BY-SA-4.0", url: "https://spdx.org/licenses/CC-BY-SA-4.0" } };
var siScala = { title: "Scala", slug: "scala", get svg() {
  return c + "Scala" + t + this.path + a;
}, path: "M4.589 24c4.537 0 13.81-1.516 14.821-3v-5.729c-.957 1.408-10.284 2.912-14.821 2.912V24zM4.589 16.365c4.537 0 13.81-1.516 14.821-3V7.636c-.957 1.408-10.284 2.912-14.821 2.912v5.817zM4.589 8.729c4.537 0 13.81-1.516 14.821-3V0C18.453 1.408 9.126 2.912 4.589 2.912v5.817z", source: "https://www.scala-lang.org", hex: "DC322F" };
var siSwift = { title: "Swift", slug: "swift", get svg() {
  return c + "Swift" + t + this.path + a;
}, path: "M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z", source: "https://developer.apple.com/swift/resources/", hex: "F05138", guidelines: "https://developer.apple.com/swift/resources/" };
var siTypescript = { title: "TypeScript", slug: "typescript", get svg() {
  return c + "TypeScript" + t + this.path + a;
}, path: "M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z", source: "https://www.typescriptlang.org/branding", hex: "3178C6", guidelines: "https://www.typescriptlang.org/branding" };
var siZig = { title: "Zig", slug: "zig", get svg() {
  return c + "Zig" + t + this.path + a;
}, path: "m23.53 1.02-7.686 3.45h-7.06l-2.98 3.452h7.173L.47 22.98l7.681-3.607h7.065v-.002l2.978-3.45-7.148-.001 12.482-14.9zM0 4.47v14.901h1.883l2.98-3.45H3.451v-8h.942l2.824-3.45H0zm22.117 0-2.98 3.608h1.412v7.844h-.942l-2.98 3.45H24V4.47h-1.883z", source: "https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg", hex: "F7A41D", license: { type: "CC-BY-SA-4.0", url: "https://spdx.org/licenses/CC-BY-SA-4.0" } };

// node_modules/lucide-static/icons/search.svg
var search_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-search"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m21 21-4.34-4.34" />\n  <circle cx="11" cy="11" r="8" />\n</svg>\n';

// node_modules/lucide-static/icons/sliders-horizontal.svg
var sliders_horizontal_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-sliders-horizontal"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M10 5H3" />\n  <path d="M12 19H3" />\n  <path d="M14 3v4" />\n  <path d="M16 17v4" />\n  <path d="M21 12h-9" />\n  <path d="M21 19h-5" />\n  <path d="M21 5h-7" />\n  <path d="M8 10v4" />\n  <path d="M8 12H3" />\n</svg>\n';

// node_modules/lucide-static/icons/refresh-cw.svg
var refresh_cw_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-refresh-cw"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />\n  <path d="M21 3v5h-5" />\n  <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />\n  <path d="M8 16H3v5" />\n</svg>\n';

// node_modules/lucide-static/icons/plus.svg
var plus_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-plus"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M5 12h14" />\n  <path d="M12 5v14" />\n</svg>\n';

// node_modules/lucide-static/icons/x.svg
var x_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-x"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M18 6 6 18" />\n  <path d="m6 6 12 12" />\n</svg>\n';

// node_modules/lucide-static/icons/list-filter.svg
var list_filter_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-list-filter"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M2 5h20" />\n  <path d="M6 12h12" />\n  <path d="M9 19h6" />\n</svg>\n';

// node_modules/lucide-static/icons/star.svg
var star_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-star"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />\n</svg>\n';

// node_modules/lucide-static/icons/git-fork.svg
var git_fork_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-git-fork"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="18" r="3" />\n  <circle cx="6" cy="6" r="3" />\n  <circle cx="18" cy="6" r="3" />\n  <path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9" />\n  <path d="M12 12v3" />\n</svg>\n';

// node_modules/lucide-static/icons/calendar.svg
var calendar_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-calendar"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M8 2v3" />\n  <path d="M16 2v3" />\n  <rect x="3" y="3" width="18" height="18" rx="2" />\n  <path d="M3 9h18" />\n</svg>\n';

// node_modules/lucide-static/icons/boxes.svg
var boxes_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-boxes"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z" />\n  <path d="m7 16.5-4.74-2.85" />\n  <path d="m7 16.5 5-3" />\n  <path d="M7 16.5v5.17" />\n  <path d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z" />\n  <path d="m17 16.5-5-3" />\n  <path d="m17 16.5 4.74-2.85" />\n  <path d="M17 16.5v5.17" />\n  <path d="M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z" />\n  <path d="M12 8 7.26 5.15" />\n  <path d="m12 8 4.74-2.85" />\n  <path d="M12 13.5V8" />\n</svg>\n';

// node_modules/lucide-static/icons/code-xml.svg
var code_xml_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-code-xml"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m18 16 4-4-4-4" />\n  <path d="m6 8-4 4 4 4" />\n  <path d="m14.5 4-5 16" />\n</svg>\n';

// frontend/ts/catalog-icons.ts
var icons = {
  search: search_default,
  star: star_default,
  calendar: calendar_default,
  boxes: boxes_default,
  "git-fork": git_fork_default,
  "sliders-horizontal": sliders_horizontal_default,
  "refresh-cw": refresh_cw_default,
  plus: plus_default,
  x: x_default,
  "list-filter": list_filter_default
};
var languages = {
  c: siC,
  "c++": siCplusplus,
  "c#": siDotnet,
  "f#": siFsharp,
  crystal: siCrystal,
  dart: siDart,
  elixir: siElixir,
  go: siGo,
  haxe: siHaxe,
  java: siOpenjdk,
  javascript: siJavascript,
  julia: siJulia,
  kotlin: siKotlin,
  lua: siLua,
  nim: siNim,
  php: siPhp,
  python: siPython,
  ruby: siRuby,
  rust: siRust,
  scala: siScala,
  shell: siGnubash,
  swift: siSwift,
  typescript: siTypescript,
  zig: siZig
};
function renderIcons(root = document) {
  for (const slot of root.querySelectorAll("[data-icon], [data-language-icon]")) {
    const language = slot.dataset.languageIcon;
    const brand = language && languages[language.toLowerCase()];
    slot.innerHTML = language ? brand ? brand.svg : code_xml_default : icons[slot.dataset.icon ?? ""] ?? "";
    slot.setAttribute("aria-hidden", "true");
  }
}

// frontend/ts/discord-library-catalog.ts
renderIcons();
var panel = document.getElementById("catalog-filters");
var opener = document.getElementById("open-catalog-filters");
var close = document.getElementById("close-catalog-filters");
var handle = document.getElementById("catalog-filter-handle");
var backdrop = document.getElementById("catalog-filter-backdrop");
if (panel && opener instanceof HTMLButtonElement && close instanceof HTMLButtonElement && handle instanceof HTMLButtonElement && backdrop instanceof HTMLButtonElement) {
  const breakpoint = "(max-width: 720px)";
  const media = matchMedia(breakpoint);
  panel.hidden = media.matches;
  handle.hidden = false;
  const sheet = new BottomSheet(panel, {
    breakpoint,
    handle,
    backdrop,
    labelledBy: "catalog-filter-title",
    initialFocus: close,
    snapPoints: [0.42, 0.66, 0.92, 1],
    initialSnap: 0.42
  });
  const updateLayout = () => {
    opener.hidden = !media.matches;
    close.hidden = !media.matches;
    if (media.matches) {
      void sheet.close({ animate: false });
    } else {
      sheet.open();
    }
  };
  updateLayout();
  media.addEventListener("change", updateLayout);
  opener.addEventListener("click", () => {
    sheet.setSnap(0.42, { notify: false });
    sheet.open();
    sheet.animateEntrance();
  });
  close.addEventListener("click", () => void sheet.dismiss());
}
var detailsPanel = document.getElementById("library-sheet");
var detailsBody = document.getElementById("library-sheet-content");
var detailsClose = document.querySelector("#library-sheet-close");
var detailsHandle = document.querySelector("#library-sheet-handle");
var detailsBackdrop = document.querySelector("#library-sheet-backdrop");
var detailsTitle = document.getElementById("library-sheet-title");
if (detailsPanel && detailsBody && detailsClose && detailsHandle && detailsBackdrop && detailsTitle) {
  let pending;
  const sheet = new BottomSheet(detailsPanel, {
    breakpoint: "(min-width: 0px)",
    handle: detailsHandle,
    backdrop: detailsBackdrop,
    labelledBy: detailsTitle.id,
    initialFocus: detailsClose,
    snapPoints: [0.42, 0.64, 0.88, 1],
    initialSnap: 0.42,
    onDismiss: () => {
      pending?.abort();
      if (history.state?.catalogDetail) history.back();
    }
  });
  const show = async (href, navigate) => {
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    if (navigate) {
      if (history.state?.catalogDetail) history.replaceState({ catalogDetail: true }, "", href);
      else history.pushState({ catalogDetail: true }, "", href);
    }
    detailsBody.textContent = "Loading library\u2026";
    detailsBody.setAttribute("aria-busy", "true");
    detailsTitle.textContent = "Library details";
    if (!sheet.active) {
      sheet.setSnap(0.42, { notify: false });
      sheet.open();
      sheet.animateEntrance();
    }
    try {
      const response = await fetch(href, { signal: controller.signal });
      if (!response.ok) throw new Error("Could not load library details.");
      const document2 = new DOMParser().parseFromString(await response.text(), "text/html");
      const fragment = document2.querySelector("[data-library-details]");
      if (!fragment) throw new Error("Library details are unavailable.");
      if (controller.signal.aborted) return;
      detailsTitle.textContent = fragment.querySelector("h1")?.textContent?.trim() || "Library details";
      detailsBody.replaceChildren(fragment);
      detailsBody.scrollTop = 0;
      detailsBody.removeAttribute("aria-busy");
      renderIcons(detailsBody);
      detailsClose.focus({ preventScroll: true });
    } catch {
      if (!controller.signal.aborted) location.assign(href);
    }
  };
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target instanceof Element ? event.target.closest("a[data-library-link]") : null;
    if (!link || link.origin !== location.origin) return;
    event.preventDefault();
    void show(link.href, true);
  });
  detailsClose.addEventListener("click", () => void sheet.dismiss());
  window.addEventListener("popstate", () => {
    pending?.abort();
    if (history.state?.catalogDetail) void show(location.href, false);
    else void sheet.close();
  });
}
var searchInput = document.querySelector("#catalog-search-input");
var suggestions = document.getElementById("catalog-suggestions");
var index = document.getElementById("catalog-search-index");
if (searchInput && suggestions && index) {
  const entries = JSON.parse(index.textContent ?? "[]");
  let links = [];
  let active = -1;
  searchInput.setAttribute("role", "combobox");
  searchInput.setAttribute("aria-autocomplete", "list");
  searchInput.setAttribute("aria-controls", suggestions.id);
  searchInput.setAttribute("aria-expanded", "false");
  const hide = () => {
    suggestions.hidden = true;
    active = -1;
    searchInput.setAttribute("aria-expanded", "false");
    searchInput.removeAttribute("aria-activedescendant");
  };
  const select = (offset) => {
    active = (offset + links.length) % links.length;
    links.forEach((link, index2) => link.parentElement?.setAttribute("aria-selected", String(index2 === active)));
    const option = links[active].parentElement;
    if (option) {
      searchInput.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    }
  };
  const update = () => {
    const value = searchInput.value.trim().toLowerCase();
    if (value.length < 2) return hide();
    const terms = value.split(/\s+/);
    const matches = entries.flatMap((entry) => {
      const name = entry.name.toLowerCase();
      const repo = entry.repo.toLowerCase();
      const haystack = `${name} ${repo} ${entry.lang.toLowerCase()}`;
      if (!terms.every((term) => haystack.includes(term))) return [];
      return [{ entry, score: name === value ? 4 : name.startsWith(value) ? 3 : repo.startsWith(value) ? 2 : 1 }];
    }).sort((a2, b) => b.score - a2.score || b.entry.stars - a2.entry.stars).slice(0, 7);
    if (!matches.length) return hide();
    suggestions.replaceChildren();
    links = matches.map(({ entry }, i) => {
      const option = document.createElement("li");
      option.id = `catalog-option-${i}`;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      const link = document.createElement("a");
      link.href = entry.href;
      link.className = "button";
      link.dataset.libraryLink = "";
      link.tabIndex = -1;
      const icon = document.createElement("span");
      icon.dataset.languageIcon = entry.lang;
      const text = document.createElement("span");
      const title = document.createElement("strong");
      title.textContent = entry.name;
      const repo = document.createElement("small");
      repo.textContent = entry.repo;
      text.append(title, repo);
      link.append(icon, text);
      option.append(link);
      suggestions.append(option);
      return link;
    });
    active = -1;
    renderIcons(suggestions);
    suggestions.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
    searchInput.removeAttribute("aria-activedescendant");
  };
  searchInput.addEventListener("input", update);
  searchInput.addEventListener("focus", update);
  searchInput.addEventListener("blur", hide);
  suggestions.addEventListener("mousedown", (event) => event.preventDefault());
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !suggestions.hidden) {
      event.preventDefault();
      hide();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (suggestions.hidden) update();
      if (suggestions.hidden || !links.length) return;
      event.preventDefault();
      select(event.key === "ArrowDown" ? active + 1 : active < 0 ? links.length - 1 : active - 1);
    } else if (event.key === "Enter" && !suggestions.hidden && active >= 0) {
      event.preventDefault();
      links[active].click();
      hide();
    }
  });
  suggestions.addEventListener("click", hide);
}
var fontSelect = document.querySelector("#catalog-font");
var artworkToggle = document.querySelector("#catalog-artwork");
var fontChoices = /* @__PURE__ */ new Set(["discord", "system", "serif"]);
var savedFont = null;
var savedArtwork = null;
try {
  savedFont = localStorage.getItem("catalog-font");
  savedArtwork = localStorage.getItem("catalog-artwork");
} catch {
}
var setAppearance = (font2, artwork) => {
  document.documentElement.dataset.catalogFont = font2;
  document.documentElement.dataset.catalogArtwork = artwork ? "on" : "off";
};
var font = savedFont && fontChoices.has(savedFont) ? savedFont : "discord";
setAppearance(font, savedArtwork !== "off");
if (fontSelect && artworkToggle) {
  fontSelect.value = font;
  artworkToggle.checked = savedArtwork !== "off";
  const apply = () => {
    setAppearance(fontSelect.value, artworkToggle.checked);
    try {
      localStorage.setItem("catalog-font", fontSelect.value);
      localStorage.setItem("catalog-artwork", artworkToggle.checked ? "on" : "off");
    } catch {
    }
  };
  fontSelect.addEventListener("change", apply);
  artworkToggle.addEventListener("change", apply);
}
for (const avatar of document.querySelectorAll(".repo-avatar")) {
  const useFallback = () => {
    avatar.hidden = true;
    avatar.parentElement?.classList.remove("has-avatar");
  };
  avatar.addEventListener("error", useFallback, { once: true });
  if (avatar.complete && !avatar.naturalWidth) useFallback();
}
var additionForm = document.querySelector("#suggest-library");
document.querySelector('a[href="#suggest-library-repository"]')?.addEventListener("click", () => {
  if (additionForm) additionForm.open = true;
});
