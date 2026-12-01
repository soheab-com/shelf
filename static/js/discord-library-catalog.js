// node_modules/@soheab-com/liquid-glass-navbar/dist/index.js
function watchScrollDirection(options, onChange) {
  const resolve = typeof options.source === "function" ? options.source : () => options.source;
  const source = resolve() ?? window;
  const threshold = Math.max(1, options.threshold ?? 16);
  const listeners = new AbortController();
  const read = () => {
    if (source instanceof HTMLElement) {
      return Math.max(0, Math.min(source.scrollTop, source.scrollHeight - source.clientHeight));
    }
    const root = document.scrollingElement ?? document.documentElement;
    return Math.max(0, Math.min(scrollY, root.scrollHeight - innerHeight));
  };
  let compact = false;
  let turn = read();
  let frame = 0;
  source.addEventListener(
    "scroll",
    () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const top = read();
        if (!compact) {
          turn = Math.min(turn, top);
          if (top - turn < threshold) return;
          compact = true;
        } else {
          turn = Math.max(turn, top);
          if (turn - top < threshold && top > 0) return;
          compact = false;
        }
        turn = top;
        onChange(compact);
      });
    },
    { passive: true, signal: listeners.signal }
  );
  return () => {
    listeners.abort();
    cancelAnimationFrame(frame);
  };
}
function readBackdrop(nav, regions) {
  const box = nav.getBoundingClientRect();
  const area = box.width * box.height;
  let dark = 0;
  let light = 0;
  let busy = false;
  if (!area) return { tone: "light", busy: false };
  for (const region of regions) {
    const traits = (region.getAttribute("data-navbar-backdrop") ?? "").split(/\s+/);
    const rect = region.getBoundingClientRect();
    const width = Math.min(rect.right, box.right) - Math.max(rect.left, box.left);
    const height = Math.min(rect.bottom, box.bottom) - Math.max(rect.top, box.top);
    if (width <= 0 || height <= 0) continue;
    const share = width * height / area;
    if (traits.includes("dark")) dark += share;
    if (traits.includes("light")) light += share;
    if (traits.includes("busy") && share > 0.18) busy = true;
  }
  return { tone: dark >= 0.5 && dark > light ? "dark" : "light", busy };
}
function createBackdropTint(nav, disposer, refraction) {
  let transparency;
  let contrast;
  let backdropSignal;
  let backdrop = { tone: "light", busy: false };
  let appliedTint = null;
  let contrastWatch;
  let contrastFrame = 0;
  function applyTint() {
    const adaptive = contrast?.adaptiveTint;
    const busyTint = typeof adaptive === "object" ? adaptive.busy ?? 34 : 34;
    const value = adaptive && backdrop.busy ? Math.min(transparency ?? 60, busyTint) : transparency;
    if (value === appliedTint) return;
    appliedTint = value;
    nav.classList.toggle("lg-navbar--custom-tint", value !== void 0);
    nav.classList.toggle("lg-navbar--clear", value === 100);
    refraction?.setTransparency(value);
    if (value === void 0) nav.style.removeProperty("--lg-nav-tint");
    else nav.style.setProperty("--lg-nav-tint", String(1 - value / 100));
  }
  function regions() {
    const source = contrast?.regions ?? "[data-navbar-backdrop]";
    return typeof source === "string" ? document.querySelectorAll(source) : source();
  }
  function update() {
    if (!contrast && !backdropSignal) {
      if (nav.hasAttribute("data-lg-navbar-backdrop")) nav.removeAttribute("data-lg-navbar-backdrop");
      nav.classList.remove("lg-navbar--busy");
      backdrop = { tone: "light", busy: false };
      applyTint();
      return;
    }
    const detected = contrast ? readBackdrop(nav, regions()) : { tone: "light", busy: false };
    backdrop = { tone: backdropSignal?.tone ?? detected.tone, busy: backdropSignal?.busy ?? detected.busy };
    if (nav.getAttribute("data-lg-navbar-backdrop") !== backdrop.tone)
      nav.setAttribute("data-lg-navbar-backdrop", backdrop.tone);
    nav.classList.toggle("lg-navbar--busy", backdrop.busy);
    applyTint();
  }
  function schedule() {
    if (!contrastFrame)
      contrastFrame = disposer.frame(() => {
        contrastFrame = 0;
        update();
      });
  }
  return {
    setTransparency(percentage) {
      if (percentage !== void 0 && (!Number.isFinite(percentage) || percentage < 0 || percentage > 100)) {
        throw new RangeError("Navbar transparency must be between 0 and 100.");
      }
      transparency = percentage;
      applyTint();
    },
    setContrast(value) {
      contrast = value === true ? {} : value || void 0;
      nav.classList.toggle("lg-navbar--no-halo", contrast?.halo === false);
      nav.classList.toggle("lg-navbar--no-glow", contrast?.glow === false);
      contrastWatch?.abort();
      contrastWatch = void 0;
      if (contrast) {
        contrastWatch = new AbortController();
        const watch = { passive: true, capture: true, signal: contrastWatch.signal };
        addEventListener("scroll", schedule, watch);
        addEventListener("resize", schedule, watch);
      }
      update();
    },
    setBackdrop(next) {
      backdropSignal = next && (next.tone !== void 0 || next.busy !== void 0) ? { ...next } : void 0;
      update();
    },
    update,
    destroy() {
      contrastWatch?.abort();
    }
  };
}
var reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
var moving = /* @__PURE__ */ new Set();
var watchingVisibility = false;
function settleWhenHidden(settle) {
  moving.add(settle);
  if (watchingVisibility || typeof document === "undefined") return;
  watchingVisibility = true;
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    for (const settleSpring of [...moving]) settleSpring();
  });
}
function createSpring(initial, onUpdate, { response = 0.35, dampingRatio = 1, precision = 0.1, onRest } = {}) {
  const stiffness = (2 * Math.PI / response) ** 2;
  const damping = 4 * Math.PI * dampingRatio / response;
  let value = initial, velocity = 0, target = initial, frame = 0, last = 0;
  const settle = () => {
    cancelAnimationFrame(frame);
    rest();
  };
  const rest = () => {
    moving.delete(settle);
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
        settleWhenHidden(settle);
      }
    },
    set(next) {
      moving.delete(settle);
      cancelAnimationFrame(frame);
      frame = 0;
      value = target = next;
      velocity = 0;
      onUpdate(value);
    },
    stop() {
      moving.delete(settle);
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
var badgeSequence = 0;
function createBadges(animate) {
  const entries = /* @__PURE__ */ new Map();
  function pop(node, from, to, onRest) {
    if (!animate()) {
      onRest?.();
      return;
    }
    const spring = createSpring(
      from,
      (value) => {
        node.style.scale = String(Math.max(0, value));
      },
      {
        response: 0.38,
        dampingRatio: 0.5,
        precision: 2e-3,
        onRest: () => {
          node.style.removeProperty("scale");
          onRest?.();
        }
      }
    );
    spring.set(from);
    spring.to(to);
  }
  function set(item, badge) {
    const existing = entries.get(item);
    const shown = badge && !("count" in badge && badge.count <= 0) ? badge : null;
    if (existing) {
      existing.text.remove();
      if (existing.describedBy === null) item.removeAttribute("aria-describedby");
      else item.setAttribute("aria-describedby", existing.describedBy);
      entries.delete(item);
      if (!shown) {
        const node2 = existing.badge;
        pop(node2, 1, 0, () => node2.remove());
      }
    }
    if (!shown) return;
    const node = existing?.badge ?? document.createElement("span");
    const before = node.textContent + (node.dataset.kind ?? "") + (node.dataset.tone ?? "");
    node.className = "lg-navbar__badge";
    node.setAttribute("aria-hidden", "true");
    delete node.dataset.tone;
    const text = document.createElement("span");
    text.className = "lg-navbar__sr";
    text.id = `lg-navbar-badge-${++badgeSequence}`;
    if ("count" in shown) {
      const max = shown.max ?? 99;
      node.dataset.kind = "count";
      node.textContent = shown.count > max ? `${max}+` : String(shown.count);
      text.textContent = shown.label ?? `${shown.count} new`;
    } else if ("dot" in shown) {
      node.dataset.kind = "dot";
      node.textContent = "";
      text.textContent = shown.label ?? "New";
    } else {
      node.dataset.kind = "status";
      node.dataset.tone = shown.status;
      node.textContent = "";
      text.textContent = shown.label;
    }
    const describedBy = item.getAttribute("aria-describedby");
    if (!existing) item.append(node);
    item.append(text);
    item.setAttribute("aria-describedby", [describedBy, text.id].filter(Boolean).join(" "));
    entries.set(item, { badge: node, text, describedBy });
    if (!existing) pop(node, 0, 1);
    else if (before !== node.textContent + (node.dataset.kind ?? "") + (node.dataset.tone ?? "")) pop(node, 1.35, 1);
  }
  return {
    entries,
    set,
    forget: (item) => {
      entries.delete(item);
    },
    destroy() {
      for (const [item, entry] of entries) {
        entry.badge.remove();
        entry.text.remove();
        if (entry.describedBy === null) item.removeAttribute("aria-describedby");
        else item.setAttribute("aria-describedby", entry.describedBy);
      }
      entries.clear();
    }
  };
}
var ITEM_SELECTOR = ":scope > button, :scope > a[href]";
var CONTEXT = "data-navbar-context";
var ELLIPSIS = "M5 12h.01M12 12h.01M19 12h.01";
var VERTICAL_ELLIPSIS = "M12 5h.01M12 12h.01M12 19h.01";
var sectionSelector = ":scope > [data-navbar-section]";
var buttonsIn = (section) => [...section.querySelectorAll(ITEM_SELECTOR)];
var isAction = (button) => button.hasAttribute("data-navbar-action");
var allowsSwipe = (button) => !button.closest("[data-navbar-no-swipe]");
var isAvailable = (button) => !button.hidden && !(button instanceof HTMLButtonElement && button.disabled) && // Hidden by the page's own CSS (display: none), for example an item that moved into a "More" menu.
!button.closest("[inert]") && button.getClientRects().length > 0 && !(button.hasAttribute("data-navbar-hide-icon") && button.hasAttribute("data-navbar-hide-label"));
var rowOf = (element) => {
  const value = Number(element.getAttribute("data-navbar-row"));
  return Number.isFinite(value) && value > 0 ? value : void 0;
};
var px = (value) => parseFloat(value) || 0;
function svgIcon(path) {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  for (const [name, value] of Object.entries({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2.6",
    "stroke-linecap": "round",
    "aria-hidden": "true"
  }))
    svg.setAttribute(name, value);
  svg.setAttribute("data-navbar-icon", "");
  const line = document.createElementNS(namespace, "path");
  line.setAttribute("d", path);
  svg.append(line);
  return svg;
}
function overflowSettings(value) {
  if (!value) return void 0;
  if (value === true) return { style: "menu" };
  if (typeof value === "string") return { style: value };
  return value;
}
function createContextActions(nav, colorVariables, deps) {
  let context;
  function show(nodes, contextOptions = {}) {
    if (context) hide(false);
    deps.closePopovers();
    const focusInside = nav.contains(document.activeElement);
    const placement = contextOptions.placement ?? "replace";
    const target = placement instanceof HTMLElement ? placement : void 0;
    if (target && (!nav.contains(target) || target === nav))
      throw new Error("The placement must be a section or item of this navbar.");
    const loose = target !== void 0 && !target.hasAttribute("data-navbar-section");
    const restore = nodes.map((node) => ({ node, className: node.className, style: node.getAttribute("style") }));
    let back;
    if (contextOptions.back) {
      const settings = contextOptions.back === true ? {} : contextOptions.back;
      back = document.createElement("button");
      back.type = "button";
      back.className = "lg-navbar__back";
      for (const name of ["data-navbar-action", "data-navbar-generated", "data-navbar-overflow"])
        back.setAttribute(name, name === "data-navbar-overflow" ? "never" : "");
      const icon = settings.icon ? settings.icon.cloneNode(true) : svgIcon("M15 5l-7 7 7 7");
      icon.setAttribute("data-navbar-icon", "");
      icon.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.setAttribute("data-navbar-label", "");
      text.textContent = settings.label ?? "Back";
      back.append(icon, text);
    }
    const inserted = [];
    const queue = back ? [back, ...nodes] : [...nodes];
    if (loose) inserted.push(...queue);
    else {
      let run;
      for (const node of queue) {
        if (node.hasAttribute("data-navbar-section")) {
          run = void 0;
          inserted.push(node);
          continue;
        }
        if (!run) {
          run = document.createElement("div");
          run.setAttribute("data-navbar-section", "");
          run.setAttribute("data-navbar-generated", "");
          inserted.push(run);
        }
        run.append(node);
      }
    }
    const look = contextOptions.look;
    for (const node of inserted) {
      node.setAttribute(CONTEXT, "");
      if (contextOptions.className) node.classList.add(...contextOptions.className.split(/\s+/).filter(Boolean));
      if (!look) continue;
      for (const [key, variable] of Object.entries(colorVariables)) {
        const value = look.colors?.[key];
        if (value) node.style.setProperty(variable, value);
      }
      if (look.background !== void 0 && CSS.supports("background", look.background))
        node.style.setProperty("--lg-nav-background", look.background);
      if (look.transparency !== void 0)
        node.style.setProperty("--lg-nav-tint", String(1 - Math.min(100, Math.max(0, look.transparency)) / 100));
    }
    context = {
      inserted,
      restore,
      back,
      replace: placement === "replace",
      hidden: target,
      onBack: contextOptions.onBack,
      current: deps.items().find((button) => button.getAttribute("aria-current") === "page"),
      label: nav.getAttribute("aria-label")
    };
    if (placement === "replace") {
      nav.append(...inserted);
      nav.classList.add("lg-navbar--context");
      nav.classList.remove("lg-navbar--multirow", "lg-navbar--wrap", "lg-navbar--split");
      nav.style.removeProperty("--_lg-rows-width");
    } else if (placement === "start") {
      const first = [...nav.children].find((child) => child.matches("[data-navbar-section], button, a[href]"));
      for (const node of inserted) nav.insertBefore(node, first ?? null);
    } else if (placement === "end") {
      nav.append(...inserted);
    } else if (target) {
      target.after(...inserted);
      target.setAttribute("data-navbar-context-hidden", "");
    }
    if (contextOptions.label) nav.setAttribute("aria-label", contextOptions.label);
    deps.sync();
    if (focusInside)
      (back ?? deps.items().find((item) => inserted.some((node) => node.contains(item)) && isAvailable(item)))?.focus({
        preventScroll: true
      });
  }
  function hide(focus = true) {
    if (!context) return;
    const { inserted, restore, current, label, hidden, back } = context;
    const focusInside = inserted.some((node) => node.contains(document.activeElement));
    for (const node of inserted) {
      for (const marked of node.querySelectorAll('[aria-current="page"]')) marked.removeAttribute("aria-current");
      if (node.getAttribute("aria-current") === "page") node.removeAttribute("aria-current");
      node.remove();
    }
    back?.remove();
    for (const { node, className, style } of restore) {
      node.remove();
      node.removeAttribute(CONTEXT);
      node.className = className;
      if (style === null) node.removeAttribute("style");
      else node.setAttribute("style", style);
    }
    hidden?.removeAttribute("data-navbar-context-hidden");
    context = void 0;
    nav.classList.remove("lg-navbar--context");
    if (label === null) nav.removeAttribute("aria-label");
    else nav.setAttribute("aria-label", label);
    if (current?.isConnected) deps.markCurrent(current);
    deps.sync();
    if (focus && focusInside)
      (current && isAvailable(current) ? current : deps.lastMore() ?? deps.items().find(isAvailable))?.focus({
        preventScroll: true
      });
  }
  return {
    get state() {
      return context;
    },
    show,
    hide
  };
}
var groups = /* @__PURE__ */ new Map();
function bindHoverNavigation(nav, options, itemAt, enabled, signal, hooks) {
  const group = options.group ? groups.get(options.group) ?? /* @__PURE__ */ new Set() : void 0;
  const bar = { itemAt, enabled, hooks };
  if (group && options.group) {
    if (options.swipe !== false) nav.classList.add("lg-navbar--hover-group");
    group.add(bar);
    groups.set(options.group, group);
  }
  function hit(target, dragging) {
    const own = itemAt(target);
    if (own || !dragging || !group) return own;
    for (const other of group) {
      if (other === bar || !other.enabled()) continue;
      const item2 = other.itemAt(target);
      if (item2) return item2;
    }
    return void 0;
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let start;
  let touchPointer;
  let finger;
  let item;
  let pending;
  let origin;
  let previewing = false;
  let x = 0;
  let y = 0;
  let handedTo;
  function handOff(next) {
    const owner = next && group && !itemAt(next) ? [...group].find((other) => other !== bar && other.enabled() && other.itemAt(next)) : void 0;
    if (handedTo && handedTo !== owner) handedTo.hooks?.handoff(void 0);
    if (owner) owner.hooks?.handoff(next);
    if (Boolean(owner) !== Boolean(handedTo)) hooks?.away(Boolean(owner));
    handedTo = owner;
  }
  function end(restore) {
    handOff(void 0);
    clearTimeout(pending);
    item = void 0;
    const previous = origin;
    origin = void 0;
    if (!previewing) return;
    previewing = false;
    if (restore && !options.keep) {
      for (const { scroller, x: x2, y: y2 } of previous ?? []) {
        scroller.scrollTo({ left: x2, top: y2, behavior: reduced.matches ? "instant" : "smooth" });
      }
      options.onPreviewEnd?.();
    }
  }
  function preview(next, dragging) {
    if (options.onPreview) {
      previewing = true;
      options.onPreview(next);
      return;
    }
    if (!(next instanceof HTMLAnchorElement)) return;
    const destination = new URL(next.href);
    const current = new URL(location.href);
    if (!destination.hash || destination.origin !== current.origin || destination.pathname !== current.pathname || destination.search !== current.search)
      return;
    let id;
    try {
      id = decodeURIComponent(destination.hash.slice(1));
    } catch {
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    origin ??= [{ scroller: window, x: scrollX, y: scrollY }];
    for (let parent = target.parentElement; parent && parent !== document.scrollingElement; parent = parent.parentElement) {
      if (!origin.some(({ scroller }) => scroller === parent) && (parent.scrollHeight > parent.clientHeight || parent.scrollWidth > parent.clientWidth)) {
        origin.push({ scroller: parent, x: parent.scrollLeft, y: parent.scrollTop });
      }
    }
    previewing = true;
    target.scrollIntoView({ block: "start", behavior: dragging || reduced.matches ? "instant" : "smooth" });
  }
  function track(event, dragging = false) {
    x = event.clientX;
    y = event.clientY;
    const next = enabled() ? hit(document.elementFromPoint(x, y), dragging) : void 0;
    if (!next) {
      end(true);
      return;
    }
    if (dragging) handOff(next);
    if (item === next) return;
    clearTimeout(pending);
    item = next;
    const delay = Number.isFinite(options.delay) ? Math.max(0, options.delay ?? 0) : 0;
    const dwell = () => {
      if (enabled() && hit(document.elementFromPoint(x, y), dragging) === next) preview(next, dragging);
    };
    if (delay) pending = setTimeout(dwell, delay);
    else dwell();
  }
  const hover = (event) => {
    if (event.pointerType !== "touch" && !event.buttons) track(event);
  };
  nav.addEventListener("pointerover", hover, { signal });
  nav.addEventListener("pointermove", hover, { signal });
  nav.addEventListener(
    "pointerleave",
    () => {
      if (!start && !finger) end(true);
    },
    { signal }
  );
  nav.addEventListener(
    "pointerdown",
    (event) => {
      end(false);
      if (options.swipe !== false && event.pointerType === "touch" && event.isPrimary) touchPointer = event.pointerId;
      if (options.swipe !== false && event.pointerType !== "touch" && event.isPrimary && event.button === 0 && event.target instanceof Element && itemAt(event.target)) {
        start = { id: event.pointerId, x: event.clientX, y: event.clientY };
      }
    },
    { signal }
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (start?.id === event.pointerId && Math.hypot(start.x - event.clientX, start.y - event.clientY) >= 8)
        track(event, true);
    },
    { signal, passive: true }
  );
  window.addEventListener(
    "pointerup",
    (event) => {
      if (start?.id !== event.pointerId && !(finger && touchPointer === event.pointerId)) return;
      const point = document.elementFromPoint(event.clientX, event.clientY);
      const own = itemAt(point);
      const target = enabled() ? hit(point, true) : void 0;
      const initial = start ?? finger;
      start = void 0;
      if (target && !own && initial && Math.hypot(event.clientX - initial.x, event.clientY - initial.y) >= 8) {
        finger = void 0;
        event.stopImmediatePropagation();
        window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: event.pointerId }));
        target.click();
        end(false);
      } else if (event.pointerType !== "touch") {
        end(!own);
      }
    },
    { capture: true, signal }
  );
  window.addEventListener(
    "pointercancel",
    (event) => {
      if (start?.id !== event.pointerId) return;
      start = void 0;
      end(true);
    },
    { signal }
  );
  nav.addEventListener(
    "touchstart",
    (event) => {
      if (options.swipe === false || !enabled() || event.touches.length !== 1 || !(event.target instanceof Element) || !itemAt(event.target))
        return;
      const touch = event.touches[0];
      finger = { id: touch.identifier, x: touch.clientX, y: touch.clientY };
    },
    { signal, passive: true }
  );
  nav.addEventListener(
    "touchmove",
    (event) => {
      const touch = event.touches.length === 1 ? event.touches[0] : void 0;
      if (finger && touch?.identifier === finger.id && Math.hypot(touch.clientX - finger.x, touch.clientY - finger.y) >= 8)
        track(touch, true);
    },
    { signal, passive: true }
  );
  nav.addEventListener(
    "touchend",
    (event) => {
      if (!finger) return;
      const touch = [...event.changedTouches].find((entry) => entry.identifier === finger?.id);
      if (!touch) return;
      const startTouch = finger;
      finger = void 0;
      const point = document.elementFromPoint(touch.clientX, touch.clientY);
      const own = itemAt(point);
      const target = enabled() ? hit(point, true) : void 0;
      if (target && !own && Math.hypot(touch.clientX - startTouch.x, touch.clientY - startTouch.y) >= 8) {
        if (touchPointer !== void 0)
          window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: touchPointer }));
        if (event.cancelable) event.preventDefault();
        target.click();
        end(false);
      } else {
        end(!own);
      }
      touchPointer = void 0;
    },
    { signal }
  );
  nav.addEventListener(
    "touchcancel",
    () => {
      if (!finger) return;
      finger = void 0;
      end(true);
    },
    { signal }
  );
  window.addEventListener("wheel", () => end(false), { signal, passive: true });
  nav.addEventListener("click", () => end(false), { signal, capture: true });
  return () => {
    start = finger = void 0;
    end(false);
    if (group && options.group) {
      nav.classList.remove("lg-navbar--hover-group");
      group.delete(bar);
      if (!group.size) groups.delete(options.group);
    }
  };
}
function bindKeyboard(nav, signal, disposer, options, deps) {
  function keyboardControls(from) {
    const popover = from.closest(".lg-popover");
    const scope = popover ?? nav;
    return [...scope.querySelectorAll("button, a[href]")].filter((control) => {
      if (control.closest("[inert]") || control.hidden || !control.getClientRects().length) return false;
      if (control instanceof HTMLButtonElement && control.disabled) return false;
      return Boolean(popover) || !control.closest(".lg-popover");
    });
  }
  function readingOrder(controls, rtl) {
    const boxes = controls.map((control) => ({ control, box: control.getBoundingClientRect() }));
    boxes.sort((a2, b) => a2.box.top - b.box.top);
    const rows = [];
    for (const entry of boxes) {
      const row = rows.at(-1);
      const centre = entry.box.top + entry.box.height / 2;
      if (row && centre < row[0].box.bottom) row.push(entry);
      else rows.push([entry]);
    }
    return rows.map(
      (row) => row.sort((a2, b) => rtl ? b.box.left - a2.box.left : a2.box.left - b.box.left).map(({ control }) => control)
    );
  }
  nav.addEventListener(
    "keydown",
    (event) => {
      if (options.keyboardNavigation === false || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
      const from = event.target instanceof HTMLElement ? event.target.closest("button, a[href]") : null;
      if (!from || !nav.contains(from)) return;
      const controls = keyboardControls(from);
      if (!controls.includes(from)) return;
      const rtl = getComputedStyle(nav).direction === "rtl";
      const inMenu = Boolean(from.closest(".lg-popover"));
      const columnar = inMenu || deps.vertical();
      const rows = columnar ? [controls] : readingOrder(controls, rtl);
      const flat = rows.flat();
      let target;
      if (event.key === "Home") target = flat[0];
      else if (event.key === "End") target = flat.at(-1);
      else if (columnar) {
        const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
        if (!step) return;
        target = flat[(flat.indexOf(from) + step + flat.length) % flat.length];
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        const forward = event.key === "ArrowRight" !== rtl;
        target = flat[(flat.indexOf(from) + (forward ? 1 : -1) + flat.length) % flat.length];
      } else {
        const rowIndex = rows.findIndex((row) => row.includes(from));
        const next = rows[rowIndex + (event.key === "ArrowDown" ? 1 : -1)];
        if (!next) return;
        const box = from.getBoundingClientRect();
        const centre = box.left + box.width / 2;
        target = next.reduce((best, control) => {
          const distance = (control2) => {
            const other = control2.getBoundingClientRect();
            return Math.abs(other.left + other.width / 2 - centre);
          };
          return distance(control) < distance(best) ? control : best;
        });
      }
      if (!target || target === from) return;
      event.preventDefault();
      target.focus();
    },
    { signal }
  );
  let announcer;
  function announce(message) {
    if (!announcer) {
      announcer = document.createElement("span");
      announcer.className = "lg-navbar__sr";
      announcer.setAttribute("role", "status");
      announcer.setAttribute("aria-live", "polite");
      nav.append(announcer);
      disposer.add(() => announcer?.remove());
    }
    announcer.textContent = "";
    disposer.frame(() => {
      if (announcer) announcer.textContent = message;
    });
  }
  nav.addEventListener(
    "keydown",
    (event) => {
      if (!options.reorderable || !event.altKey) return;
      const button = deps.buttonAt(event);
      if (!button) return;
      const rtl = !deps.vertical() && getComputedStyle(nav).direction === "rtl";
      const visual = event.key === (deps.vertical() ? "ArrowUp" : "ArrowLeft") ? -1 : event.key === (deps.vertical() ? "ArrowDown" : "ArrowRight") ? 1 : 0;
      const direction = rtl ? -visual : visual;
      const available = deps.reorderPeers(button);
      const target = available[available.indexOf(button) + direction];
      if (!direction || !target) return;
      event.preventDefault();
      deps.moveTo(button, target);
      const order = deps.reorderPeers(button);
      const position = order.indexOf(button) + 1;
      announce(
        options.reorderAnnouncement?.(button, position, order.length) ?? `Moved ${button.getAttribute("aria-label") || button.textContent?.trim() || "item"} to position ${position} of ${order.length}`
      );
    },
    { signal }
  );
}
function createDisposer(signal) {
  const teardowns = [];
  const frames = /* @__PURE__ */ new Set();
  let disposed = signal.aborted;
  const run = () => {
    disposed = true;
    for (const id of frames) cancelAnimationFrame(id);
    frames.clear();
    for (const teardown of teardowns.splice(0).reverse()) {
      try {
        teardown();
      } catch (error) {
        queueMicrotask(() => {
          throw error;
        });
      }
    }
  };
  if (!disposed) signal.addEventListener("abort", run, { once: true });
  return {
    add(teardown) {
      if (disposed) teardown();
      else teardowns.push(teardown);
      return teardown;
    },
    frame(callback) {
      if (disposed) return 0;
      const id = requestAnimationFrame((time) => {
        frames.delete(id);
        callback(time);
      });
      frames.add(id);
      return id;
    },
    observe(observer) {
      if (disposed) observer.disconnect();
      else teardowns.push(() => observer.disconnect());
      return observer;
    },
    get disposed() {
      return disposed;
    }
  };
}
function resolveVisibleLimit(limit, width) {
  const value = typeof limit === "function" ? limit(width) : typeof limit === "object" ? Object.entries(limit).filter(([breakpoint]) => Number(breakpoint) <= width).sort(([a2], [b]) => Number(b) - Number(a2))[0]?.[1] : limit;
  return value === void 0 || Number.isNaN(value) ? Infinity : Math.max(0, Math.floor(value));
}
function parseSectionLimit(value, width) {
  const trimmed = value?.trim();
  if (!trimmed) return Infinity;
  if (!trimmed.includes(":")) return resolveVisibleLimit(Number(trimmed), width);
  const limits = {};
  for (const match of trimmed.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g)) {
    limits[Number(match[1])] = match[2] === "none" ? Infinity : Number(match[2]);
  }
  return resolveVisibleLimit(limits, width);
}
var popoverSequence = 0;
var reducedMotion2 = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
var focusable = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function createAnchoredPopover(trigger, content, options = {}) {
  const listeners = new AbortController();
  const { signal } = listeners;
  const container = options.container ?? trigger.closest(".lg-navbar") ?? document.body;
  const fixed = container === document.body;
  const element = document.createElement("div");
  element.className = `lg-popover${options.className ? ` ${options.className}` : ""}`;
  element.id = `lg-popover-${++popoverSequence}`;
  element.hidden = true;
  element.setAttribute("role", "group");
  const label = options.label ?? trigger.getAttribute("aria-label") ?? trigger.textContent?.trim();
  if (label) element.setAttribute("aria-label", label);
  if (fixed) element.style.position = "fixed";
  const body = document.createElement("div");
  body.className = "lg-popover__body";
  element.append(body);
  if (options.pointer !== false) {
    const pointer = document.createElement("span");
    pointer.className = "lg-popover__pointer";
    pointer.setAttribute("aria-hidden", "true");
    element.append(pointer);
  }
  container.append(element);
  const original = {
    controls: trigger.getAttribute("aria-controls"),
    expanded: trigger.getAttribute("aria-expanded"),
    popup: trigger.getAttribute("aria-haspopup")
  };
  trigger.setAttribute("aria-controls", element.id);
  trigger.setAttribute("aria-expanded", "false");
  let open = false;
  let frame = 0;
  function setContent(next) {
    body.replaceChildren(...next instanceof Node ? [next] : next);
    if (open) position();
  }
  setContent(content);
  function boundsOf() {
    if (options.boundary) return options.boundary.getBoundingClientRect();
    const view = window.visualViewport;
    let left = view?.offsetLeft ?? 0;
    let top = view?.offsetTop ?? 0;
    let right = left + (view?.width ?? document.documentElement.clientWidth);
    let bottom = top + (view?.height ?? innerHeight);
    for (let node = container.parentElement; node && node !== document.body; node = node.parentElement) {
      if (getComputedStyle(node).overflow === "visible") continue;
      const box = node.getBoundingClientRect();
      left = Math.max(left, box.left);
      top = Math.max(top, box.top);
      right = Math.min(right, box.right);
      bottom = Math.min(bottom, box.bottom);
    }
    return new DOMRect(left, top, Math.max(0, right - left), Math.max(0, bottom - top));
  }
  function position() {
    if (!open) return;
    const bounds = boundsOf();
    const triggerBox = trigger.getBoundingClientRect();
    const anchor = typeof options.anchor === "function" ? options.anchor() : options.anchor;
    const anchorBox = (anchor ?? trigger).getBoundingClientRect();
    const gap = options.gap ?? 10;
    const margin = 8;
    const roomAbove = anchorBox.top - bounds.top - margin;
    const roomBelow = bounds.bottom - anchorBox.bottom - margin;
    body.style.maxHeight = `${Math.max(120, Math.max(roomAbove, roomBelow) - gap - 10)}px`;
    element.style.setProperty("--_lg-popover-room", `${Math.max(120, bounds.width - 2 * margin)}px`);
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    let side = options.placement === "below" ? "below" : options.placement === "above" ? "above" : triggerBox.top + triggerBox.height / 2 > bounds.top + bounds.height / 2 ? "above" : "below";
    if (side === "above" && roomAbove < height + gap && roomBelow > roomAbove) side = "below";
    else if (side === "below" && roomBelow < height + gap && roomAbove > roomBelow) side = "above";
    const centre = triggerBox.left + triggerBox.width / 2;
    const left = Math.max(bounds.left + margin, Math.min(centre - width / 2, bounds.right - margin - width));
    const top = side === "above" ? anchorBox.top - gap - height : anchorBox.bottom + gap;
    let originX = 0;
    let originY = 0;
    if (!fixed) {
      const box = container.getBoundingClientRect();
      originX = box.left + container.clientLeft - container.scrollLeft;
      originY = box.top + container.clientTop - container.scrollTop;
    }
    element.style.left = `${Math.round(left - originX)}px`;
    element.style.top = `${Math.round(top - originY)}px`;
    element.dataset.side = side;
    const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius) || 12;
    const inset = Math.min(width / 2, Math.max(10, Math.min(radius, height / 2)));
    element.style.setProperty("--lg-popover-pointer-x", `${Math.max(inset, Math.min(width - inset, centre - left))}px`);
  }
  function schedule() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        position();
      });
  }
  let openness;
  let bouncy;
  const springy = () => typeof options.spring === "function" ? options.spring() : Boolean(options.spring);
  function animateSpring(show2) {
    const bounce = springy();
    if (!openness || bouncy !== bounce) {
      const from = openness?.value ?? 0;
      openness?.stop();
      bouncy = bounce;
      openness = createSpring(
        from,
        (value) => {
          const shift = element.dataset.side === "below" ? -6 : 6;
          element.style.opacity = String(Math.max(0, Math.min(1, value)));
          element.style.transform = `translateY(${(shift * (1 - value)).toFixed(2)}px) scale(${(0.9 + 0.1 * value).toFixed(4)})`;
        },
        {
          response: bounce ? 0.34 : 0.26,
          dampingRatio: bounce ? 0.72 : 1,
          precision: 2e-3,
          onRest: (value) => {
            if (value < 0.5) return finishClosing();
            element.style.removeProperty("opacity");
            element.style.removeProperty("transform");
          }
        }
      );
    }
    element.hidden = false;
    element.style.pointerEvents = show2 ? "" : "none";
    if (show2) element.removeAttribute("inert");
    else element.setAttribute("inert", "");
    if (!openness.moving) openness.set(openness.value);
    openness.to(show2 ? 1 : 0);
  }
  function finishClosing() {
    openness?.stop();
    for (const property of ["opacity", "transform", "pointer-events"]) element.style.removeProperty(property);
    element.removeAttribute("inert");
    element.hidden = true;
  }
  function animate(show2) {
    if (reducedMotion2()) {
      finishClosing();
      openness = void 0;
      element.hidden = !show2;
      return;
    }
    animateSpring(show2);
  }
  function show({ focus = false } = {}) {
    if (signal.aborted) return;
    if (!open) {
      open = true;
      trigger.setAttribute("aria-expanded", "true");
      element.hidden = false;
      position();
      animate(true);
      options.onOpen?.();
    }
    if (focus) element.querySelector(focusable)?.focus({ preventScroll: true });
  }
  function hide({ restoreFocus, reason = "api" } = {}) {
    if (!open) return;
    const focusInside = element.contains(document.activeElement);
    open = false;
    trigger.setAttribute("aria-expanded", "false");
    animate(false);
    if (restoreFocus ?? focusInside) trigger.focus({ preventScroll: true });
    options.onClose?.(reason);
  }
  function toggle(opts) {
    if (open) hide({ reason: "trigger" });
    else show(opts);
  }
  if (options.bindTrigger !== false) {
    trigger.addEventListener("click", (event) => toggle({ focus: event.detail === 0 }), { signal });
  }
  let outsidePress;
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!open || !(event.target instanceof Node)) return;
      if (element.contains(event.target) || trigger.contains(event.target)) return;
      if (options.closeOnScroll || event.pointerType === "mouse") hide({ reason: "outside" });
      else outsidePress = { id: event.pointerId, x: event.clientX, y: event.clientY };
    },
    { capture: true, signal }
  );
  document.addEventListener(
    "pointermove",
    (event) => {
      if (outsidePress?.id === event.pointerId && Math.hypot(event.clientX - outsidePress.x, event.clientY - outsidePress.y) > 10)
        outsidePress = void 0;
    },
    { capture: true, passive: true, signal }
  );
  document.addEventListener(
    "pointercancel",
    () => {
      outsidePress = void 0;
    },
    { capture: true, signal }
  );
  document.addEventListener(
    "pointerup",
    (event) => {
      if (outsidePress?.id !== event.pointerId) return;
      outsidePress = void 0;
      if (open) hide({ reason: "outside" });
    },
    { capture: true, signal }
  );
  addEventListener(
    "scroll",
    (event) => {
      if (outsidePress) outsidePress = void 0;
      if (options.closeOnScroll && open && !(event.target instanceof Node && element.contains(event.target)))
        hide({ reason: "scroll" });
    },
    { passive: true, capture: true, signal }
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (!open || event.key !== "Escape") return;
      const inside = element.contains(document.activeElement) || trigger === document.activeElement;
      hide({ reason: "escape", restoreFocus: inside });
    },
    { signal }
  );
  element.addEventListener(
    "focusout",
    (event) => {
      const next = event.relatedTarget;
      if (open && next instanceof Node && !element.contains(next) && !trigger.contains(next))
        hide({ reason: "outside", restoreFocus: false });
    },
    { signal }
  );
  element.addEventListener(
    "click",
    (event) => {
      if (options.closeOnSelect === false || !(event.target instanceof Element)) return;
      const control = event.target.closest("button, a[href]");
      if (control && element.contains(control)) hide({ reason: "selection", restoreFocus: event.detail === 0 });
    },
    { signal }
  );
  addEventListener("resize", schedule, { passive: true, signal });
  addEventListener("scroll", schedule, { passive: true, capture: true, signal });
  const observer = new ResizeObserver(schedule);
  observer.observe(element);
  observer.observe(trigger);
  return {
    element,
    body,
    trigger,
    get open() {
      return open;
    },
    show,
    hide,
    toggle,
    position,
    setContent,
    destroy() {
      listeners.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      openness?.stop();
      element.remove();
      for (const [name, value] of [
        ["aria-controls", original.controls],
        ["aria-expanded", original.expanded],
        ["aria-haspopup", original.popup]
      ]) {
        if (value === null) trigger.removeAttribute(name);
        else trigger.setAttribute(name, value);
      }
    }
  };
}
var svgNamespace = "http://www.w3.org/2000/svg";
var filterSequence = 0;
function svgElement(name, attributes) {
  const element = document.createElementNS(svgNamespace, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}
function rimShape(radius, clear) {
  if (clear) {
    const rim = Math.max(6, Math.min(48, radius * 0.95));
    return { rim, scale: Math.ceil(rim * 1.05), bevel: true };
  }
  return { rim: Math.max(6, radius * 0.7), scale: Math.round(radius * 3), bevel: false };
}
function rimPixels(width, height, corner, clear) {
  const data = new Uint8ClampedArray(width * height * 4);
  const radius = Math.max(4, Math.min(corner, width / 2, height / 2));
  const { rim, scale, bevel } = rimShape(radius, clear);
  const half = (offset, flat) => Math.sign(offset) * Math.max(0, Math.abs(offset) - flat);
  const flatX = width / 2 - radius;
  const flatY = height / 2 - radius;
  const middleStart = Math.max(0, Math.ceil(radius - 0.5));
  const put = (x, y, r, g) => {
    const index = (y * width + x) * 4;
    data[index] = r;
    data[index + 1] = g;
    data[index + 2] = 128;
    data[index + 3] = 255;
  };
  for (let y = 0; y < Math.ceil(height / 2); y++) {
    const dy = y + 0.5 - height / 2;
    const ny = half(dy, flatY);
    const mirrorY = height - 1 - y;
    for (let x = 0; x < Math.ceil(width / 2); x++) {
      if (x > middleStart) {
        const from = (y * width + middleStart) * 4;
        const fromMirror = (mirrorY * width + middleStart) * 4;
        put(x, y, data[from], data[from + 1]);
        put(width - 1 - x, y, data[from], data[from + 1]);
        put(x, mirrorY, data[fromMirror], data[fromMirror + 1]);
        put(width - 1 - x, mirrorY, data[fromMirror], data[fromMirror + 1]);
        continue;
      }
      const dx = x + 0.5 - width / 2;
      const nx = half(dx, flatX);
      const length = Math.hypot(nx, ny);
      let outward;
      if (bevel) {
        const depth = Math.min(rim, Math.max(0, radius - length));
        outward = depth - rim * (depth / rim) ** 4;
      } else {
        const edge = Math.min(1, Math.max(0, (length - radius + rim) / rim));
        outward = -(1 - Math.sqrt(1 - edge * edge)) * scale / 2;
      }
      const unit = outward * 255 / scale / (length || 1);
      const px2 = nx * unit;
      const py = ny * unit;
      const clamp = (value) => Math.min(255, Math.max(0, value));
      put(x, y, clamp(128 + px2), clamp(128 + py));
      put(width - 1 - x, y, clamp(128 - px2), clamp(128 + py));
      put(x, mirrorY, clamp(128 + px2), clamp(128 - py));
      put(width - 1 - x, mirrorY, clamp(128 - px2), clamp(128 - py));
    }
  }
  return data;
}
var rimMaps = /* @__PURE__ */ new Map();
var RIM_MAP_CACHE_SIZE = 24;
function rimMap(width, height, corner, clear) {
  const key = `${width}x${height}r${corner}${clear ? "c" : "t"}`;
  const cached = rimMaps.get(key);
  if (cached) {
    rimMaps.delete(key);
    rimMaps.set(key, cached);
    return cached;
  }
  const url = drawRimMap(width, height, corner, clear);
  if (url) {
    rimMaps.set(key, url);
    if (rimMaps.size > RIM_MAP_CACHE_SIZE) rimMaps.delete(rimMaps.keys().next().value);
  }
  return url;
}
function drawRimMap(width, height, corner, clear) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const image = context.createImageData(width, height);
  image.data.set(rimPixels(width, height, corner, clear));
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}
var filterProperty = "--lg-nav-refraction-filter";
var blurProperty = "--lg-nav-blur";
function rendersBackdropSvgFilters() {
  const data = navigator.userAgentData;
  if (data?.brands?.some(({ brand }) => brand === "Chromium")) return true;
  return /Chrome\//.test(navigator.userAgent);
}
function refractionMode() {
  if (CSS.supports("backdrop-filter", "url(#lg-navbar-test)") && rendersBackdropSvgFilters()) return "backdrop";
  if (CSS.supports("filter", "url(#lg-navbar-test)")) return "copy";
  return void 0;
}
function mountRefraction(nav, mode, chosen) {
  const sources = chosen ?? "[data-navbar-refract]";
  const assets = svgElement("svg", { "aria-hidden": "true", class: "lg-navbar__refraction-assets" });
  const layers = /* @__PURE__ */ new Map();
  const reduced = matchMedia("(prefers-reduced-transparency: reduce)");
  const listeners = new AbortController();
  let transparency;
  let pending = 0;
  function createLayer(target) {
    const id = `lg-navbar-refraction-${++filterSequence}`;
    const units = mode === "copy" ? "objectBoundingBox" : "userSpaceOnUse";
    const filter = svgElement("filter", {
      id,
      filterUnits: units,
      primitiveUnits: units,
      "color-interpolation-filters": "sRGB"
    });
    assets.append(filter);
    observer.observe(target);
    const layer = { filter, version: 0, width: 0, height: 0, radius: 0, clear: false };
    if (mode === "copy") {
      layer.copy = document.createElement("span");
      layer.copy.className = "lg-navbar__refraction-copy";
      layer.copy.setAttribute("aria-hidden", "true");
      const lens = document.createElement("span");
      lens.className = "lg-navbar__refraction-lens";
      const frame = document.createElement("span");
      frame.className = "lg-navbar__refraction-frame";
      lens.append(frame);
      layer.copy.append(lens);
      target.prepend(layer.copy);
      fillCopy(layer.copy);
    }
    return layer;
  }
  const opaque = (color) => Boolean(color) && color !== "transparent" && !/^rgba\(.*,\s*0\)$/.test(color);
  function backgroundBehind(element) {
    for (let node = element; node; node = node.parentElement) {
      const color = getComputedStyle(node).backgroundColor;
      if (opaque(color)) return color;
    }
    return "canvas";
  }
  function pinnedToViewport(element) {
    for (let node = element; node; node = node.parentElement) {
      const position = getComputedStyle(node).position;
      if (position === "fixed") return true;
      if (position === "sticky") return false;
    }
    return false;
  }
  function sourceElements() {
    const found = typeof sources === "string" ? document.querySelectorAll(sources) : sources();
    return [...found].filter(
      (element) => !nav.contains(element) && (chosen !== void 0 || element.getAttribute("data-navbar-refract") === "scroll" || pinnedToViewport(element))
    );
  }
  const lensOf = (copy) => copy.firstElementChild;
  const frameOf = (copy) => lensOf(copy).firstElementChild;
  function pointLens(layer) {
    if (!layer.copy || !layer.version) return;
    const filter = layer.flipped && layer.twin ? layer.twin : layer.filter;
    lensOf(layer.copy).style.filter = `url(#${filter.id})`;
  }
  const clones = /* @__PURE__ */ new Map();
  function fillCopy(copy) {
    const pairs = [];
    for (const source of sourceElements()) {
      const clone = source.cloneNode(true);
      clone.removeAttribute("id");
      for (const element of clone.querySelectorAll("[id]")) element.removeAttribute("id");
      clone.inert = true;
      if (!opaque(getComputedStyle(source).backgroundColor)) clone.style.backgroundColor = backgroundBehind(source);
      pairs.push([source, clone]);
    }
    frameOf(copy).replaceChildren(...pairs.map(([, clone]) => clone));
    clones.set(copy, pairs);
  }
  function align() {
    aligning = 0;
    for (const [target, layer] of layers) {
      if (!layer.copy) continue;
      const box = target.getBoundingClientRect();
      layer.flipped = !layer.flipped;
      pointLens(layer);
      for (const [source, clone] of clones.get(layer.copy) ?? []) {
        const rect = source.getBoundingClientRect();
        const style = clone.style;
        style.setProperty("position", "absolute", "important");
        style.setProperty("inset", "auto", "important");
        style.setProperty("margin", "0", "important");
        style.setProperty("box-sizing", "border-box", "important");
        style.left = "0";
        style.top = "0";
        style.width = `${rect.width}px`;
        style.height = `${rect.height}px`;
        let x = rect.left - box.left;
        let y = rect.top - box.top;
        style.translate = `${x}px ${y}px`;
        const first = source.firstElementChild;
        const copied = clone.firstElementChild;
        if (first && copied) {
          const want = first.getBoundingClientRect();
          const got = copied.getBoundingClientRect();
          x += want.left - got.left;
          y += want.top - got.top;
          if (x !== rect.left - box.left || y !== rect.top - box.top) style.translate = `${x}px ${y}px`;
        }
      }
    }
  }
  let aligning = 0;
  function scheduleAlign() {
    if (!aligning) aligning = requestAnimationFrame(align);
  }
  function paint() {
    pending = 0;
    const active = transparency === void 0 ? !reduced.matches : transparency > 0;
    const clear = transparency === 100;
    for (const [target, layer] of layers) {
      if (!active || layer.copy && !clones.get(layer.copy)?.length) {
        target.style.removeProperty(filterProperty);
        target.style.removeProperty(blurProperty);
        if (layer.copy) lensOf(layer.copy).style.removeProperty("filter");
        continue;
      }
      const rect = target.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (width < 8 || height < 8) continue;
      const radius = Math.round(
        Math.min(parseFloat(getComputedStyle(target).borderTopLeftRadius) || Infinity, width / 2, height / 2)
      );
      if (width !== layer.width || height !== layer.height || radius !== layer.radius || clear !== layer.clear) {
        const map = rimMap(width, height, radius, clear);
        if (!map) continue;
        layer.width = width;
        layer.height = height;
        layer.radius = radius;
        layer.clear = clear;
        const scale = rimShape(radius, clear).scale;
        if (layer.copy) void buildCopyFilter(layer, map, width, height, scale);
        else {
          const pad = Math.ceil(radius * 1.7);
          for (const [name, value] of Object.entries({
            x: -pad,
            y: -pad,
            width: width + 2 * pad,
            height: height + 2 * pad
          })) {
            layer.filter.setAttribute(name, String(value));
          }
          layer.filter.replaceChildren(
            svgElement("feImage", { href: map, x: 0, y: 0, width, height, preserveAspectRatio: "none", result: "rim" }),
            svgElement("feDisplacementMap", {
              in: "SourceGraphic",
              in2: "rim",
              xChannelSelector: "R",
              yChannelSelector: "G",
              scale
            })
          );
        }
      }
      if (!layer.copy) target.style.setProperty(filterProperty, `url(#${layer.filter.id})`);
      else pointLens(layer);
      target.style.setProperty(blurProperty, "0px");
    }
  }
  function hasOwnContent(element) {
    if (element instanceof HTMLImageElement || element instanceof HTMLVideoElement || element instanceof HTMLCanvasElement || element instanceof SVGSVGElement || element instanceof HTMLIFrameElement)
      return true;
    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return true;
    }
    return getComputedStyle(element).backgroundImage !== "none";
  }
  const imageColors = /* @__PURE__ */ new Map();
  function imageColor(url) {
    const known = imageColors.get(url);
    if (known === void 0) {
      const image = new Image();
      if (new URL(url, location.href).origin !== location.origin) image.crossOrigin = "anonymous";
      image.src = url;
      imageColors.set(
        url,
        image.decode().then(() => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 8;
          const context = canvas.getContext("2d", { willReadFrequently: true });
          if (!context) throw new Error("no canvas");
          context.drawImage(image, 0, 0, 8, 8);
          const data = context.getImageData(0, 0, 8, 8).data;
          let r = 0, g = 0, b = 0, weight = 0;
          for (let k = 0; k < data.length; k += 4) {
            const a2 = data[k + 3] / 255;
            r += data[k] * a2;
            g += data[k + 1] * a2;
            b += data[k + 2] * a2;
            weight += a2;
          }
          imageColors.set(url, weight ? [r / weight, g / weight, b / weight] : null);
          scheduleCheck();
        }).catch(() => {
          imageColors.set(url, null);
        })
      );
      return void 0;
    }
    return known instanceof Promise ? void 0 : known;
  }
  function imageOf(element) {
    if (element instanceof HTMLImageElement) return element.currentSrc || element.src || void 0;
    const match = /url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(element).backgroundImage);
    return match?.[1];
  }
  function behind(target) {
    const box = target.getBoundingClientRect();
    if (!box.width || !box.height) return { busy: false };
    let busy = false;
    let r = 0, g = 0, b = 0, hits = 0;
    for (const fy of [0.2, 0.5, 0.8]) {
      for (let i = 0; i < 7; i++) {
        const x = box.left + box.width * (i + 0.5) / 7;
        const y = box.top + box.height * fy;
        for (const element of document.elementsFromPoint(x, y)) {
          if (nav.contains(element) || element === document.documentElement || element === document.body) continue;
          if (!hasOwnContent(element)) continue;
          busy = true;
          const url = imageOf(element);
          const color = url ? imageColor(url) : void 0;
          if (color) {
            r += color[0];
            g += color[1];
            b += color[2];
            hits++;
          }
          break;
        }
      }
    }
    return hits >= 5 ? { busy, color: [r / hits, g / hits, b / hits] } : { busy };
  }
  const mix = (color, toward, amount) => color.map((c2) => Math.round(c2 + (toward - c2) * amount)).join(" ");
  let checking = 0;
  function checkBehind() {
    checking = 0;
    for (const target of layers.keys()) {
      const { busy, color } = behind(target);
      target.classList.toggle("lg-navbar__glass--busy", busy);
      if (color) {
        target.style.setProperty("--lg-nav-rim", `rgb(${mix(color, 255, 0.45)} / .8)`);
        target.style.setProperty("--lg-nav-highlight", `rgb(${mix(color, 255, 0.7)} / .95)`);
        target.style.setProperty("--lg-nav-shadow", `rgb(${mix(color, 0, 0.35)} / .38)`);
      } else {
        for (const name of ["--lg-nav-rim", "--lg-nav-highlight", "--lg-nav-shadow"]) target.style.removeProperty(name);
      }
    }
  }
  function scheduleCheck() {
    if (!checking) checking = requestAnimationFrame(checkBehind);
  }
  let stale = false;
  function schedule() {
    if (document.hidden) {
      stale = true;
      return;
    }
    if (!pending) pending = requestAnimationFrame(paint);
    scheduleAlign();
    scheduleCheck();
  }
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        cancelAnimationFrame(pending);
        cancelAnimationFrame(aligning);
        cancelAnimationFrame(checking);
        if (pending || aligning || checking) stale = true;
        pending = aligning = checking = 0;
      } else if (stale) {
        stale = false;
        schedule();
      }
    },
    { signal: listeners.signal }
  );
  async function buildCopyFilter(layer, map, width, height, scale) {
    const image = new Image();
    image.src = map;
    try {
      await image.decode();
    } catch {
      return;
    }
    if (layer.width !== width || layer.height !== height || !layer.copy) return;
    const short = Math.min(width, height);
    const kx = short / width;
    const ky = short / height;
    for (const [name, value] of Object.entries({ x: 0, y: 0, width: 1, height: 1 }))
      layer.filter.setAttribute(name, String(value));
    layer.filter.replaceChildren(
      svgElement("feImage", { href: map, x: 0, y: 0, width: 1, height: 1, preserveAspectRatio: "none", result: "raw" }),
      svgElement("feColorMatrix", {
        in: "raw",
        type: "matrix",
        result: "rim",
        values: `${kx} 0 0 0 ${(1 - kx) / 2} 0 ${ky} 0 0 ${(1 - ky) / 2} 0 0 1 0 0 0 0 0 1 0`
      }),
      svgElement("feDisplacementMap", {
        in: "SourceGraphic",
        in2: "rim",
        xChannelSelector: "R",
        yChannelSelector: "G",
        scale: scale / short
      })
    );
    layer.filter.id = `${layer.filter.id.replace(/-v\d+$/, "")}-v${++layer.version}`;
    layer.twin?.remove();
    layer.twin = layer.filter.cloneNode(true);
    layer.twin.id = `${layer.filter.id}-b`;
    layer.filter.after(layer.twin);
    const apply = () => pointLens(layer);
    apply();
    setTimeout(apply, 60);
    setTimeout(apply, 250);
  }
  const observer = new ResizeObserver(schedule);
  reduced.addEventListener("change", schedule, { signal: listeners.signal });
  addEventListener("scroll", scheduleCheck, { capture: true, passive: true, signal: listeners.signal });
  if (mode === "copy") {
    addEventListener("scroll", align, { capture: true, passive: true, signal: listeners.signal });
    observer.observe(document.documentElement);
    addEventListener("resize", scheduleAlign, { passive: true, signal: listeners.signal });
  }
  nav.after(assets);
  function removeLayer(target, layer) {
    observer.unobserve(target);
    layer.filter.remove();
    layer.twin?.remove();
    target.style.removeProperty(filterProperty);
    target.style.removeProperty(blurProperty);
    target.classList.remove("lg-navbar__glass--busy");
    for (const name of ["--lg-nav-rim", "--lg-nav-highlight", "--lg-nav-shadow"]) target.style.removeProperty(name);
    if (layer.copy) {
      clones.delete(layer.copy);
      layer.copy.remove();
    }
    layers.delete(target);
  }
  return {
    sync(targets) {
      for (const [target, layer] of layers) {
        if (!targets.includes(target)) removeLayer(target, layer);
      }
      for (const target of targets) {
        if (!layers.has(target)) layers.set(target, createLayer(target));
      }
      schedule();
    },
    /** Copy the source elements again, after their content changed. */
    refreshSources() {
      for (const layer of layers.values()) if (layer.copy) fillCopy(layer.copy);
      schedule();
    },
    setTransparency(value) {
      transparency = value;
      schedule();
    },
    destroy() {
      listeners.abort();
      observer.disconnect();
      cancelAnimationFrame(pending);
      cancelAnimationFrame(aligning);
      cancelAnimationFrame(checking);
      for (const [target, layer] of layers) removeLayer(target, layer);
      assets.remove();
    }
  };
}
function defaultKey(element) {
  if (element.dataset.navbarKey !== void 0) return `key:${element.dataset.navbarKey}`;
  if (element.id) return `id:${element.id}`;
  const row = element.getAttribute("data-navbar-row");
  if (element.hasAttribute("data-navbar-section") && row) return `row:${row}`;
  const href = element.getAttribute("href");
  if (href !== null) return `href:${href}`;
  return void 0;
}
function findKeyedMatch(nodes, incoming, identify, authored) {
  const same = [...nodes].filter((node) => node.tagName === incoming.tagName);
  const identity = identify(incoming);
  return same.find((node) => node === incoming) ?? (identity === void 0 ? same.find((node) => identify(node) === void 0 && authored(node, incoming)) : same.find((node) => identify(node) === identity));
}
function mountViewTransition(nav, name) {
  if (!name || name === "none" || name === "auto" || name === "match-element" || !CSS.supports("view-transition-name", name))
    return;
  const properties = ["view-transition-name", "view-transition-class"];
  const previous = properties.map(
    (property) => [nav.style.getPropertyValue(property), nav.style.getPropertyPriority(property)]
  );
  nav.style.setProperty("view-transition-name", name);
  nav.style.setProperty("view-transition-class", "lg-navbar-live");
  const styles = document.createElement("style");
  {
    const selector = CSS.escape(name);
    styles.textContent = `
      ::view-transition-group(${selector}) { animation: none; }
      ::view-transition-image-pair(${selector}) { isolation: auto; }
      ::view-transition-old(${selector}) { display: none; }
      ::view-transition-new(${selector}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `;
    document.head.append(styles);
  }
  return () => {
    styles.remove();
    properties.forEach((property, index) => nav.style.setProperty(property, ...previous[index]));
  };
}
var ITEM_SWIPE = { distance: 30, ratio: 1.5, duration: 0, delay: 0 };
var SWIPE_DIRECTIONS = ["up", "down", "left", "right"];
var axisOf = (direction) => direction === "left" || direction === "right" ? "x" : "y";
var HINT_ANGLE = { up: 0, right: 90, down: 180, left: -90 };
function mountLiquidGlassNavbar(nav, options) {
  const listeners = new AbortController();
  const { signal } = listeners;
  const disposer = createDisposer(signal);
  const authoredAttributes = /* @__PURE__ */ new WeakMap();
  for (const element of [nav, ...nav.querySelectorAll("*")]) {
    authoredAttributes.set(element, { class: element.hasAttribute("class"), style: element.hasAttribute("style") });
  }
  const lens = document.createElement("span");
  lens.className = "lg-navbar__lens";
  lens.setAttribute("aria-hidden", "true");
  nav.classList.add("lg-navbar");
  nav.prepend(lens);
  const removeTransition = mountViewTransition(nav, options.viewTransitionName);
  if (removeTransition) disposer.add(removeTransition);
  const mode = refractionMode();
  const refraction = mode && (mode !== "copy" || options.refractionSources !== false) ? mountRefraction(nav, mode, options.refractionSources || void 0) : void 0;
  const tint = createBackdropTint(nav, disposer, refraction);
  const badges = createBadges(() => motionOn("badges"));
  let placement = options.position;
  let reorderMode = false;
  let heldCompact;
  let gesture;
  let suppressClick = false;
  let itemSwipeEnded = -Infinity;
  let layout = options.layout ?? "row";
  let maxRows = options.maxRows;
  let overflow = overflowSettings(options.overflow);
  let compact = false;
  const generatedLabels = /* @__PURE__ */ new Set();
  const popovers = /* @__PURE__ */ new Map();
  const enabled = options.enabled ?? (() => true);
  const vertical = () => placement === "left" || placement === "right";
  const inContext = (element) => !contextActions.state?.replace || Boolean(element.closest(`[${CONTEXT}]`));
  const sections = () => [nav, ...nav.querySelectorAll(sectionSelector)].filter(
    (section) => section === nav || inContext(section)
  );
  const items = () => [...sections().flatMap(buttonsIn), ...allMore().flatMap((entry) => buttonsIn(entry.host))].filter(inContext);
  const tabs = () => items().filter((button) => isAvailable(button) && !isAction(button));
  let lensSize = 0;
  const reducedMotion32 = matchMedia("(prefers-reduced-motion: reduce)");
  const spring = createSpring(
    0,
    (offset) => {
      lens.style.translate = vertical() ? `0 ${offset}px` : `${offset}px 0`;
      if (ink) paintInk();
    },
    { response: 0.38, dampingRatio: 0.78, onRest: settleInk }
  );
  let crossReference;
  let crossOffset = 0;
  const navTop = () => nav.getBoundingClientRect().top + nav.clientTop;
  const crossOrigin = () => crossOffset + (crossReference === void 0 ? 0 : navTop() - crossReference);
  const drawCross = (offset) => {
    lens.style.top = `${offset - crossOrigin()}px`;
  };
  const crossSpring = createSpring(
    0,
    (offset) => {
      drawCross(offset);
      if (ink) paintInk();
    },
    { response: 0.38, dampingRatio: 0.9, onRest: settleInk }
  );
  function settleInk() {
    if (!gesture?.dragging && !spring.moving && !crossSpring.moving) clearInk();
  }
  let ink;
  const hiddenClip = "inset(0 100% 0 0)";
  const colourOf = (element) => element ? getComputedStyle(element).color : "";
  const coloursOf = (item) => ({
    label: colourOf(item?.querySelector("[data-navbar-label]")),
    icon: colourOf(item?.querySelector("[data-navbar-icon]"))
  });
  const plainTab = (item) => item.getAttribute("aria-current") !== "page" && !item.classList.contains("lg-navbar__preview");
  function inkable() {
    return items().filter((item) => isAvailable(item) && !inMoreMenu(item));
  }
  function placeOf(item, element) {
    if (!element.getClientRects().length) return void 0;
    const saved = [element.style.translate, element.style.scale, item.style.scale];
    element.style.translate = "none";
    element.style.scale = "none";
    item.style.scale = "none";
    const box = element.getBoundingClientRect();
    const outer = item.getBoundingClientRect();
    [element.style.translate, element.style.scale, item.style.scale] = saved;
    for (const node of [element, item]) if (!node.getAttribute("style")) node.removeAttribute("style");
    const k = item.offsetWidth && Math.abs(outer.width - item.offsetWidth) > 1 ? outer.width / item.offsetWidth : 1;
    return {
      left: (box.left - outer.left) / k - item.clientLeft,
      top: (box.top - outer.top) / k - item.clientTop,
      width: box.width / k,
      height: box.height / k
    };
  }
  function inkTabs(tabsToPaint, accent, unselected, haveReference) {
    const found = tabsToPaint.map((item) => {
      const label = item === collapseToggle ? void 0 : item.querySelector("[data-navbar-label]") ?? void 0;
      const icon = item.querySelector("[data-navbar-icon]") ?? void 0;
      return { item, label, icon, labelPlace: label && placeOf(item, label), iconPlace: icon && placeOf(item, icon) };
    });
    const part = (item, element, place, colour) => {
      if (!element) return void 0;
      let copy;
      if (place) {
        copy = element.cloneNode(true);
        copy.removeAttribute("id");
        copy.querySelectorAll("[id]").forEach((child) => child.removeAttribute("id"));
        copy.setAttribute("aria-hidden", "true");
        copy.classList.add("lg-navbar__ink");
        copy.style.left = `${place.left}px`;
        copy.style.top = `${place.top}px`;
        copy.style.width = `${place.width}px`;
        copy.style.height = `${place.height}px`;
        copy.style.color = colour;
        copy.style.clipPath = hiddenClip;
        item.append(copy);
      }
      return { element, copy, painted: "" };
    };
    return found.map(
      ({ item, label, icon, labelPlace, iconPlace }) => ({
        item,
        label: part(item, label, labelPlace, accent.label),
        icon: part(item, icon, iconPlace, accent.icon),
        base: haveReference && !plainTab(item) ? unselected : coloursOf(item)
      })
    );
  }
  function startInk() {
    if (ink || lens.hidden) return;
    const tabsToPaint = inkable();
    const reference = tabsToPaint.find(plainTab);
    const unselected = coloursOf(reference);
    let accent = unselected;
    if (reference) {
      const hadClass = reference.hasAttribute("class");
      reference.classList.add("lg-navbar__preview");
      accent = coloursOf(reference);
      reference.classList.remove("lg-navbar__preview");
      if (!hadClass) reference.removeAttribute("class");
    }
    ink = { tabs: inkTabs(tabsToPaint, accent, unselected, Boolean(reference)), accent, unselected };
    nav.classList.add("lg-navbar--inking");
  }
  function coverage(lensBox, box, alongY) {
    const crossOverlap = alongY ? Math.min(lensBox.right, box.right) - Math.max(lensBox.left, box.left) : Math.min(lensBox.bottom, box.bottom) - Math.max(lensBox.top, box.top);
    if (crossOverlap <= 0) return void 0;
    const start = alongY ? box.top : box.left;
    const size = alongY ? box.height : box.width;
    if (!size) return void 0;
    const from = ((alongY ? lensBox.top : lensBox.left) - start) / size;
    const to = ((alongY ? lensBox.bottom : lensBox.right) - start) / size;
    const a2 = Math.max(0, Math.min(1, from));
    const b = Math.max(0, Math.min(1, to));
    return b > a2 ? [a2, b] : void 0;
  }
  function paintInk() {
    if (!ink) return;
    if (lens.hidden || nav.classList.contains("lg-navbar--lens-away")) {
      for (const tab of ink.tabs) paintTab(tab, void 0, void 0);
      return;
    }
    const lensBox = lens.getBoundingClientRect();
    const alongY = vertical();
    const boxes = ink.tabs.map((tab) => ({
      label: tab.label?.element.getBoundingClientRect(),
      icon: tab.icon?.element.getBoundingClientRect()
    }));
    ink.tabs.forEach((tab, index) => {
      const box = boxes[index];
      paintTab(tab, box.label && coverage(lensBox, box.label, alongY), box.icon && coverage(lensBox, box.icon, alongY));
    });
  }
  function paintTab(tab, label, icon) {
    paintPart(tab.label, tab.base.label, label);
    paintPart(tab.icon, tab.base.icon, icon);
  }
  function paintPart(part, base, covered) {
    if (!part) return;
    if (part.element.style.color !== base) part.element.style.setProperty("color", base);
    if (!part.copy) return;
    const [a2, b] = covered ?? [0, 0];
    const percent = (value) => `${(value * 100).toFixed(2)}%`;
    const clip = b <= a2 ? hiddenClip : vertical() ? `inset(${percent(a2)} 0 ${percent(1 - b)} 0)` : `inset(0 ${percent(1 - b)} 0 ${percent(a2)})`;
    if (clip === part.painted) return;
    part.painted = clip;
    part.copy.style.clipPath = clip;
  }
  function unstyle(element, ...properties) {
    if (!(element instanceof HTMLElement || element instanceof SVGElement)) return;
    for (const property of properties) element.style.removeProperty(property);
    if (element.getAttribute("style") === "") element.removeAttribute("style");
  }
  function reink() {
    if (!ink) return;
    const wanted = inkable();
    const kept = ink.tabs.filter((tab) => wanted.includes(tab.item));
    for (const tab of ink.tabs) if (!kept.includes(tab)) dropTab(tab);
    const added = wanted.filter((item) => !kept.some((tab) => tab.item === item));
    ink.tabs = [...kept, ...inkTabs(added, ink.accent, ink.unselected, true)];
    paintInk();
  }
  function dropTab(tab) {
    for (const part of [tab.label, tab.icon]) {
      if (!part) continue;
      unstyle(part.element, "color");
      part.copy?.remove();
    }
  }
  function clearInk() {
    if (!ink) return;
    for (const tab of ink.tabs) dropTab(tab);
    ink = void 0;
    nav.classList.remove("lg-navbar--inking");
  }
  let releaseVelocity;
  let samples = [];
  function boxOf(button) {
    const outer = nav.getBoundingClientRect();
    const inner = button.getBoundingClientRect();
    const glide2 = glides.get(button);
    const progress = glide2?.spring.value ?? 0;
    return {
      left: inner.left - outer.left - nav.clientLeft + nav.scrollLeft - (glide2?.dx ?? 0) * progress,
      top: inner.top - outer.top - nav.clientTop + nav.scrollTop - (glide2?.dy ?? 0) * progress,
      width: inner.width,
      height: inner.height
    };
  }
  function measure(button) {
    const box = boxOf(button);
    return vertical() ? { start: box.top, size: box.height } : { start: box.left, size: box.width };
  }
  function placeLens(button, size, animateRow = false) {
    const box = boxOf(button);
    const width = vertical() ? box.width : size ?? box.width;
    const height = vertical() ? size ?? box.height : box.height;
    lens.style.width = `${width}px`;
    lens.style.height = `${height}px`;
    lens.style.left = vertical() ? `${box.left}px` : "0";
    const lensTop = (vertical() ? 0 : box.top) + crossOrigin();
    if (animateRow && !lens.hidden) {
      if (Math.abs(crossSpring.target - lensTop) > 0.05) crossSpring.to(lensTop);
      drawCross(crossSpring.value);
    } else crossSpring.set(lensTop);
    lensSize = vertical() ? height : width;
    lens.hidden = false;
  }
  function labelItems() {
    for (const button of items()) {
      if (button.hasAttribute("aria-label") || button.hasAttribute("aria-labelledby")) continue;
      const label = button.querySelector("[data-navbar-label]")?.textContent?.trim();
      if (!label) continue;
      button.setAttribute("aria-label", label);
      generatedLabels.add(button);
    }
  }
  const moreByRow = /* @__PURE__ */ new Map();
  const allMore = () => [...moreByRow.values()];
  const moreFor = (button) => button && allMore().find((entry) => entry.button === button || entry.host.contains(button));
  const inMoreMenu = (button) => Boolean(moreFor(button)?.host.matches(".lg-navbar__overflow--menu") && moreFor(button)?.host.contains(button));
  const isMore = (button) => moreFor(button)?.button === button;
  const openMore = () => allMore().find((entry) => entry.popover.open);
  const hideMore = () => allMore().forEach((entry) => entry.popover.hide());
  const rowOfItem = (button) => {
    const home = homeOf(button);
    return rowOf(home === nav ? button : home) ?? 1;
  };
  const homeOf = (button) => homes.get(button) ?? button.parentElement ?? nav;
  const homes = /* @__PURE__ */ new Map();
  const anchors = /* @__PURE__ */ new Map();
  const parkedItems = /* @__PURE__ */ new Map();
  const widths = /* @__PURE__ */ new WeakMap();
  let lastOverflow = [];
  function ensureMore(row) {
    const existing = moreByRow.get(row);
    if (existing) return existing;
    const settings = overflow ?? {};
    const style = settings.style ?? "menu";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "lg-navbar__more";
    button.hidden = true;
    for (const name of ["data-navbar-action", "data-navbar-generated"]) button.setAttribute(name, "");
    button.setAttribute("data-navbar-overflow", "never");
    const dots = settings.trigger === "dots";
    const icon = settings.icon ? settings.icon.cloneNode(true) : svgIcon(dots ? VERTICAL_ELLIPSIS : ELLIPSIS);
    if (dots || settings.moreLabel === false) {
      button.setAttribute("data-navbar-hide-label", "");
      button.setAttribute("aria-label", settings.label ?? "More");
    }
    icon.setAttribute("data-navbar-icon", "");
    icon.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.setAttribute("data-navbar-label", "");
    label.textContent = settings.label ?? "More";
    const dot = document.createElement("span");
    dot.className = "lg-navbar__badge";
    dot.dataset.kind = "dot";
    dot.setAttribute("aria-hidden", "true");
    dot.hidden = true;
    button.append(icon, label, dot);
    const host = document.createElement("div");
    host.className = `lg-navbar__overflow lg-navbar__overflow--${style}`;
    if (style === "expand") host.classList.add(`lg-navbar__overflow--${settings.surface ?? "shared"}`);
    const popover = createAnchoredPopover(button, host, {
      container: nav,
      label: settings.label ?? "More",
      className: `lg-navbar__popover lg-navbar__popover--${style}`,
      bindTrigger: false,
      // The navbar delegates activation to real menu items. Let it select before the menu becomes inert.
      closeOnSelect: false,
      // Clear the pill around More rather than More itself.
      anchor: () => button.parentElement,
      gap: style === "expand" ? 12 : 10,
      ...settings.boundary ? { boundary: settings.boundary } : {},
      spring: () => motionOn("popovers"),
      // Read each time, so setOverflow changes it without rebuilding More.
      get closeOnScroll() {
        return overflow?.closeOnScroll ?? false;
      },
      onOpen: () => sync(),
      onClose: () => sync()
    });
    const entry = { button, dot, host, popover };
    moreByRow.set(row, entry);
    return entry;
  }
  function removeMore(row) {
    for (const [key, entry] of moreByRow) {
      if (row !== void 0 && row !== key) continue;
      for (const item of buttonsIn(entry.host)) restore(item);
      moreByRow.delete(key);
      entry.popover.destroy();
      releaseCollapseUnit(entry.button);
      entry.button.remove();
    }
  }
  function flowItems() {
    const read = (home) => {
      const local = new Set(buttonsIn(home).filter((button) => !isMore(button) && inContext(button)));
      return [...home.childNodes].flatMap((node) => {
        const away = parkedItems.get(node);
        if (away && inContext(away)) return [away];
        if (local.has(node)) return [node];
        return home === nav && node instanceof HTMLElement && node.hasAttribute("data-navbar-section") ? read(node) : [];
      });
    };
    return read(nav);
  }
  function restore(button) {
    const anchor = anchors.get(button);
    if (anchor?.parentNode) anchor.replaceWith(button);
    else (homes.get(button) ?? nav).append(button);
    if (anchor) parkedItems.delete(anchor);
    anchors.delete(button);
    homes.delete(button);
  }
  function restoreAll() {
    for (const entry of allMore()) for (const button of buttonsIn(entry.host)) restore(button);
  }
  function naturalWidth(button) {
    const style = getComputedStyle(button);
    const collapseScale = button.closest(".lg-navbar__collapse-unit") ? 0.25 + 0.75 * Math.min(1, Math.max(0, collapseSpring.value)) : 1;
    let content = 0;
    for (const child of button.children) {
      if (child.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink")) continue;
      const width2 = child.getBoundingClientRect().width / collapseScale;
      content = Math.max(content, width2, child instanceof HTMLElement ? child.scrollWidth : 0);
    }
    const width = content + px(style.paddingLeft) + px(style.paddingRight) + px(style.borderLeftWidth) + px(style.borderRightWidth);
    return Math.ceil(Math.max(px(style.minWidth), width) * 100) / 100;
  }
  const widthKey = (button) => [
    nav.classList.contains("lg-navbar--no-labels"),
    button.hasAttribute("data-navbar-hide-icon"),
    button.hasAttribute("data-navbar-hide-label"),
    button.hidden,
    button.querySelector("[data-navbar-label]")?.textContent
  ].join("|");
  function widthOf(button) {
    if (!isAvailableForLayout(button)) return 0;
    const cached = widths.get(button);
    const known = cached && cached.key === widthKey(button) ? cached.width : void 0;
    if (button.parentElement && !moreFor(button)?.host.contains(button)) {
      if (compact) return known ?? naturalWidth(button);
      const width = naturalWidth(button);
      widths.set(button, { key: widthKey(button), width });
      return width;
    }
    return known;
  }
  function isAvailableForLayout(button) {
    if (button.hidden || !homes.has(button) && button.closest("[hidden]")) return false;
    const home = homes.get(button);
    if (home?.hidden) return false;
    if (button.hasAttribute("data-navbar-hide-icon") && button.hasAttribute("data-navbar-hide-label")) return false;
    return moreFor(button)?.host.contains(button) || button.getClientRects().length > 0;
  }
  function availableWidth() {
    if (placement === "top" || placement === "bottom") {
      const style2 = getComputedStyle(nav);
      const offset = px(style2.getPropertyValue("--lg-nav-offset")) || 12;
      return containingBlock(style2.position).clientWidth - 2 * offset;
    }
    const parent = nav.parentElement;
    if (!parent) return Infinity;
    const style = getComputedStyle(parent);
    return parent.clientWidth - px(style.paddingLeft) - px(style.paddingRight);
  }
  function containingBlock(position) {
    if (position !== "fixed") return nav.offsetParent ?? document.documentElement;
    for (let node = nav.parentElement; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.transform !== "none" || style.filter !== "none" || style.backdropFilter !== "none" || /paint|layout|strict|content/.test(style.contain) || style.containerType !== "normal")
        return node;
    }
    return document.documentElement;
  }
  const horizontalSpace = (element) => {
    const style = getComputedStyle(element);
    return {
      pad: px(style.paddingLeft) + px(style.paddingRight) + px(style.borderLeftWidth) + px(style.borderRightWidth),
      gap: px(style.columnGap)
    };
  };
  function breakLines(units, room, gap, pad, single, authoredRows = false) {
    if (single) return units.length ? [units] : [];
    const lines = [];
    let line = [];
    let used = pad;
    let row = units[0]?.row;
    for (const unit of units) {
      const add = (line.length ? gap : 0) + unit.width;
      const manualBreak = line.length > 0 && unit.row !== void 0 && unit.row !== row;
      if (line.length && (manualBreak || !authoredRows && used + add > room + 0.5)) {
        lines.push(line);
        line = [];
        used = pad;
      }
      if (unit.row !== void 0) row = unit.row;
      used += (line.length ? gap : 0) + unit.width;
      line.push(unit);
    }
    if (line.length) lines.push(line);
    return lines;
  }
  const lineWidth = (line, gap, pad) => pad + line.reduce((sum, unit) => sum + unit.width, 0) + gap * Math.max(0, line.length - 1);
  const multiRowActive = () => !vertical() && layout !== "row";
  const scrollOverflow = () => overflow?.style === "scroll" && !multiRowActive();
  const overflowActive = () => !vertical() && overflow !== void 0 && overflow.style !== "scroll";
  const sectioned = () => sections().length > 1;
  let orderedUnits = /* @__PURE__ */ new Set();
  const breaks = [];
  const surfaces = [];
  function clearRows() {
    for (const unit of orderedUnits) unit.style.removeProperty("order");
    orderedUnits = /* @__PURE__ */ new Set();
    breaks.splice(0).forEach((node) => node.remove());
    for (const surface of surfaces.filter((node) => node.parentElement === nav)) {
      surface.remove();
      surfaces.splice(surfaces.indexOf(surface), 1);
    }
    nav.style.removeProperty("--_lg-rows-width");
    nav.style.removeProperty("--_lg-equal-width");
  }
  const equalSections = /* @__PURE__ */ new Set();
  function clearSectionWidths() {
    for (const section of equalSections) section.style.removeProperty("--_lg-section-equal-width");
    equalSections.clear();
  }
  function layoutPass() {
    nav.classList.toggle("lg-navbar--scroll-overflow", scrollOverflow());
    if (contextActions.state) return;
    const multi = multiRowActive();
    const authoredRows = multi && layout === "rows" && collapseElements().some((element) => rowOf(element) !== void 0);
    const isSectioned = sectioned();
    const split = authoredRows && !isSectioned;
    const usesOverflow = overflowActive();
    const lockRows = usesOverflow && authoredRows;
    const perRow = usesOverflow && multi && layout === "rows" && overflow?.perRow === true;
    nav.classList.toggle("lg-navbar--multirow", multi);
    nav.classList.toggle("lg-navbar--wrap", multi && layout === "wrap");
    nav.classList.toggle("lg-navbar--split", split);
    placeCollapseToggle();
    clearSectionWidths();
    const hiddenUnits = [...collapseUnits.keys()].filter(
      (unit) => unit.classList.contains("lg-navbar__collapse-hidden")
    );
    hiddenUnits.forEach((unit) => unit.classList.remove("lg-navbar__collapse-hidden"));
    let flow = flowItems();
    let measured = flow.map(widthOf);
    if (measured.some((width) => width === void 0)) {
      restoreAll();
      flow = flowItems();
      measured = flow.map(widthOf);
    }
    let widthsForLayout = measured.map((width) => width ?? 0);
    const equal = nav.classList.contains("lg-navbar--equal") || equalWidth;
    const widest = equal ? Math.max(0, ...widthsForLayout) : 0;
    if (equal && multi) {
      widthsForLayout = widthsForLayout.map((width) => width ? widest : 0);
      nav.style.setProperty("--_lg-equal-width", `${widest}px`);
    } else nav.style.removeProperty("--_lg-equal-width");
    const widthFor = new Map(flow.map((button, index) => [button, widthsForLayout[index] ?? 0]));
    const active = flow.filter((button) => (widthFor.get(button) ?? 0) > 0);
    const rowKeys = perRow ? [...new Set(active.map(rowOfItem))].sort((a2, b) => a2 - b) : usesOverflow ? [0] : [];
    for (const row of moreByRow.keys()) if (!rowKeys.includes(row)) removeMore(row);
    const room = availableWidth();
    const space = horizontalSpace(nav);
    const rowLimit = usesOverflow ? maxRows ?? (multi ? Infinity : 1) : Infinity;
    function onRow(button) {
      return authoredRows ? rowOfItem(button) : multi ? rowOf(homeOf(button) === nav ? button : homeOf(button)) : void 0;
    }
    function unitsFor(visible, entry, moreHome, triggerWidth = 0, row = 0) {
      const units = [];
      const byHome = /* @__PURE__ */ new Map();
      for (const button of visible) {
        const home = homeOf(button);
        const width = widthFor.get(button) ?? 0;
        if (home === nav) units.push({ element: button, width, row: onRow(button) });
        else {
          const widths2 = byHome.get(home) ?? [];
          widths2.push(width);
          byHome.set(home, widths2);
        }
      }
      const last = visible.at(-1);
      const triggerRow = perRow ? row : collapseToggle ? mainRow() : last && onRow(last);
      if (entry && moreHome === nav) units.push({ element: entry.button, width: triggerWidth, row: triggerRow });
      else if (entry && moreHome) byHome.set(moreHome, [...byHome.get(moreHome) ?? [], triggerWidth]);
      const adjustable = /* @__PURE__ */ new Map();
      for (const section of sections().slice(1)) {
        const members = byHome.get(section);
        if (!members?.length) continue;
        const sectionSpace = horizontalSpace(section);
        const overhead = sectionSpace.pad + sectionSpace.gap * (members.length - 1);
        const equalSection = section.hasAttribute("data-navbar-equal") && !vertical();
        const natural = equalSection ? Math.max(...members) : 0;
        if (equalSection) adjustable.set(section, { count: members.length, overhead, natural });
        units.push({
          element: section,
          width: overhead + (equalSection ? natural * members.length : members.reduce((sum, width) => sum + width, 0)),
          row: authoredRows ? rowOf(section) ?? 1 : multi ? rowOf(section) : void 0
        });
      }
      const rows = /* @__PURE__ */ new Map();
      for (const unit of units) {
        const row2 = unit.row ?? 1;
        rows.set(row2, [...rows.get(row2) ?? [], unit]);
      }
      for (const line of rows.values()) {
        const padded = space.pad + space.gap * Math.max(0, line.length - 1);
        let fixed = padded;
        let flexible = 0;
        for (const unit of line) {
          const section = adjustable.get(unit.element);
          if (!section) fixed += unit.width;
          else {
            fixed += section.overhead;
            flexible += section.natural * section.count;
          }
        }
        const ratio = flexible ? Math.min(1, Math.max(0, (room - fixed) / flexible)) : 1;
        for (const unit of line) {
          const section = adjustable.get(unit.element);
          if (!section) continue;
          const width = Math.max(1, section.natural * ratio);
          unit.width = section.overhead + section.count * width;
          unit.equalItemWidth = width;
        }
      }
      return units.sort((a2, b) => (a2.row ?? 1) - (b.row ?? 1));
    }
    const fits2 = (units) => {
      const lines = breakLines(units, room, space.gap, space.pad, !multi, lockRows);
      return lines.length <= rowLimit && lines.every((line) => lineWidth(line, space.gap, space.pad) <= room + 0.5);
    };
    const plans = [];
    const arranged = [];
    if (!usesOverflow) arranged.push(...unitsFor(active));
    for (const row of rowKeys) {
      const entry = ensureMore(row);
      const members = perRow ? active.filter((button) => rowOfItem(button) === row) : active;
      const home = members.at(-1) ? homeOf(members.at(-1)) : nav;
      if (entry.button.parentElement !== home && !entry.button.parentElement?.isConnected) home.append(entry.button);
      if (perRow && home === nav) entry.button.dataset.navbarRow = String(row);
      else delete entry.button.dataset.navbarRow;
      const moreWidth = Math.max(measureMore(entry), widest);
      const movable = members.filter((button) => button.getAttribute("data-navbar-overflow") !== "never");
      const candidates2 = collapseOptions && authoredRows && !perRow ? [...movable].sort((a2, b) => Number(collapsibleItem(a2)) - Number(collapsibleItem(b))) : movable;
      const limit = resolveVisibleLimit2(
        perRow ? overflow?.rowLimits?.[row] ?? overflow?.maxVisible : overflow?.maxVisible
      );
      const counts = /* @__PURE__ */ new Map();
      const kept = new Set(
        candidates2.filter((button) => {
          const section = homeOf(button);
          const count = counts.get(section) ?? 0;
          if (count >= sectionLimit(section)) return false;
          counts.set(section, count + 1);
          return true;
        }).slice(0, limit)
      );
      const fixed = new Set(members.filter((button) => !movable.includes(button)));
      const visible = () => members.filter((button) => fixed.has(button) || kept.has(button));
      const collapseHome = collapseToggle?.parentElement ?? void 0;
      const host = !perRow && collapseHome ? collapseHome : home;
      let units;
      let needsMore;
      while (true) {
        needsMore = kept.size < movable.length;
        units = unitsFor(visible(), needsMore ? entry : void 0, host, moreWidth, row);
        if (fits2(units)) break;
        if (!needsMore && kept.size) {
          const withTrigger = unitsFor(visible(), entry, host, moreWidth, row);
          units = withTrigger;
        }
        const overfull = breakLines(units, room, space.gap, space.pad, !multi, lockRows).find(
          (line) => lineWidth(line, space.gap, space.pad) > room + 0.5
        );
        const offendingRow = overfull?.[0]?.row;
        const remove = candidates2.findLast(
          (button) => kept.has(button) && (offendingRow === void 0 || onRow(button) === offendingRow)
        );
        if (!remove) break;
        kept.delete(remove);
      }
      const away = movable.filter((button) => !kept.has(button));
      arranged.push(...unitsFor(visible(), needsMore ? entry : void 0, host, moreWidth, row));
      plans.push(needsMore ? { entry, away, host } : { entry, away });
    }
    for (const [button] of homes) {
      const plan = plans.find(({ away }) => away.includes(button));
      if (!plan?.entry.host.contains(button)) restore(button);
    }
    hiddenUnits.forEach((unit) => unit.classList.add("lg-navbar__collapse-hidden"));
    for (const plan of plans) applyOverflow(plan.entry, plan.away, plan.host);
    const overflowed = flow.filter((button) => homes.has(button));
    if (overflowed.length !== lastOverflow.length || overflowed.some((item, index) => lastOverflow[index] !== item)) {
      lastOverflow = overflowed;
      options.onOverflowChange?.([...overflowed]);
    }
    for (const { element, equalItemWidth } of arranged) {
      if (equalItemWidth === void 0) continue;
      equalSections.add(element);
      element.style.setProperty("--_lg-section-equal-width", `${equalItemWidth}px`);
    }
    const displayed = arranged.filter(
      ({ element, row }) => !(collapseSpring.value === 0 && isCollapsedUnit(element, row))
    );
    if (multi) applyRows(breakLines(displayed, room, space.gap, space.pad, false, lockRows), space, split);
    else clearRows();
    paintCollapse();
  }
  function resolveVisibleLimit2(limit) {
    return resolveVisibleLimit(limit, window.innerWidth);
  }
  function sectionLimit(section) {
    return section === nav ? Infinity : parseSectionLimit(section.dataset.navbarMaxVisible, window.innerWidth);
  }
  function measureMore({ button }) {
    const wasHidden = button.hidden;
    button.hidden = false;
    const cached = widths.get(button);
    const key = widthKey(button);
    const width = compact && cached?.key === key ? cached.width : naturalWidth(button);
    if (!compact) widths.set(button, { key, width });
    button.hidden = wasHidden;
    return width;
  }
  function applyOverflow(entry, away, moreHost) {
    const focused = document.activeElement;
    const { button, host, popover } = entry;
    for (const [index, item] of away.entries()) {
      if (!host.contains(item)) {
        stopGlide(item);
        const anchor = document.createComment("navbar overflow");
        homes.set(item, homeOf(item));
        item.before(anchor);
        anchors.set(item, anchor);
        parkedItems.set(anchor, item);
      }
      if (host.children[index] !== item) host.insertBefore(item, host.children[index] ?? null);
    }
    button.hidden = !moreHost;
    if (moreHost && (button.parentElement !== moreHost || button.nextElementSibling)) moreHost.append(button);
    if ((!moreHost || collapsed && isCollapsedUnit(moreHost)) && popover.open) popover.hide();
    if (focused instanceof HTMLElement && focused !== document.activeElement && focused.isConnected && host.contains(focused)) {
      (popover.open ? focused : button).focus({ preventScroll: true });
    }
    entry.dot.hidden = !away.some((item) => badges.entries.has(item));
  }
  function applyRows(lines, space, split) {
    const widest = Math.max(0, ...lines.map((line) => lineWidth(line, space.gap, space.pad)));
    nav.style.setProperty("--_lg-rows-width", `${Math.ceil(widest + 1)}px`);
    const nextOrdered = /* @__PURE__ */ new Set();
    lines.forEach((line, index) => {
      for (const unit of line) {
        nextOrdered.add(unit.element);
        if (unit.element.style.order !== String(index * 2)) unit.element.style.order = String(index * 2);
      }
    });
    for (const unit of orderedUnits) if (!nextOrdered.has(unit)) unit.style.removeProperty("order");
    orderedUnits = nextOrdered;
    while (breaks.length < lines.length - 1) {
      const line = document.createElement("span");
      line.className = "lg-navbar__break";
      line.setAttribute("aria-hidden", "true");
      nav.append(line);
      breaks.push(line);
    }
    breaks.splice(Math.max(0, lines.length - 1)).forEach((node) => node.remove());
    breaks.forEach((node, index) => {
      node.style.order = String(index * 2 + 1);
    });
    collapseLines = lines;
    paintCollapse();
    paintRowSurfaces(split ? lines : [], space.pad / 2);
  }
  function paintSurfaces(groups2, host, pad) {
    const pool = surfaces.filter((surface) => surface.parentElement === host);
    while (pool.length < groups2.length) {
      const surface = document.createElement("span");
      surface.className = "lg-navbar__surface";
      surface.setAttribute("aria-hidden", "true");
      host.insertBefore(surface, host === nav ? lens.nextSibling : host.firstChild);
      surfaces.push(surface);
      pool.push(surface);
    }
    for (const surface of pool.splice(groups2.length)) {
      surface.remove();
      surfaces.splice(surfaces.indexOf(surface), 1);
    }
    groups2.forEach((group, index) => {
      const surface = pool[index];
      if (!surface) return;
      const boxes = group.map(
        (element) => host === nav ? boxOf(element) : {
          left: element.offsetLeft,
          top: element.offsetTop,
          width: element.offsetWidth,
          height: element.offsetHeight
        }
      );
      const left = Math.min(...boxes.map((box) => box.left)) - pad;
      const top = Math.min(...boxes.map((box) => box.top)) - pad;
      const right = Math.max(...boxes.map((box) => box.left + box.width)) + pad;
      const bottom = Math.max(...boxes.map((box) => box.top + box.height)) + pad;
      Object.assign(surface.style, {
        left: `${left}px`,
        top: `${top}px`,
        width: `${right - left}px`,
        height: `${bottom - top}px`
      });
    });
  }
  function paintMixed(sectioned2) {
    const direct = buttonsIn(nav).filter(isAvailable);
    const mixed = sectioned2 && direct.length > 0 && !nav.classList.contains("lg-navbar--multirow");
    nav.classList.toggle("lg-navbar--mixed", mixed);
    for (const item of buttonsIn(nav)) item.removeAttribute("data-lg-navbar-run");
    if (!mixed) {
      if (!nav.classList.contains("lg-navbar--split")) {
        for (const surface of surfaces.filter((node) => node.parentElement === nav)) {
          surface.remove();
          surfaces.splice(surfaces.indexOf(surface), 1);
        }
      }
      return;
    }
    direct[0]?.setAttribute("data-lg-navbar-run", direct.length === 1 ? "only" : "start");
    if (direct.length > 1) direct[direct.length - 1]?.setAttribute("data-lg-navbar-run", "end");
    paintSurfaces([direct], nav, 4);
  }
  function openOverflow({ focus = false, row } = {}) {
    const more = row === void 0 ? allMore().findLast(({ button }) => isAvailable(button)) : moreByRow.get(row);
    if (more) showMore(more, focus);
  }
  function showMore(more, focus = false) {
    if (!isAvailable(more.button)) return;
    for (const entry of allMore()) if (entry !== more) entry.popover.hide();
    more.popover.show({ focus });
  }
  let animations = { reflow: false, popovers: false, tap: false, badges: false };
  let mounted = false;
  const motionOn = (kind) => animations[kind] && !reducedMotion32.matches;
  function setAnimations(value) {
    const all = value === true;
    const pick = typeof value === "object" ? value : {};
    animations = {
      reflow: all || Boolean(pick.reflow),
      popovers: all || Boolean(pick.popovers),
      tap: all || Boolean(pick.tap),
      badges: all || Boolean(pick.badges)
    };
    nav.classList.toggle("lg-navbar--anim-tap", animations.tap);
  }
  const glides = /* @__PURE__ */ new Map();
  const reflowing = () => mounted && motionOn("reflow") && !gesture?.dragging && !nav.classList.contains("lg-navbar--compacting") && enabled();
  function snapshot() {
    const rects = /* @__PURE__ */ new Map();
    for (const item of items())
      if (!moreFor(item)?.host.contains(item) && isAvailable(item)) rects.set(item, item.getBoundingClientRect());
    return rects;
  }
  function glide(before) {
    for (const item of items()) {
      if (moreFor(item)?.host.contains(item) || !isAvailable(item)) continue;
      const now = item.getBoundingClientRect();
      const state = glides.get(item);
      const progress = state?.spring.value ?? 0;
      const left = now.left - (state ? state.dx * progress : 0);
      const top = now.top - (state ? state.dy * progress : 0);
      const old = before.get(item);
      const dx = old ? old.left - left : 0;
      const dy = old ? old.top - top : 10;
      if (old && Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
      const entry = state ?? {
        dx: 0,
        dy: 0,
        entering: !old,
        translate: item.style.translate,
        opacity: item.style.opacity,
        spring: createSpring(
          0,
          (value) => {
            const glideState = glides.get(item);
            if (!glideState) return;
            item.style.translate = `${(glideState.dx * value).toFixed(2)}px ${(glideState.dy * value).toFixed(2)}px`;
            if (glideState.entering) item.style.opacity = String(Math.min(1, Math.max(0, 1 - value)));
          },
          { response: 0.42, dampingRatio: 0.86, precision: 2e-3, onRest: () => stopGlide(item) }
        )
      };
      entry.dx = dx;
      entry.dy = dy;
      glides.set(item, entry);
      entry.spring.set(1);
      entry.spring.to(0);
    }
  }
  const exits = /* @__PURE__ */ new Map();
  function fadeOut(item, rect) {
    if (!rect || reducedMotion32.matches || !enabled()) return;
    clearExit(item);
    const ghost = item.cloneNode(true);
    for (const node of [ghost, ...ghost.querySelectorAll("[id]")]) node.removeAttribute("id");
    for (const { name } of [...ghost.attributes])
      if (name.startsWith("data-") || name === "aria-current") ghost.removeAttribute(name);
    const { left, top } = nav.getBoundingClientRect();
    const style = getComputedStyle(item);
    Object.assign(ghost.style, {
      position: "absolute",
      left: `${rect.left - left - nav.clientLeft}px`,
      top: `${rect.top - top - nav.clientTop}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      boxSizing: "border-box",
      color: style.color,
      pointerEvents: "none",
      order: "",
      translate: "none",
      display: style.display,
      justifyItems: style.justifyItems,
      alignContent: style.alignContent,
      gap: style.gap,
      padding: style.padding,
      background: "transparent",
      border: "0",
      font: style.font
    });
    ghost.inert = true;
    ghost.setAttribute("aria-hidden", "true");
    ghost.setAttribute("data-navbar-generated", "");
    const overlay = document.createElement("span");
    overlay.style.display = "contents";
    overlay.append(ghost);
    nav.append(overlay);
    const motion = createSpring(
      1,
      (value) => {
        ghost.style.opacity = String(value);
        ghost.style.translate = `0 ${(1 - value) * 8}px`;
      },
      { precision: 2e-3, onRest: () => clearExit(item) }
    );
    exits.set(item, { overlay, motion });
    motion.to(0);
  }
  function clearExit(item) {
    const exit = exits.get(item);
    if (!exit) return;
    exit.motion.stop();
    exit.overlay.remove();
    exits.delete(item);
  }
  function stopGlide(item) {
    const state = glides.get(item);
    if (!state) return;
    state.spring.stop();
    item.style.translate = state.translate;
    item.style.opacity = state.opacity;
    if (item.getAttribute("style") === "") item.removeAttribute("style");
    glides.delete(item);
  }
  function requireItem(item) {
    if (!items().includes(item)) throw new Error("The button does not belong to this navbar.");
  }
  const runtimeVisibility = /* @__PURE__ */ new WeakSet();
  function setItemHidden(item, hidden) {
    requireItem(item);
    runtimeVisibility.add(item);
    if (item.hidden === hidden) return;
    if (!hidden) clearExit(item);
    const before = !reducedMotion32.matches && enabled() && !gesture?.dragging && !collapseSpring.moving ? snapshot() : void 0;
    if (hidden) {
      fadeOut(item, before?.get(item));
      if (item.contains(document.activeElement)) {
        const next = items().find((other) => other !== item && nav.contains(other) && isAvailable(other));
        next?.focus({ preventScroll: true });
      }
      popovers.get(item)?.hide();
      stopGlide(item);
    }
    item.hidden = hidden;
    syncNow(false);
    if (before) glide(before);
  }
  let updating = false;
  function update(replacement, settings = {}) {
    const { key, animate = true } = settings;
    if (signal.aborted || replacement === nav || nav.contains(replacement)) return;
    contextActions.hide(false);
    const focused = document.activeElement;
    const before = animate && !reducedMotion32.matches && enabled() ? snapshot() : void 0;
    const focusWasInside = focused instanceof HTMLElement && nav.contains(focused);
    hideMore();
    restoreAll();
    clearInk();
    updating = true;
    try {
      reconcile(replacement, key, before);
      if (settings.layout !== void 0) layout = settings.layout;
      if (settings.maxRows !== void 0) maxRows = settings.maxRows ?? void 0;
      if (settings.collapsible !== void 0) configureCollapse(settings.collapsible);
    } finally {
      updating = false;
    }
    syncNow(!before);
    if (before) glide(before);
    if (focusWasInside && focused instanceof HTMLElement) {
      const target = focused.isConnected && !focused.closest("[inert]") && focused.getClientRects().length ? focused : lensTarget() ?? collapseToggle ?? allMore().at(-1)?.button;
      target?.focus({ preventScroll: true });
    }
  }
  function reconcile(replacement, key, before) {
    const old = new Set(items().filter((item) => item !== collapseToggle && !isMore(item)));
    for (const item of old) stopGlide(item);
    const oldSections = sections().slice(1);
    const adopt = replacement.ownerDocument !== document || !replacement.isConnected;
    const identify = (element) => key?.(element) ?? defaultKey(element);
    const match = (nodes, incoming) => findKeyedMatch(nodes, incoming, identify, authored);
    function patch(node, incoming, managed) {
      if (node === incoming) return;
      for (const { name } of [...node.attributes]) {
        if (!managed.has(name) && !incoming.hasAttribute(name)) node.removeAttribute(name);
      }
      for (const { name, value } of incoming.attributes) {
        if (!managed.has(name) && node.getAttribute(name) !== value) node.setAttribute(name, value);
      }
    }
    const sectionStyles = [
      "--lg-nav-refraction-filter",
      "--lg-nav-blur",
      "--lg-nav-rim",
      "--lg-nav-highlight",
      "--lg-nav-shadow"
    ];
    const busyClass = "lg-navbar__glass--busy";
    const authored = (node, incoming) => {
      const clone = node.cloneNode(true);
      clone.style.removeProperty("order");
      clone.removeAttribute("data-lg-navbar-run");
      if (clone.getAttribute("style") === "") clone.removeAttribute("style");
      if (node instanceof HTMLButtonElement || node instanceof HTMLAnchorElement) {
        if (generatedLabels.has(node)) clone.removeAttribute("aria-label");
        for (const generated of clone.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr")) generated.remove();
      }
      if (node.hasAttribute("data-navbar-section")) {
        clone.classList.remove(busyClass);
        if (!clone.className && !incoming.hasAttribute("class")) clone.removeAttribute("class");
        for (const property of sectionStyles) {
          if (!incoming.style.getPropertyValue(property)) clone.style.removeProperty(property);
        }
        if (!clone.getAttribute("style")) clone.removeAttribute("style");
        return clone.cloneNode(false).isEqualNode(incoming.cloneNode(false));
      }
      return clone.isEqualNode(incoming);
    };
    function reconcileItem(incoming) {
      const item = match(old, incoming);
      if (!item) {
        const added = adopt ? incoming : incoming.cloneNode(true);
        if (added.getAttribute("data-navbar-hidden") === "false") added.hidden = false;
        return added;
      }
      old.delete(item);
      releaseCollapseUnit(item);
      if (generatedLabels.delete(item)) item.removeAttribute("aria-label");
      const badge = badges.entries.get(item);
      const managed = /* @__PURE__ */ new Set(["data-lg-navbar-run"]);
      if (badge) managed.add("aria-describedby");
      if (popovers.has(item)) ["aria-controls", "aria-expanded", "aria-haspopup"].forEach((name) => managed.add(name));
      const explicitVisibility = incoming.getAttribute("data-navbar-hidden");
      if (incoming.hidden || explicitVisibility === "false") runtimeVisibility.delete(item);
      if (runtimeVisibility.has(item)) managed.add("hidden");
      patch(item, incoming, managed);
      if (explicitVisibility === "false") item.hidden = false;
      const content = Array.from(item.childNodes).filter((child) => child !== badge?.badge && child !== badge?.text);
      if (content.length !== incoming.childNodes.length || content.some((child, index) => !child.isEqualNode(incoming.childNodes[index]))) {
        for (const child of content) child.parentNode?.removeChild(child);
        item.prepend(...Array.from(incoming.childNodes, (child) => child.cloneNode(true)));
      }
      widths.delete(item);
      return item;
    }
    for (const incoming of replacement.querySelectorAll(`${sectionSelector}, ${ITEM_SELECTOR}`)) {
      if (!incoming.hasAttribute("data-navbar-section")) {
        nav.append(reconcileItem(incoming));
        continue;
      }
      const reused = match(oldSections, incoming);
      const section = reused ?? (adopt ? incoming : incoming.cloneNode(false));
      if (reused) {
        oldSections.splice(oldSections.indexOf(reused), 1);
        releaseCollapseUnit(reused);
        const busy = reused.classList.contains(busyClass);
        const glass = sectionStyles.map((property) => [property, reused.style.getPropertyValue(property)]);
        patch(reused, incoming, /* @__PURE__ */ new Set());
        if (busy) reused.classList.add(busyClass);
        for (const [property, value] of glass) {
          if (value && !reused.style.getPropertyValue(property)) reused.style.setProperty(property, value);
        }
      }
      const controls = section === incoming ? null : section.querySelector(":scope > [data-navbar-generated]");
      for (const item of buttonsIn(incoming)) {
        const next = reconcileItem(item);
        if (section !== incoming) section.insertBefore(next, controls);
        else if (next !== item) item.replaceWith(next);
      }
      nav.append(section);
    }
    for (const item of old) {
      fadeOut(item, before?.get(item));
      popovers.get(item)?.destroy();
      const badge = badges.entries.get(item);
      if (badge) {
        badge.badge.remove();
        badge.text.remove();
        if (badge.describedBy === null) item.removeAttribute("aria-describedby");
        else item.setAttribute("aria-describedby", badge.describedBy);
        badges.forget(item);
      }
      if (generatedLabels.delete(item)) item.removeAttribute("aria-label");
      releaseCollapseUnit(item);
      item.remove();
      homes.delete(item);
      presses.get(item)?.stop();
      presses.delete(item);
      magnifySprings.get(item)?.stop();
      magnifySprings.delete(item);
    }
    oldSections.forEach((section) => {
      releaseCollapseUnit(section);
      section.remove();
    });
  }
  let syncing = false;
  function sync(immediate = false) {
    if (updating || signal.aborted || syncing) return;
    const before = reflowing() && !collapseSpring.moving ? snapshot() : void 0;
    syncNow(before ? false : immediate);
    if (before) glide(before);
  }
  function syncNow(immediate) {
    if (signal.aborted || syncing) return;
    syncing = true;
    try {
      paintLayout(immediate);
    } finally {
      syncing = false;
    }
  }
  function paintLayout(immediate) {
    if (ink && !spring.moving && !crossSpring.moving && !gesture?.dragging) clearInk();
    const isEnabled = enabled();
    nav.classList.toggle("lg-navbar--enabled", isEnabled);
    labelItems();
    const groups2 = sections().slice(1);
    nav.classList.toggle("lg-navbar--sectioned", groups2.length > 0);
    if (!(compact && nav.classList.contains("lg-navbar--compacting"))) layoutPass();
    paintMixed(groups2.length > 0);
    const split = nav.classList.contains("lg-navbar--split");
    const glass = groups2.length ? groups2 : split ? surfaces.filter((surface) => surface.parentElement === nav) : [nav];
    const more = openMore();
    if (more) {
      if (more.host.classList.contains("lg-navbar__overflow--individual")) {
        paintSurfaces(
          buttonsIn(more.host).map((button) => [button]),
          more.host,
          0
        );
      }
      if (more.host.classList.contains("lg-navbar__overflow--shared")) glass.push(more.host);
      else if (more.host.classList.contains("lg-navbar__overflow--individual"))
        glass.push(...surfaces.filter((surface) => surface.parentElement === more.host));
    }
    refraction?.sync(isEnabled ? glass : []);
    fitEqualWidth();
    nav.classList.toggle("lg-navbar--free", freeSwipe());
    tint.update();
    if (followCollapsePreview()) return;
    const target = lensTarget();
    if (!target) {
      lens.hidden = true;
      spring.stop();
      crossSpring.stop();
      clearInk();
      return;
    }
    placeLens(target, void 0, !immediate && isEnabled);
    const { start } = measure(target);
    const velocity = releaseVelocity && performance.now() - releaseVelocity.at < 600 ? releaseVelocity.value : void 0;
    releaseVelocity = void 0;
    if (immediate || !isEnabled) {
      if (!gesture?.dragging) clearInk();
      spring.set(start);
    } else {
      if (Math.abs(spring.value - start) > 0.5 || spring.moving || crossSpring.moving) startInk();
      if (Math.abs(spring.target - start) > 0.05 || !spring.moving && Math.abs(spring.value - start) > 0.05 || velocity !== void 0)
        spring.to(start, velocity);
    }
  }
  function freeSwipe() {
    if (vertical() || reorderMode) return false;
    return nav.classList.contains("lg-navbar--multirow") || allMore().some(({ button }) => !button.hidden) || popovers.size > 0;
  }
  function buttonAt(event) {
    const button = event.target instanceof Element ? event.target.closest("button, a[href]") : null;
    return button && items().includes(button) && isAvailable(button) ? button : null;
  }
  function pointOf(event) {
    const rect = nav.getBoundingClientRect();
    return { x: event.clientX - rect.left - nav.clientLeft, y: event.clientY - rect.top - nav.clientTop };
  }
  function eventPosition(event) {
    const point = pointOf(event);
    return vertical() ? point.y : point.x;
  }
  function peers(button) {
    return button.parentElement ? buttonsIn(button.parentElement) : [];
  }
  function reorder(order) {
    if (order.length === 0) return;
    const section = order[0].parentElement;
    const original = peers(order[0]).filter((button) => !isMore(button));
    if (!section || order.length !== original.length || new Set(order).size !== order.length || order.some((button) => !original.includes(button) || !items().includes(button))) {
      throw new Error("Pass every button in one navbar section exactly once.");
    }
    const focused = document.activeElement;
    const slots = original.map((button) => {
      const slot = document.createComment("navbar reorder");
      button.before(slot);
      return slot;
    });
    slots.forEach((slot, index) => slot.replaceWith(order[index]));
    if ((focused instanceof HTMLButtonElement || focused instanceof HTMLAnchorElement) && order.includes(focused))
      focused.focus({ preventScroll: true });
    options.onReorder?.([...order], section);
    sync(true);
  }
  function moveTo(button, target) {
    if (button === target) return;
    const order = peers(button).filter((peer) => !isMore(peer));
    const index = order.indexOf(target);
    if (index < 0) return;
    order.splice(order.indexOf(button), 1);
    order.splice(index, 0, button);
    reorder(order);
  }
  const presses = /* @__PURE__ */ new Map();
  function pressSpring(item) {
    let spring2 = presses.get(item);
    if (!spring2) {
      spring2 = createSpring(
        0,
        (value) => {
          if (Math.abs(value) < 1e-3) item.style.removeProperty("--_lg-press");
          else item.style.setProperty("--_lg-press", value.toFixed(4));
        },
        { response: 0.28, dampingRatio: 0.55, precision: 2e-3 }
      );
      presses.set(item, spring2);
    }
    return spring2;
  }
  function release() {
    for (const spring2 of presses.values()) spring2.to(0);
  }
  const bounces = /* @__PURE__ */ new Map();
  function bounce(item) {
    if (!motionOn("tap")) return;
    const icon = item.querySelector("[data-navbar-icon]");
    if (!icon) return;
    let spring2 = bounces.get(icon);
    if (!spring2) {
      spring2 = createSpring(
        0,
        (value) => {
          if (Math.abs(value) < 1e-3) icon.style.removeProperty("--_lg-bounce");
          else icon.style.setProperty("--_lg-bounce", value.toFixed(4));
        },
        { response: 0.5, dampingRatio: 0.42, precision: 2e-3 }
      );
      bounces.set(icon, spring2);
    }
    spring2.set(1);
    spring2.to(0);
  }
  function markCurrent(button) {
    if (button.getAttribute("aria-current") !== "page") bounce(button);
    for (const current of nav.querySelectorAll('[aria-current="page"]')) current.removeAttribute("aria-current");
    button.setAttribute("aria-current", "page");
  }
  function select(button) {
    if (options.autoSelect !== false) markCurrent(button);
    options.onSelect?.(button);
  }
  function activate(button, { keyboard = false, swipe = false, keepOpen = false } = {}) {
    if (button === collapseToggle) {
      activateCollapse();
      return;
    }
    const overflowEntry = moreFor(button);
    if (overflowEntry?.button === button) {
      if (!keepOpen && overflowEntry.popover.open) overflowEntry.popover.hide({ reason: "trigger" });
      else showMore(overflowEntry, keyboard);
      return;
    }
    const context = contextActions.state;
    if (context?.back && button === context.back) {
      const { onBack } = context;
      contextActions.hide(keyboard);
      onBack?.();
      return;
    }
    const popover = popovers.get(button);
    if (popover) {
      if (keepOpen) popover.show();
      else popover.toggle({ focus: keyboard });
      return;
    }
    const fromOverflow = overflowEntry?.host.contains(button);
    if (isAction(button)) options.onAction?.(button);
    else if (swipe && button instanceof HTMLAnchorElement) button.click();
    else select(button);
    if (fromOverflow) overflowEntry?.popover.hide({ reason: "selection", restoreFocus: keyboard });
  }
  function blendedSize(spans, position) {
    const centres = spans.map(({ start, size }) => start + size / 2);
    if (position <= centres[0]) return spans[0].size;
    for (let i = 1; i < spans.length; i++) {
      if (position <= centres[i]) {
        const t2 = (position - centres[i - 1]) / (centres[i] - centres[i - 1] || 1);
        return spans[i - 1].size + (spans[i].size - spans[i - 1].size) * t2;
      }
    }
    return spans[spans.length - 1].size;
  }
  function velocityOf(points) {
    if (points.length < 2) return 0;
    const first = points[0], last = points[points.length - 1];
    const seconds = (last.time - first.time) / 1e3;
    return seconds > 0 ? (last.position - first.position) / seconds : 0;
  }
  function candidates() {
    if (gesture?.draggedItem)
      return peers(gesture.draggedItem).filter((button) => isAvailable(button) && !isMore(button));
    return items().filter((button) => isAvailable(button) && (allowsSwipe(button) || button === collapseToggle));
  }
  function closest(buttons, position) {
    return buttons.reduce((best, next) => {
      const { start, size } = measure(next);
      if (!best) return next;
      const current = measure(best);
      return Math.abs(start + size / 2 - position) < Math.abs(current.start + current.size / 2 - position) ? next : best;
    }, void 0);
  }
  function closestTo(buttons, point) {
    let best;
    let distance = Infinity;
    for (const button of buttons) {
      const box = boxOf(button);
      const dx = Math.max(box.left - point.x, 0, point.x - box.left - box.width);
      const dy = Math.max(box.top - point.y, 0, point.y - box.top - box.height);
      const score = dx * dx + dy * dy * 1.4;
      if (score < distance) {
        best = button;
        distance = score;
      }
    }
    return best;
  }
  const inColumn = (button, point) => {
    const box = boxOf(button);
    return vertical() ? point.y >= box.top && point.y <= box.top + box.height : point.x >= box.left && point.x <= box.left + box.width;
  };
  const near = (element, point, margin) => {
    const box = boxOf(element);
    return point.x >= box.left - margin && point.x <= box.left + box.width + margin && point.y >= box.top - margin && point.y <= box.top + box.height + margin;
  };
  function itemSwipeDirections(item) {
    const value = item.getAttribute("data-navbar-item-swipe");
    if (value === null) return [];
    const listed = value.split(/\s+/).filter(Boolean);
    if (!listed.length) return vertical() ? ["left", "right"] : ["up", "down"];
    return SWIPE_DIRECTIONS.filter((direction) => listed.includes(direction));
  }
  function swipeProgress(event, origin, swipe) {
    const { distance, ratio, duration, delay } = { ...ITEM_SWIPE, ...options.itemSwipe };
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    const axis = swipe.axis ?? (Math.abs(dx) > Math.abs(dy) ? "x" : "y");
    const [main, other] = axis === "x" ? [dx, dy] : [dy, dx];
    const direction = axis === "x" ? main < 0 ? "left" : "right" : main < 0 ? "up" : "down";
    const movedAt = swipe.movedAt ?? swipe.pressedAt;
    const ready = movedAt - swipe.pressedAt >= delay && (duration <= 0 || performance.now() - movedAt <= duration) && Math.abs(main) >= distance && Math.abs(main) >= Math.abs(other) * ratio && swipe.directions.includes(direction);
    const travelled = Math.abs(main);
    return { direction, distance: travelled, progress: Math.min(1, travelled / (distance || 1)), ready };
  }
  let swipeHint;
  function showSwipeHint(item, state) {
    if (!options.itemSwipe?.indicator) return;
    if (!state) {
      swipeHint?.classList.remove("lg-navbar__swipe-hint--on", "lg-navbar__swipe-hint--ready");
      return;
    }
    if (!swipeHint) {
      swipeHint = document.createElement("span");
      swipeHint.className = "lg-navbar__swipe-hint";
      swipeHint.setAttribute("aria-hidden", "true");
      nav.append(swipeHint);
    }
    const box = boxOf(item);
    const gap = 6;
    const anchor = {
      up: { x: box.left + box.width / 2, y: box.top - gap },
      down: { x: box.left + box.width / 2, y: box.top + box.height + gap },
      left: { x: box.left - gap, y: box.top + box.height / 2 },
      right: { x: box.left + box.width + gap, y: box.top + box.height / 2 }
    }[state.direction];
    const length = 10 + 22 * state.progress;
    swipeHint.style.setProperty("--_lg-hint-x", `${anchor.x}px`);
    swipeHint.style.setProperty("--_lg-hint-y", `${anchor.y}px`);
    swipeHint.style.setProperty("--_lg-hint-length", `${length}px`);
    swipeHint.style.setProperty("--_lg-hint-angle", `${HINT_ANGLE[state.direction]}deg`);
    swipeHint.classList.add("lg-navbar__swipe-hint--on");
    swipeHint.classList.toggle("lg-navbar__swipe-hint--ready", state.ready);
  }
  function reportSwipeProgress(item, state) {
    showSwipeHint(item, state);
    options.onItemSwipeProgress?.(item, state);
  }
  function finish(event, cancelled = false) {
    if (!gesture || gesture.id !== event.pointerId) return;
    const { dragging, draggedItem, free, openedOverflow, collapseBeforePreview, swipe, origin } = gesture;
    if (swipe?.active) {
      gesture = void 0;
      nav.classList.remove("lg-navbar--pressed");
      if (nav.hasPointerCapture(event.pointerId)) nav.releasePointerCapture(event.pointerId);
      itemSwipeEnded = performance.now();
      const state = cancelled ? void 0 : swipeProgress(event, origin, swipe);
      if (state?.ready) options.onItemSwipe?.(swipe.item, state.direction);
      reportSwipeProgress(swipe.item, null);
      return;
    }
    const point = pointOf(event);
    let target = dragging && !cancelled ? free ? freeTarget(candidates(), point) : closest(candidates(), eventPosition(event)) : void 0;
    if (target && (isMore(target) || target === collapseToggle) && !near(target, point, 4)) target = void 0;
    if (target && moreFor(target)?.host.contains(target) && !near(target, point, 4)) target = void 0;
    gesture = void 0;
    if (dragging) releaseVelocity = { value: velocityOf(samples), at: performance.now() };
    samples = [];
    nav.classList.remove("lg-navbar--pressed", "lg-navbar--dragging", "lg-navbar--lens-away");
    handedOff = false;
    items().forEach((button) => button.classList.remove("lg-navbar__preview"));
    if (nav.hasPointerCapture(event.pointerId)) nav.releasePointerCapture(event.pointerId);
    if (dragging) suppressClick = true;
    const committedPreview = collapseBeforePreview !== void 0 && target !== void 0 && (target === collapseToggle || collapseBeforePreview && collapsibleItem(target) && near(target, point, 4));
    if (collapseBeforePreview !== void 0) {
      if (committedPreview) commitCollapse(collapsed);
      else {
        applyCollapse(collapseBeforePreview);
        if (target && collapsibleItem(target) && collapseBeforePreview) target = void 0;
      }
    }
    if (target && !(committedPreview && target === collapseToggle)) {
      if (draggedItem) moveTo(draggedItem, target);
      else activate(target, { swipe: true, keepOpen: openedOverflow?.button === target });
    }
    if (openedOverflow && target !== openedOverflow.button && !(target && openedOverflow.host.contains(target))) {
      openedOverflow.popover.hide({ reason: "selection" });
    }
    sync();
    if (heldCompact !== void 0) setCompact(heldCompact);
  }
  nav.addEventListener(
    "dragstart",
    (event) => {
      if (enabled() && buttonAt(event)) event.preventDefault();
    },
    { signal }
  );
  nav.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      suppressClick = false;
      itemSwipeEnded = -Infinity;
      const button = buttonAt(event);
      if (!button || !enabled()) return;
      const lens2 = reorderMode || allowsSwipe(button) && !scrollOverflow();
      const directions = reorderMode ? [] : itemSwipeDirections(button);
      if (!lens2 && !directions.length) return;
      gesture = {
        id: event.pointerId,
        start: vertical() ? event.clientY : event.clientX,
        crossStart: vertical() ? event.clientX : event.clientY,
        origin: { x: event.clientX, y: event.clientY },
        free: freeSwipe(),
        dragging: false,
        draggedItem: reorderMode ? button : null,
        lens: lens2,
        ...directions.length ? { swipe: { item: button, directions, active: false, pressedAt: performance.now() } } : {}
      };
      if (lens2) nav.classList.add("lg-navbar--pressed");
    },
    { signal }
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (!gesture || gesture.id !== event.pointerId) return;
      const { swipe } = gesture;
      if (swipe && !gesture.dragging) {
        if (swipe.active) {
          reportSwipeProgress(swipe.item, swipeProgress(event, gesture.origin, swipe));
          return;
        }
        const dx = Math.abs(event.clientX - gesture.origin.x);
        const dy = Math.abs(event.clientY - gesture.origin.y);
        const axis = dx > dy ? "x" : "y";
        if (Math.max(dx, dy) >= 6 && swipe.directions.some((direction) => axisOf(direction) === axis)) {
          swipe.active = true;
          swipe.axis = axis;
          swipe.movedAt = performance.now();
          try {
            nav.setPointerCapture(event.pointerId);
          } catch {
          }
          nav.classList.remove("lg-navbar--pressed");
          release();
          reportSwipeProgress(swipe.item, swipeProgress(event, gesture.origin, swipe));
          return;
        }
      }
      if (!gesture.lens) return;
      let buttons = candidates();
      const canReveal = buttons.some(isMore);
      if (buttons.length < 2 && !canReveal) return;
      if (!gesture.dragging) {
        if (gesture.free) {
          if (Math.hypot(event.clientX - gesture.origin.x, event.clientY - gesture.origin.y) < 6) return;
        } else {
          const delta = Math.abs((vertical() ? event.clientY : event.clientX) - gesture.start);
          const crossDelta = Math.abs((vertical() ? event.clientX : event.clientY) - gesture.crossStart);
          if (delta < 6 || delta < crossDelta) return;
        }
        gesture.dragging = true;
        try {
          nav.setPointerCapture(event.pointerId);
        } catch {
        }
        startInk();
        release();
        nav.classList.add("lg-navbar--dragging");
      }
      if (handedOff) return;
      if (gesture.free) return dragFree(event, buttons);
      const position = eventPosition(event);
      const target = closest(buttons, position);
      if (!target) return;
      samples = [
        ...samples.filter((sample) => event.timeStamp - sample.time < 100),
        { position, time: event.timeStamp }
      ];
      buttons = buttons.filter((button) => !moreFor(button)?.host.contains(button));
      const spans = buttons.map(measure).sort((a2, b) => a2.start - b.start);
      const size = blendedSize(spans, position);
      const offset = position - size / 2;
      const min = spans[0].start, max = spans[spans.length - 1].start + spans[spans.length - 1].size - size;
      placeLens(target, size);
      spring.set(rubberBanded(offset, min, max, size));
      items().forEach((button) => button.classList.toggle("lg-navbar__preview", button === target));
    },
    { passive: true, signal }
  );
  function freeTarget(buttons, point) {
    const more = openMore();
    if (more && !near(more.host, point, 12)) {
      const inBar = buttons.filter((button) => !more.host.contains(button));
      if (inBar.length) return closestTo(inBar, point);
    }
    return closestTo(buttons, point);
  }
  function towardRevealedRows(point) {
    if (!collapseToggle) return false;
    const trigger = boxOf(collapseToggle);
    return collapseElements().some((element) => {
      if (!isCollapsedUnit(element) || !element.getClientRects().length) return false;
      const row = boxOf(element);
      if (near(element, point, 12)) return true;
      return row.top < trigger.top && point.y >= row.top && point.y <= trigger.top + trigger.height / 3 && point.x >= Math.min(row.left, trigger.left) - 12 && point.x <= Math.max(row.left + row.width, trigger.left + trigger.width) + 12;
    });
  }
  function dragFree(event, buttons) {
    if (!gesture) return;
    let point = pointOf(event);
    let target = freeTarget(buttons, point);
    if (!target) return;
    const overToggle = collapseToggle && target === collapseToggle && near(collapseToggle, point, 4);
    if (overToggle && gesture.collapseBeforePreview === void 0) {
      gesture.collapseBeforePreview = collapsed;
      applyCollapse(!collapsed);
      buttons = candidates();
      point = pointOf(event);
    } else if (!overToggle && gesture.collapseBeforePreview !== void 0) {
      const intoRevealedRows = gesture.collapseBeforePreview && towardRevealedRows(point);
      if (!intoRevealedRows) {
        const previous = gesture.collapseBeforePreview;
        delete gesture.collapseBeforePreview;
        applyCollapse(previous);
        buttons = candidates();
        point = pointOf(event);
        target = freeTarget(buttons, point);
        if (!target) return;
      }
    }
    const more = moreFor(target);
    const overTrigger = more?.button === target && inColumn(target, point);
    const opened = gesture.openedOverflow;
    const overMenu = opened?.host.contains(target) && near(opened.host, point, 12);
    if (overTrigger && !more.popover.open) {
      showMore(more);
      if (more.popover.open) gesture.openedOverflow = more;
      reink();
    } else if (opened?.popover.open && !overTrigger && !overMenu) {
      opened.popover.hide({ reason: "selection" });
      reink();
    }
    samples = [
      ...samples.filter((sample) => event.timeStamp - sample.time < 100),
      { position: point.x, time: event.timeStamp }
    ];
    items().forEach((button) => button.classList.toggle("lg-navbar__preview", button === target));
    const inMenu = inMoreMenu(target);
    nav.classList.toggle("lg-navbar--lens-away", inMenu);
    if (inMenu) return;
    const box = boxOf(target);
    const row = buttons.filter((button) => {
      if (moreFor(button)?.host.contains(button) !== more?.host.contains(target)) return false;
      return Math.abs(boxOf(button).top - box.top) < 4;
    });
    const spans = row.map((button) => ({ start: boxOf(button).left, size: boxOf(button).width })).sort((a2, b) => a2.start - b.start);
    const size = blendedSize(spans, point.x);
    const min = spans[0].start, max = spans[spans.length - 1].start + spans[spans.length - 1].size - size;
    placeLens(target, size);
    spring.set(rubberBanded(point.x - size / 2, min, max, size));
  }
  nav.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.button !== 0 || !motionOn("tap")) return;
      const item = buttonAt(event);
      if (item) pressSpring(item).to(1);
    },
    { signal }
  );
  window.addEventListener("pointerup", release, { signal });
  window.addEventListener("pointercancel", release, { signal });
  window.addEventListener("pointerup", (event) => finish(event), { signal });
  window.addEventListener("pointercancel", (event) => finish(event, true), { signal });
  nav.addEventListener(
    "lostpointercapture",
    (event) => {
      if (event.target === nav) finish(event, true);
    },
    { signal }
  );
  nav.addEventListener(
    "click",
    (event) => {
      if (event.detail === 0 || performance.now() - itemSwipeEnded > 1e3) return;
      itemSwipeEnded = -Infinity;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { capture: true, signal }
  );
  nav.addEventListener(
    "click",
    (event) => {
      if (suppressClick && event.detail > 0) {
        suppressClick = false;
        event.stopPropagation();
        return;
      }
      const button = buttonAt(event);
      if (!button || reorderMode) return;
      activate(button, { keyboard: event.detail === 0 });
      sync();
    },
    { signal }
  );
  nav.addEventListener("focusin", (event) => {
    if (!scrollOverflow() || !(event.target instanceof HTMLElement)) return;
    const item = event.target.getBoundingClientRect();
    const bounds = nav.getBoundingClientRect();
    if (vertical()) nav.scrollTop += Math.min(0, item.top - bounds.top) + Math.max(0, item.bottom - bounds.bottom);
    else nav.scrollLeft += Math.min(0, item.left - bounds.left) + Math.max(0, item.right - bounds.right);
  }, { signal });
  bindKeyboard(nav, signal, disposer, options, {
    vertical,
    buttonAt,
    reorderPeers: (button) => peers(button).filter((peer) => isAvailable(peer) && !isMore(peer)),
    moveTo
  });
  function setPosition(position) {
    placement = position;
    if (position) nav.dataset.lgNavbarPosition = position;
    else delete nav.dataset.lgNavbarPosition;
    nav.classList.toggle("lg-navbar--vertical", vertical());
    sync(true);
  }
  let equalWidth = false;
  let equalOverflow = "natural";
  function fitEqualWidth() {
    nav.classList.toggle("lg-navbar--equal", equalWidth);
    nav.classList.toggle("lg-navbar--equal-truncate", equalWidth && equalOverflow === "truncate");
    nav.classList.toggle("lg-navbar--equal-grow", equalWidth && equalOverflow === "grow");
    if (equalWidth && equalOverflow === "natural" && !nav.classList.contains("lg-navbar--multirow") && items().some((button) => isAvailable(button) && !moreFor(button)?.host.contains(button) && !fits(button))) {
      nav.classList.remove("lg-navbar--equal");
    }
  }
  function fits(button) {
    const style = getComputedStyle(button);
    const room = button.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    return [...button.children].every(
      (child) => child.classList.contains("lg-navbar__badge") || child.classList.contains("lg-navbar__sr") || child.getBoundingClientRect().width <= room + 1
    );
  }
  function setEqualWidth(equal, overflowMode = equalOverflow) {
    equalWidth = equal;
    equalOverflow = overflowMode;
    sync(true);
  }
  function setLabels(visible) {
    nav.classList.toggle("lg-navbar--no-labels", !visible);
    sync(true);
  }
  function setBackground(background) {
    if (background !== void 0 && !CSS.supports("background", background))
      throw new Error("Invalid navbar background.");
    if (background === void 0) nav.style.removeProperty("--lg-nav-background");
    else nav.style.setProperty("--lg-nav-background", background);
  }
  function setLens({ style, accent, background, radius, blur, pressScale, dragScale } = {}) {
    function cssScale(scale) {
      if (scale === void 0) return void 0;
      const axes = typeof scale === "number" ? [scale] : scale;
      if (axes.some((axis) => !Number.isFinite(axis) || axis <= 0))
        throw new RangeError("Lens scales must be positive finite numbers.");
      return axes.join(" ");
    }
    if (blur !== void 0 && (!Number.isFinite(blur) || blur < 0))
      throw new RangeError("Lens blur must be a non-negative finite number.");
    const pressed = cssScale(pressScale);
    const dragging = cssScale(dragScale);
    if (style) lens.dataset.navbarLens = style;
    else delete lens.dataset.navbarLens;
    for (const [property, value] of [
      ["--lg-nav-lens-accent", accent],
      ["--lg-nav-lens-background", background],
      ["--lg-nav-lens-radius", radius],
      ["--lg-nav-lens-blur", blur === void 0 ? void 0 : `${blur}px`],
      ["--lg-nav-lens-press-scale", pressed],
      ["--lg-nav-lens-drag-scale", dragging]
    ]) {
      if (value === void 0) lens.style.removeProperty(property);
      else lens.style.setProperty(property, value);
    }
  }
  const COLOR_VARIABLES = {
    selected: "--lg-nav-accent",
    unselected: "--lg-nav-muted",
    selectedIcon: "--lg-nav-icon-accent",
    selectedLabel: "--lg-nav-label-accent",
    unselectedIcon: "--lg-nav-icon-color",
    unselectedLabel: "--lg-nav-label-color"
  };
  const contextActions = createContextActions(nav, COLOR_VARIABLES, {
    items,
    closePopovers: () => {
      hideMore();
      for (const popover of popovers.values()) popover.hide();
    },
    markCurrent,
    sync: () => sync(true),
    lastMore: () => allMore().at(-1)?.button
  });
  const originalColors = new Map(
    Object.values(COLOR_VARIABLES).map((variable) => [
      variable,
      { value: nav.style.getPropertyValue(variable), priority: nav.style.getPropertyPriority(variable) }
    ])
  );
  function setColors(colors = {}) {
    for (const [key, variable] of Object.entries(COLOR_VARIABLES)) {
      const value = colors[key];
      if (value) nav.style.setProperty(variable, value);
      else {
        const original = originalColors.get(variable);
        if (original?.value) nav.style.setProperty(variable, original.value, original.priority);
        else nav.style.removeProperty(variable);
      }
    }
    refreshColors();
  }
  function refreshColors() {
    if (!ink) return;
    clearInk();
    startInk();
    paintInk();
  }
  let collapseOptions = options.collapsible === true ? {} : options.collapsible || void 0;
  let collapsed = collapseOptions?.initial === "collapsed";
  let committedCollapsed = collapsed;
  let collapseEndPending = false;
  let collapsePress = false;
  let pendingOverflow;
  const collapsePressSpring = createSpring(0, () => {
  }, {
    response: 0.48,
    dampingRatio: 1,
    precision: 3e-3,
    onRest: () => {
      collapsePress = false;
      sync();
    }
  });
  let collapseLines = [];
  let collapseToggle;
  let restoreCollapseToggle;
  const collapseUnits = /* @__PURE__ */ new Map();
  let collapseGap = 0;
  let restoringCollapseRows = false;
  const collapseSpring = createSpring(
    collapsed ? 0 : 1,
    () => {
      if (restoringCollapseRows) return;
      paintCollapse();
      if (nav.classList.contains("lg-navbar--split")) paintRowSurfaces(collapseLines, horizontalSpace(nav).pad / 2);
      if (!followCollapsePreview()) followActive(true);
    },
    {
      response: 0.4,
      dampingRatio: 1,
      ...collapseOptions?.spring,
      precision: 1e-3,
      onRest: finishCollapse
    }
  );
  function finishCollapse() {
    crossOffset = crossOrigin();
    crossReference = void 0;
    if (pendingOverflow && gesture?.collapseBeforePreview === void 0) {
      const { value } = pendingOverflow;
      pendingOverflow = void 0;
      replaceOverflow(value);
    } else syncNow(reducedMotion32.matches);
    if (gesture?.collapseBeforePreview !== void 0 || !collapseEndPending) return;
    collapseEndPending = false;
    options.onCollapseEnd?.(committedCollapsed);
  }
  let warnedCurrent = [];
  function currentItem() {
    const current = flowItems().filter((item) => item.getAttribute("aria-current") === "page");
    if (options.warnOnMultipleCurrent && current.length > 1 && (current.length !== warnedCurrent.length || current.some((item, index) => item !== warnedCurrent[index]))) {
      console.warn(
        'Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',
        nav
      );
    }
    warnedCurrent = current;
    return current.reduce(
      (best, item) => !best || layout === "rows" && rowOfItem(item) > rowOfItem(best) ? item : best,
      void 0
    );
  }
  function lensTarget() {
    const active = currentItem();
    const activeMore = moreFor(active);
    for (const { button } of allMore())
      button.toggleAttribute("data-navbar-overflow-current", activeMore?.button === button);
    const opened = openMore();
    if (opened && isAvailable(opened.button)) return opened.button;
    const toggle = collapseToggle instanceof HTMLButtonElement || collapseToggle instanceof HTMLAnchorElement ? collapseToggle : void 0;
    if (collapsePress && toggle && nav.contains(toggle) && isAvailable(toggle)) return toggle;
    if (active && collapsibleItem(active) && (collapsed || !isAvailable(activeMore?.button ?? active))) {
      const returning = activeMore?.button ?? active;
      if (!collapsed && collapseSpring.value > 0.35 && returning.getClientRects().length && !returning.hidden)
        return returning;
      return flowItems().find(
        (item) => item.hasAttribute("data-navbar-collapsed-current") && !collapsibleItem(item) && isAvailable(item) && !homes.has(item)
      ) ?? (toggle && nav.contains(toggle) && isAvailable(toggle) ? toggle : void 0) ?? (activeMore && isAvailable(activeMore.button) ? activeMore.button : void 0) ?? tabs().find((item) => !collapsibleItem(item) && !homes.has(item));
    }
    const target = activeMore?.button ?? active;
    return target && isAvailable(target) ? target : void 0;
  }
  function followCollapsePreview() {
    if (!gesture?.dragging || gesture.collapseBeforePreview === void 0) return false;
    const preview = items().find((item) => item.classList.contains("lg-navbar__preview") && isAvailable(item));
    if (preview && !moreFor(preview)?.host.contains(preview)) {
      placeLens(preview, lensSize);
      if (preview === collapseToggle) {
        const { start, size } = measure(preview);
        spring.set(start + (size - lensSize) / 2);
      }
    }
    return true;
  }
  function paintRowSurfaces(lines, pad) {
    paintSurfaces(
      lines.map((line) => line.map(({ element }) => element)),
      nav,
      pad
    );
    if (!collapseOptions) return;
    const rowSurfaces = surfaces.filter((surface) => surface.parentElement === nav);
    const last = mainRow();
    lines.forEach((line, index) => {
      const collapsing = line.every(({ element, row }) => isCollapsedUnit(element, row, last));
      rowSurfaces[index]?.style.setProperty("opacity", collapsing ? String(collapseSpring.value) : "1");
    });
  }
  function collapseElements() {
    const away = [...homes.keys()].filter((item) => homes.get(item) === nav);
    return [...nav.querySelectorAll(sectionSelector), ...buttonsIn(nav), ...away].filter(
      (element) => element !== collapseToggle && !isMore(element)
    );
  }
  function mainRow() {
    return Math.max(1, ...collapseElements().map((element) => rowOf(element) ?? 1));
  }
  function isCollapsedUnit(element, row = rowOf(element) ?? 1, last = mainRow()) {
    return Boolean(
      collapseOptions && multiRowActive() && layout === "rows" && element !== collapseToggle && (!isMore(element) || overflow?.perRow === true) && !element.contains(collapseToggle ?? null) && (collapseOptions.rows?.includes(row) ?? row < last)
    );
  }
  function placeCollapseToggle() {
    if (!collapseOptions || !collapseToggle?.hasAttribute("data-navbar-generated")) return;
    const last = mainRow();
    const host = [...nav.querySelectorAll(sectionSelector)].reverse().find((section) => !section.hidden && (rowOf(section) ?? 1) === last) ?? nav;
    const moreButton = allMore().find(({ button }) => button.parentElement === host)?.button ?? null;
    if (collapseToggle.parentElement !== host || host !== nav && collapseToggle.nextElementSibling !== moreButton) {
      host.insertBefore(collapseToggle, moreButton);
    }
    if (host === nav) collapseToggle.dataset.navbarRow = String(last);
    else delete collapseToggle.dataset.navbarRow;
    collapseToggle.hidden = !multiRowActive() || layout !== "rows" || !collapseElements().some((element) => isCollapsedUnit(element, rowOf(element) ?? 1, last));
  }
  function releaseCollapseUnit(element) {
    const previous = collapseUnits.get(element);
    if (!previous) return;
    element.inert = previous.inert;
    element.classList.remove("lg-navbar__collapse-unit", "lg-navbar__collapse-hidden");
    element.style.removeProperty("--_lg-collapse-height");
    element.style.removeProperty("--_lg-collapse-padding");
    element.style.removeProperty("--_lg-collapse-x");
    element.style.removeProperty("--_lg-collapse-y");
    collapseUnits.delete(element);
  }
  function paintCollapse(remeasure = false) {
    const progress = Math.min(1, Math.max(0, collapseSpring.value));
    const animating = progress > 0 && progress < 1;
    const active = Boolean(collapseOptions && multiRowActive() && layout === "rows" && !contextActions.state);
    const last = mainRow();
    const units = active ? [
      ...collapseElements(),
      ...allMore().filter(({ button }) => button.parentElement === nav && !button.hidden).map(({ button }) => button)
    ].filter(
      (element) => !moreFor(element)?.host.contains(element) && isCollapsedUnit(element, rowOf(element) ?? 1, last)
    ) : [];
    for (const element of collapseUnits.keys())
      if (!units.includes(element) || !animating && !collapsed && progress === 1) releaseCollapseUnit(element);
    if (!active) {
      nav.classList.remove("lg-navbar--collapsing");
      return;
    }
    if (animating && !nav.classList.contains("lg-navbar--collapsing")) {
      collapseGap = px(getComputedStyle(nav).rowGap) * 2;
    }
    nav.classList.toggle("lg-navbar--collapsing", animating);
    nav.style.setProperty("--_lg-collapse-progress", String(progress));
    const needsMeasurement = progress > 0 && units.some((element) => remeasure || !element.style.getPropertyValue("--_lg-collapse-height"));
    const anchorOption = collapseOptions?.anchor;
    const anchor = typeof anchorOption === "string" ? nav.querySelector(anchorOption) : anchorOption;
    const anchorBox = needsMeasurement ? (anchor ?? collapseToggle)?.getBoundingClientRect() : void 0;
    for (const element of units) {
      if (!collapsed && progress === 1) continue;
      if (!collapseUnits.has(element)) collapseUnits.set(element, { inert: element.inert });
      if ((remeasure || !element.style.getPropertyValue("--_lg-collapse-height")) && progress > 0) {
        element.classList.remove("lg-navbar__collapse-unit", "lg-navbar__collapse-hidden");
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        element.style.setProperty("--_lg-collapse-height", `${box.height}px`);
        element.style.removeProperty("--_lg-collapse-x");
        element.style.removeProperty("--_lg-collapse-y");
        if (anchorBox) {
          element.style.setProperty(
            "--_lg-collapse-x",
            `${anchorBox.left + (anchorBox.width - box.width) / 2 - box.left}px`
          );
          const towardToggle = Math.sign(anchorBox.top - box.top) * Math.min(20, Math.abs(anchorBox.top - box.top));
          element.style.setProperty("--_lg-collapse-y", `${towardToggle}px`);
        }
        element.style.setProperty("--_lg-collapse-padding", style.paddingTop);
      }
      element.inert = true;
      element.classList.toggle("lg-navbar__collapse-hidden", progress === 0);
      element.classList.toggle("lg-navbar__collapse-unit", animating);
    }
    breaks.forEach((line, index) => {
      const adjacent = [collapseLines[index], collapseLines[index + 1]];
      const shrinks = adjacent.some((group) => group?.every(({ element, row }) => isCollapsedUnit(element, row, last)));
      if (animating) line.style.height = `${collapseGap * (shrinks ? progress : 1)}px`;
      else line.style.removeProperty("height");
    });
  }
  function collapsibleItem(item) {
    const home = homes.get(item) ?? item.closest("[data-navbar-section]");
    return isCollapsedUnit(home && home !== nav ? home : item);
  }
  function setCollapsed(value) {
    if (!collapseOptions || signal.aborted) return;
    if (gesture) delete gesture.collapseBeforePreview;
    const changed = committedCollapsed !== value;
    if (changed) collapseEndPending = true;
    committedCollapsed = value;
    applyCollapse(value);
    if (changed) options.onCollapse?.(value);
    if (!collapseSpring.moving) finishCollapse();
  }
  function commitCollapse(value) {
    if (committedCollapsed !== value) {
      collapseEndPending = true;
      committedCollapsed = value;
      options.onCollapse?.(value);
    }
    if (!collapseSpring.moving) finishCollapse();
  }
  function activateCollapse() {
    if (!reducedMotion32.matches && enabled()) {
      collapsePress = true;
      collapsePressSpring.set(0);
      collapsePressSpring.to(1);
    }
    setCollapsed(!collapsed);
    sync();
  }
  function applyCollapse(value) {
    if (!collapseOptions || value === collapsed || signal.aborted) return;
    if (value && document.activeElement instanceof HTMLElement) {
      const focused = document.activeElement;
      const home = items().find((item) => item === focused || item.contains(focused));
      const unit = home && (homes.get(home) ?? home.closest("[data-navbar-section]") ?? home);
      if (unit && isCollapsedUnit(unit))
        (collapseToggle ?? tabs().find((tab) => !isCollapsedUnit(tab.closest("[data-navbar-section]") ?? tab)))?.focus({ preventScroll: true });
    }
    collapsed = value;
    hideMore();
    labelCollapseToggle();
    if (reducedMotion32.matches || !enabled() || layout !== "rows" || vertical()) {
      collapseSpring.set(value ? 0 : 1);
      syncNow(true);
    } else {
      crossReference ??= navTop();
      if (!value && collapseSpring.value === 0) {
        for (const element of collapseUnits.keys()) releaseCollapseUnit(element);
        restoringCollapseRows = true;
        collapseSpring.set(1e-4);
        restoringCollapseRows = false;
        syncNow(false);
        paintCollapse(true);
      } else if (!collapseSpring.moving) paintCollapse(true);
      collapseSpring.to(value ? 0 : 1);
    }
  }
  function labelCollapseToggle() {
    if (!collapseToggle || !collapseOptions) return;
    collapseToggle.setAttribute("aria-expanded", String(!collapsed));
    if (!collapseToggle.classList.contains("lg-navbar__collapse-toggle")) return;
    const label = collapsed ? collapseOptions.showLabel ?? "Show" : collapseOptions.hideLabel ?? "Hide";
    collapseToggle.setAttribute("aria-label", label);
    const visible = collapseToggle.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");
    if (visible) visible.textContent = label;
    const sizing = collapseToggle.querySelector(".lg-navbar__collapse-sizing");
    if (sizing)
      sizing.dataset.label = collapsed ? collapseOptions.hideLabel ?? "Hide" : collapseOptions.showLabel ?? "Show";
  }
  function mountCollapse() {
    if (!collapseOptions || collapseOptions.toggle === false) return;
    if (collapseOptions.toggle instanceof HTMLElement) {
      collapseToggle = collapseOptions.toggle;
      const toggle = collapseToggle;
      const toggleListeners = new AbortController();
      const attrs = ["data-navbar-action", "data-navbar-overflow", "aria-expanded"];
      const previous = attrs.map((name) => toggle.getAttribute(name));
      restoreCollapseToggle = () => {
        toggleListeners.abort();
        attrs.forEach((name, index) => {
          const value = previous[index];
          if (value === null) toggle.removeAttribute(name);
          else toggle.setAttribute(name, value);
        });
      };
      toggle.addEventListener(
        "click",
        (event) => {
          event.preventDefault();
          event.stopPropagation();
          activateCollapse();
        },
        { signal: toggleListeners.signal }
      );
    } else {
      const button = document.createElement("button");
      collapseToggle = button;
      button.type = "button";
      button.className = "lg-navbar__collapse-toggle";
      button.setAttribute("data-navbar-generated", "");
      button.setAttribute("data-navbar-no-swipe", "");
      const icon = svgIcon("M6 9l6 6 6-6");
      icon.setAttribute("data-navbar-icon", "");
      icon.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.setAttribute("data-navbar-label", "");
      const sizing = label.cloneNode();
      sizing.className = "lg-navbar__collapse-sizing";
      sizing.setAttribute("aria-hidden", "true");
      button.append(icon, label, sizing);
    }
    collapseToggle.setAttribute("data-navbar-action", "");
    collapseToggle.setAttribute("data-navbar-overflow", "never");
    labelCollapseToggle();
  }
  function unmountCollapseToggle() {
    if (collapseToggle?.hasAttribute("data-navbar-generated")) collapseToggle.remove();
    restoreCollapseToggle?.();
    restoreCollapseToggle = void 0;
    collapseToggle = void 0;
  }
  function configureCollapse(next) {
    const previous = collapseOptions;
    collapseOptions = next === true ? {} : next || void 0;
    if (!previous || !collapseOptions || (previous.toggle ?? "auto") !== (collapseOptions.toggle ?? "auto")) {
      unmountCollapseToggle();
      mountCollapse();
    }
    const state = collapseOptions ? previous ? committedCollapsed : collapseOptions.initial === "collapsed" : false;
    if (!collapseOptions || !previous) {
      collapsed = committedCollapsed = state;
      collapseEndPending = false;
      collapseSpring.set(state ? 0 : 1);
    }
    labelCollapseToggle();
    paintCollapse(true);
  }
  function replaceOverflow(next) {
    const nextOptions = overflowSettings(next);
    if (nextOptions?.style !== overflow?.style || nextOptions?.surface !== overflow?.surface || nextOptions?.trigger !== overflow?.trigger || nextOptions?.label !== overflow?.label || nextOptions?.icon !== overflow?.icon || nextOptions?.moreLabel !== overflow?.moreLabel || nextOptions?.boundary !== overflow?.boundary)
      removeMore();
    overflow = nextOptions;
    sync(false);
  }
  let stopScroll;
  const compactLabels = /* @__PURE__ */ new Set();
  const compactSpring = createSpring(
    0,
    (value) => {
      nav.style.setProperty("--_lg-compact", value.toFixed(4));
      followActive();
    },
    { response: 0.34, dampingRatio: 1, precision: 2e-3, onRest: (value) => finishCompact(value > 0.5) }
  );
  function followActive(collapseFrame = false) {
    const target = lensTarget();
    if (gesture?.dragging) return;
    if (!target?.getClientRects().length) {
      lens.hidden = true;
      return;
    }
    placeLens(target, void 0, collapseFrame && !reducedMotion32.matches);
    const start = measure(target).start;
    if (collapseFrame && !reducedMotion32.matches) {
      if (Math.abs(start - spring.target) > 0.05) {
        startInk();
        spring.to(start);
      }
    } else {
      spring.set(start);
      clearInk();
    }
  }
  function finishCompact(value) {
    nav.classList.toggle("lg-navbar--compact", value);
    nav.classList.remove("lg-navbar--compacting");
    nav.style.removeProperty("--_lg-compact");
    for (const label of compactLabels) {
      label.style.removeProperty("--_lg-label-w");
      label.style.removeProperty("--_lg-label-h");
    }
    compactLabels.clear();
    sync(true);
    if (collapseSpring.moving) paintCollapse(true);
  }
  function setCompact(value) {
    if (gesture?.dragging) {
      heldCompact = value;
      return;
    }
    heldCompact = void 0;
    if (value === compact) return;
    compact = value;
    options.onCompactChange?.(value);
    if (reducedMotion32.matches || !enabled()) {
      compactSpring.set(value ? 1 : 0);
      finishCompact(value);
      return;
    }
    if (!nav.classList.contains("lg-navbar--compacting")) {
      compactSpring.set(value ? 0 : 1);
      nav.style.setProperty("--_lg-compact", value ? "0" : "1");
    }
    nav.classList.add("lg-navbar--compacting");
    nav.classList.remove("lg-navbar--compact");
    for (const label of nav.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)")) {
      compactLabels.add(label);
      label.style.setProperty("--_lg-label-w", `${label.scrollWidth + 1}px`);
      label.style.setProperty("--_lg-label-h", `${label.scrollHeight}px`);
    }
    compactSpring.to(value ? 1 : 0);
    if (!value) sync(true);
  }
  function setScrollCompact(value) {
    stopScroll?.();
    stopScroll = void 0;
    nav.classList.toggle("lg-navbar--compactable", Boolean(value));
    if (!value) return;
    stopScroll = watchScrollDirection(value === true ? {} : value, setCompact);
  }
  let magnify;
  const magnifySprings = /* @__PURE__ */ new Map();
  let magnifyPoint;
  let magnifyFrame = 0;
  function magnifySpring(item) {
    let spring2 = magnifySprings.get(item);
    if (!spring2) {
      spring2 = createSpring(
        0,
        (value) => {
          if (value < 1e-3) item.style.removeProperty("--_lg-magnify");
          else item.style.setProperty("--_lg-magnify", value.toFixed(4));
        },
        { response: 0.28, dampingRatio: 1, precision: 1e-3 }
      );
      magnifySprings.set(item, spring2);
    }
    return spring2;
  }
  function applyMagnify() {
    magnifyFrame = 0;
    if (!magnify) return;
    const point = magnifyPoint;
    const range = magnify.range;
    for (const item of items()) {
      let amount = 0;
      const inMenu = inMoreMenu(item);
      if (point && isAvailable(item) && !inMenu) {
        const box = boxOf(item);
        const dx = point.x - (box.left + box.width / 2);
        const dy = point.y - (box.top + box.height / 2);
        const along = vertical() ? Math.abs(dy) : Math.abs(dx);
        const across = Math.max(0, vertical() ? Math.abs(dx) - box.width / 2 : Math.abs(dy) - box.height / 2);
        const distance = Math.hypot(along, across * 1.5);
        const otherRow = Boolean(gesture?.dragging) && across > 0;
        amount = distance < range && !otherRow ? (1 + Math.cos(Math.PI * distance / range)) / 2 : 0;
      }
      const spring2 = magnifySprings.get(item);
      if (amount > 0 || spring2 && spring2.target !== 0) magnifySpring(item).to(amount);
    }
  }
  function magnifyAt(point) {
    if (!magnify || reducedMotion32.matches) return;
    magnifyPoint = point;
    if (!point) {
      applyMagnify();
      return;
    }
    if (!magnifyFrame) magnifyFrame = disposer.frame(applyMagnify);
  }
  function clearMagnify() {
    cancelAnimationFrame(magnifyFrame);
    magnifyFrame = 0;
    for (const [item, spring2] of magnifySprings) {
      spring2.stop();
      item.style.removeProperty("--_lg-magnify");
    }
    magnifySprings.clear();
  }
  function setMagnify(value) {
    const settings = value === true ? {} : value || void 0;
    magnify = settings ? { scale: settings.scale ?? 1.4, lift: settings.lift ?? 10, range: settings.range ?? 110 } : void 0;
    nav.classList.toggle("lg-navbar--magnify", Boolean(magnify));
    if (magnify) {
      nav.style.setProperty("--_lg-magnify-scale", String(magnify.scale));
      nav.style.setProperty("--_lg-magnify-lift", `${magnify.lift}px`);
    } else {
      nav.style.removeProperty("--_lg-magnify-scale");
      nav.style.removeProperty("--_lg-magnify-lift");
      clearMagnify();
    }
  }
  nav.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "mouse" && !gesture) magnifyAt(pointOf(event));
    },
    { signal, passive: true }
  );
  nav.addEventListener(
    "pointerleave",
    (event) => {
      if (event.pointerType === "mouse" && !gesture) magnifyAt(void 0);
    },
    { signal }
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (!gesture || gesture.id !== event.pointerId) return;
      const point = pointOf(event);
      if (gesture.dragging && !lens.hidden && !nav.classList.contains("lg-navbar--lens-away")) {
        const box = boxOf(lens);
        if (vertical()) point.x = box.left + box.width / 2;
        else point.y = box.top + box.height / 2;
      }
      magnifyAt(point);
    },
    { signal, passive: true }
  );
  window.addEventListener(
    "pointerup",
    (event) => {
      if (event.pointerType !== "mouse") magnifyAt(void 0);
    },
    { signal }
  );
  window.addEventListener("pointercancel", () => magnifyAt(void 0), { signal });
  reducedMotion32.addEventListener(
    "change",
    () => {
      if (!reducedMotion32.matches) return;
      clearMagnify();
      if (collapseSpring.moving) {
        collapseSpring.set(collapsed ? 0 : 1);
        finishCollapse();
      }
      if (compactSpring.moving) {
        compactSpring.stop();
        finishCompact(compact);
      }
      if (spring.moving || crossSpring.moving) syncNow(true);
      for (const item of glides.keys()) stopGlide(item);
      for (const item of exits.keys()) clearExit(item);
    },
    { signal }
  );
  let observed = false;
  let resizeFrame = 0;
  let reportedSize;
  const observer = disposer.observe(
    new ResizeObserver(() => {
      if (signal.aborted) return;
      if (resizeFrame) return;
      resizeFrame = disposer.frame(() => {
        resizeFrame = 0;
        if (!gesture?.dragging && !collapseSpring.moving && !nav.classList.contains("lg-navbar--compacting")) {
          if (!observed) syncNow(true);
          else sync(true);
        }
        observed = true;
        const { width, height } = nav.getBoundingClientRect();
        if (!reportedSize || reportedSize.width !== width || reportedSize.height !== height) {
          reportedSize = { width, height };
          options.onResize?.({ width, height });
        }
      });
    })
  );
  observer.observe(nav);
  if (nav.parentElement) observer.observe(nav.parentElement);
  let windowFrame = 0;
  addEventListener(
    "resize",
    () => {
      if (windowFrame) return;
      windowFrame = disposer.frame(() => {
        windowFrame = 0;
        if ((equalWidth || overflow || layout !== "row") && !gesture?.dragging) sync(true);
      });
    },
    { signal, passive: true }
  );
  document.fonts?.addEventListener?.("loadingdone", () => sync(true), { signal });
  equalWidth = options.equalWidth ?? false;
  equalOverflow = options.equalWidthOverflow ?? "natural";
  compact = options.compact ?? false;
  nav.classList.toggle("lg-navbar--compact", compact);
  nav.classList.toggle("lg-navbar--no-labels", !(options.labels ?? true));
  setBackground(options.background);
  tint.setTransparency(options.transparency);
  setColors(options.colors);
  let handedOff = false;
  let remote;
  function showHandoff(item) {
    if (item === remote) return;
    remote?.classList.remove("lg-navbar__preview");
    remote = item;
    if (item) {
      nav.classList.add("lg-navbar--dragging");
      startInk();
      placeLens(item);
      spring.to(measure(item).start);
      item.classList.add("lg-navbar__preview");
    } else {
      nav.classList.remove("lg-navbar--dragging");
      clearInk();
      sync();
    }
  }
  function stepAway(away) {
    handedOff = away;
    nav.classList.toggle("lg-navbar--lens-away", away);
    if (away) {
      for (const item of items()) item.classList.remove("lg-navbar__preview");
      clearInk();
    } else if (gesture?.dragging) startInk();
  }
  const stopHoverNavigation = options.hoverNavigation && bindHoverNavigation(
    nav,
    options.hoverNavigation === true ? {} : options.hoverNavigation,
    (element) => {
      const item = element?.closest("button, a[href]");
      return item && items().includes(item) && isAvailable(item) && !isAction(item) && allowsSwipe(item) && !item.closest("[data-navbar-no-hover]") ? item : void 0;
    },
    () => enabled() && !reorderMode,
    signal,
    { handoff: showHandoff, away: stepAway }
  );
  setLens(options.lens);
  tint.setContrast(options.contrast);
  setScrollCompact(options.scrollCompact);
  setMagnify(options.magnify);
  setAnimations(options.animations);
  const initiallyCollapsed = collapsed;
  if (initiallyCollapsed) {
    collapsed = false;
    collapseSpring.set(1);
  }
  mountCollapse();
  setPosition(placement);
  if (initiallyCollapsed) {
    collapsed = true;
    labelCollapseToggle();
    collapseSpring.set(0);
    syncNow(true);
  }
  mounted = true;
  return {
    sync: () => sync(),
    setPosition,
    setLabels,
    setEqualWidth,
    setBackground,
    setTransparency: tint.setTransparency,
    refreshRefraction: () => refraction?.refreshSources(),
    setColors,
    refreshColors,
    setLens,
    setCollapsed,
    get collapsed() {
      return gesture?.collapseBeforePreview ?? collapsed;
    },
    setItemHidden,
    update,
    setItemVisibility(button, { icon, label }) {
      if (!items().includes(button)) throw new Error("The button does not belong to this navbar.");
      if (icon !== void 0) button.toggleAttribute("data-navbar-hide-icon", !icon);
      if (label !== void 0) button.toggleAttribute("data-navbar-hide-label", !label);
      sync(true);
    },
    setReorderMode(active) {
      reorderMode = Boolean(options.reorderable && active);
      nav.classList.toggle("lg-navbar--reordering", reorderMode);
      sync(true);
    },
    reorder,
    select(item) {
      if (!items().includes(item)) throw new Error("The button does not belong to this navbar.");
      markCurrent(item);
      sync();
    },
    setLayout(next, rows) {
      layout = next;
      maxRows = rows;
      sync(true);
    },
    setOverflow(next) {
      if (collapseSpring.moving) pendingOverflow = { value: next };
      else replaceOverflow(next);
    },
    get overflowItems() {
      return [...lastOverflow];
    },
    openOverflow,
    closeOverflow() {
      hideMore();
    },
    setBadge(item, badge) {
      if (!items().includes(item) && !item.closest(".lg-navbar__overflow"))
        throw new Error("The button does not belong to this navbar.");
      badges.set(item, badge);
      sync(true);
    },
    setCompact,
    setScrollCompact,
    get compact() {
      return compact;
    },
    setContrast: tint.setContrast,
    setBackdrop: tint.setBackdrop,
    showContextActions: (nodes, settings) => contextActions.show(nodes, settings),
    hideContextActions: () => contextActions.hide(),
    get contextActive() {
      return contextActions.state !== void 0;
    },
    setMagnify,
    setAnimations,
    createPopover(trigger, content, popoverOptions = {}) {
      if (!items().includes(trigger)) throw new Error("The button does not belong to this navbar.");
      popovers.get(trigger)?.destroy();
      const popover = createAnchoredPopover(trigger, content, {
        container: nav,
        anchor: trigger.parentElement ?? nav,
        spring: () => motionOn("popovers"),
        ...popoverOptions,
        bindTrigger: false,
        className: `lg-navbar__popover${popoverOptions.className ? ` ${popoverOptions.className}` : ""}`
      });
      const destroy = popover.destroy;
      const registered = Object.assign(Object.create(popover), {
        destroy() {
          destroy();
          if (popovers.get(trigger) === registered) popovers.delete(trigger);
          sync(true);
        }
      });
      popovers.set(trigger, registered);
      sync(true);
      return registered;
    },
    destroy() {
      if (stopHoverNavigation) stopHoverNavigation();
      contextActions.hide(false);
      for (const popover of [...popovers.values()]) popover.destroy();
      badges.destroy();
      clearInk();
      for (const item of glides.keys()) stopGlide(item);
      for (const item of exits.keys()) clearExit(item);
      for (const [item, spring2] of presses) {
        spring2.stop();
        item.style.removeProperty("--_lg-press");
      }
      presses.clear();
      for (const [icon, spring2] of bounces) {
        spring2.stop();
        icon.style.removeProperty("--_lg-bounce");
      }
      bounces.clear();
      listeners.abort();
      collapseSpring.stop();
      crossSpring.stop();
      spring.stop();
      for (const element of collapseUnits.keys()) releaseCollapseUnit(element);
      nav.style.removeProperty("--_lg-collapse-progress");
      collapsePressSpring.stop();
      unmountCollapseToggle();
      tint.destroy();
      stopScroll?.();
      compactSpring.stop();
      for (const label of compactLabels) {
        label.style.removeProperty("--_lg-label-w");
        label.style.removeProperty("--_lg-label-h");
      }
      nav.style.removeProperty("--_lg-compact");
      clearMagnify();
      nav.style.removeProperty("--_lg-magnify-scale");
      nav.style.removeProperty("--_lg-magnify-lift");
      removeMore();
      clearRows();
      clearSectionWidths();
      refraction?.destroy();
      spring.stop();
      if (gesture && nav.hasPointerCapture(gesture.id)) nav.releasePointerCapture(gesture.id);
      items().forEach((button) => button.classList.remove("lg-navbar__preview"));
      generatedLabels.forEach((button) => button.removeAttribute("aria-label"));
      delete nav.dataset.lgNavbarPosition;
      nav.removeAttribute("data-lg-navbar-backdrop");
      nav.style.removeProperty("--lg-nav-background");
      nav.style.removeProperty("--lg-nav-tint");
      setColors();
      for (const name of [...nav.classList])
        if (name === "lg-navbar" || name.startsWith("lg-navbar--")) nav.classList.remove(name);
      lens.remove();
      swipeHint?.remove();
      for (const element of [nav, ...nav.querySelectorAll("*")]) {
        const authored = authoredAttributes.get(element);
        for (const name of ["class", "style"]) {
          if (!authored?.[name] && element.getAttribute(name)?.trim() === "") element.removeAttribute(name);
        }
      }
    }
  };
}

// node_modules/@soheab-com/liquid-glass-navbar/dist/navbar.css
var navbar_default = `.lg-navbar.lg-navbar--enabled:not(.lg-navbar--sectioned) {
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 4px;
  gap: 1px;
  background: none;
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
.lg-navbar--enabled:not(.lg-navbar--sectioned)::before,
.lg-navbar--enabled > [data-navbar-section]::before,
.lg-navbar--enabled .lg-navbar__surface::before,
.lg-navbar--enabled .lg-navbar__overflow--shared::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  border: 1px solid var(--lg-nav-rim, rgb(255 255 255 / .7));
  border-radius: 999px;
  box-shadow: inset 0 1px 0 var(--lg-nav-highlight, rgb(255 255 255 / .9)), 0 10px 28px var(--lg-nav-shadow, rgb(22 37 56 / .24));
  -webkit-backdrop-filter: blur(calc(16px * var(--lg-nav-tint, .4))) saturate(calc(1 + .55 * var(--lg-nav-tint, .4)));
  backdrop-filter: var(--lg-nav-refraction-filter, blur(0px)) blur(calc(var(--lg-nav-blur, 16px) * var(--lg-nav-tint, .4))) saturate(calc(1 + .55 * var(--lg-nav-tint, .4)));
  pointer-events: none;
}
.lg-navbar--enabled:not(.lg-navbar--sectioned)::after,
.lg-navbar--enabled > [data-navbar-section]::after,
.lg-navbar--enabled .lg-navbar__surface::after,
.lg-navbar--enabled .lg-navbar__overflow--shared::after {
  content: "";
  position: absolute;
  inset: 1px;
  z-index: 0;
  border-radius: 999px;
  background: var(--lg-nav-background, var(--lg-nav-tint-surface, var(--lg-nav-surface, rgb(245 249 255 / .78))));
  opacity: var(--lg-nav-tint, 1);
  pointer-events: none;
}
.lg-navbar--custom-tint { --lg-nav-tint-surface: var(--lg-nav-opaque, #f5f9ff); }
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 2px;
  border: 0;
  background: transparent;
  cursor: pointer;
  color: var(--lg-nav-muted, inherit);
  min-height: 49px;
  align-content: center;
  border-radius: 999px;
  padding: 5px 10px;
  flex-shrink: 0;
  white-space: nowrap;
  line-height: 1.15;
  font-family: inherit;
  font-size: .67rem;
  font-weight: 600;
  text-decoration: none;
}
.lg-navbar--enabled svg { width: 22px; height: 22px; }
.lg-navbar__lens { display: none; }
.lg-navbar--enabled { touch-action: pan-y; user-select: none; }
.lg-navbar.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *)[aria-current="page"]::before { opacity: 0; }
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { z-index: 2; }
.lg-navbar--enabled .lg-navbar__lens:not([hidden]) {
  display: block;
  position: absolute;
  left: 0;
  z-index: 1;
  pointer-events: none;
  --_lg-lens-icon-color: var(--lg-nav-icon-accent, var(--lg-nav-accent, #2152a5));
  --_lg-lens-accent: var(--lg-nav-lens-accent, color-mix(in oklab, var(--_lg-lens-icon-color) 85%, white));
  --_lg-lens-rim: var(--lg-nav-lens-accent, color-mix(in oklab, var(--_lg-lens-icon-color) 75%, var(--lg-nav-highlight, white)));
  --_lg-lens-drag-rim: var(--lg-nav-lens-accent, color-mix(in oklab, var(--_lg-lens-icon-color) 70%, white));
  border-radius: var(--lg-nav-lens-radius, 999px);
  background: var(--lg-nav-lens-background, var(--_lg-lens-fill,
    color-mix(in srgb, var(--_lg-lens-accent) calc(45% * var(--lg-nav-tint, .4)), transparent)));
  box-shadow: inset 0 1px 0 var(--lg-nav-highlight, rgb(255 255 255 / .9)), inset 0 0 0 var(--_lg-lens-rim-width, 1px) var(--_lg-lens-rim), 0 2px 6px var(--lg-nav-shadow, rgb(22 37 56 / .24));
  transition: scale .32s var(--lg-nav-spring, cubic-bezier(.2, 1.4, .4, 1)), box-shadow .2s var(--lg-nav-ease, ease);
}
.lg-navbar--enabled.lg-navbar--pressed .lg-navbar__lens {
  scale: var(--lg-nav-lens-press-scale, 1.08 1.05);
  box-shadow: inset 0 1px 0 var(--lg-nav-highlight, rgb(255 255 255 / .9)), inset 0 0 0 var(--_lg-lens-rim-width, 1px) var(--_lg-lens-rim), 0 6px 16px var(--lg-nav-shadow, rgb(22 37 56 / .24));
}
.lg-navbar--enabled.lg-navbar--dragging .lg-navbar__lens {
  /* iOS: while dragged, the lens swells past the bar into a clear bubble with a faint rainbow rim. */
  scale: var(--lg-nav-lens-drag-scale, 1.22 1.38);
  background: var(--lg-nav-lens-background, var(--_lg-lens-fill,
    radial-gradient(120% 90% at 50% 0%, rgb(255 255 255 / .22), transparent 60%),
    color-mix(in srgb, var(--_lg-lens-accent) 18%, transparent)));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / .85),
    inset 0 0 0 var(--_lg-lens-rim-width, 1px) var(--_lg-lens-drag-rim),
    inset 2px 0 3px -1px rgb(255 60 170 / .45),
    inset -2px 0 3px -1px rgb(40 200 255 / .5),
    inset 0 -2px 3px -1px rgb(120 255 190 / .35),
    0 8px 22px var(--lg-nav-shadow, rgb(22 37 56 / .24));
  -webkit-backdrop-filter: blur(var(--lg-nav-lens-blur, 1.5px)) saturate(1.6) brightness(1.08);
  backdrop-filter: blur(var(--lg-nav-lens-blur, 1.5px)) saturate(1.6) brightness(1.08);
}
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"] .lg-navbar__lens:not([hidden]) {
  --_lg-lens-icon-color: var(--lg-nav-icon-accent, var(--lg-nav-on-dark-accent, var(--lg-nav-accent, #a9d1ff)));
}
.lg-navbar__lens[data-navbar-lens="tinted"] {
  --_lg-lens-fill: color-mix(in srgb, var(--_lg-lens-accent) 27%, transparent);
}
.lg-navbar__lens[data-navbar-lens="outline"] {
  --_lg-lens-fill: transparent;
  --_lg-lens-rim-width: 2px;
}
@media (prefers-reduced-transparency: reduce) {
  .lg-navbar--enabled.lg-navbar--dragging .lg-navbar__lens {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .lg-navbar__lens[data-navbar-lens="tinted"] {
    --_lg-lens-fill: color-mix(in srgb, var(--_lg-lens-accent) 24%, var(--lg-nav-tint-surface, var(--lg-nav-opaque, #f5f9ff)));
  }
}
@media (prefers-reduced-motion: reduce) {
  .lg-navbar--enabled .lg-navbar__lens:not([hidden]) { scale: 1; transition: none; }
}

:where(.lg-navbar) {
  position: relative;
  font-family: var(--lg-nav-font, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif);
}
.lg-navbar--sectioned {
  display: flex;
  gap: 8px;
  align-items: stretch;
}
.lg-navbar > [data-navbar-section] {
  position: relative;
  border-radius: 999px;
  display: flex;
  align-items: stretch;
  gap: 1px;
  padding: 4px;
}
.lg-navbar > [data-navbar-section] > :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { min-width: 49px; }
.lg-navbar--vertical, .lg-navbar--vertical > [data-navbar-section] { flex-direction: column; }
.lg-navbar--enabled.lg-navbar--vertical { touch-action: pan-x; }
.lg-navbar[data-lg-navbar-position] {
  position: fixed;
  z-index: var(--lg-nav-z, 900);
  display: flex;
}
.lg-navbar[data-lg-navbar-position="top"], .lg-navbar[data-lg-navbar-position="bottom"] {
  left: 50%;
  translate: -50% 0;
  width: max-content;
  justify-content: center;
  max-width: calc(100% - 2 * var(--lg-nav-offset, 12px));
}
.lg-navbar[data-lg-navbar-position="top"] { top: max(var(--lg-nav-offset, 12px), env(safe-area-inset-top)); }
.lg-navbar[data-lg-navbar-position="bottom"] { bottom: max(var(--lg-nav-offset, 12px), env(safe-area-inset-bottom)); }
.lg-navbar[data-lg-navbar-position="left"], .lg-navbar[data-lg-navbar-position="right"] { top: 50%; translate: 0 -50%; }
.lg-navbar[data-lg-navbar-position="left"] { left: max(var(--lg-nav-offset, 12px), env(safe-area-inset-left)); }
.lg-navbar[data-lg-navbar-position="right"] { right: max(var(--lg-nav-offset, 12px), env(safe-area-inset-right)); }
.lg-navbar--no-labels [data-navbar-label],
.lg-navbar [data-navbar-hide-label] [data-navbar-label],
.lg-navbar [data-navbar-hide-icon] [data-navbar-icon] { display: none; }
.lg-navbar :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *)[hidden],
.lg-navbar :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *)[data-navbar-hide-icon][data-navbar-hide-label] { display: none !important; }
.lg-navbar--reordering :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { cursor: grab; }
.lg-navbar--reordering.lg-navbar--dragging :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { cursor: grabbing; }
@media (prefers-reduced-transparency: reduce) {
  .lg-navbar--enabled:not(.lg-navbar--custom-tint, .lg-navbar--sectioned)::before,
  .lg-navbar--enabled:not(.lg-navbar--custom-tint) > [data-navbar-section]::before,
  .lg-navbar--enabled:not(.lg-navbar--custom-tint) :is(.lg-navbar__surface, .lg-navbar__overflow--shared)::before {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .lg-navbar--enabled:not(.lg-navbar--custom-tint, .lg-navbar--sectioned)::after,
  .lg-navbar--enabled:not(.lg-navbar--custom-tint) > [data-navbar-section]::after,
  .lg-navbar--enabled:not(.lg-navbar--custom-tint) :is(.lg-navbar__surface, .lg-navbar__overflow--shared)::after {
    background: var(--lg-nav-opaque, #f5f9ff);
    opacity: 1;
  }
}

.lg-navbar--clear.lg-navbar--enabled:not(.lg-navbar--sectioned)::before,
.lg-navbar--clear.lg-navbar--enabled > [data-navbar-section]::before,
.lg-navbar--clear.lg-navbar--enabled .lg-navbar__surface::before,
.lg-navbar--clear.lg-navbar--enabled .lg-navbar__overflow--shared::before {
  -webkit-backdrop-filter: none;
  backdrop-filter: var(--lg-nav-refraction-filter, none);
}
.lg-navbar--clear.lg-navbar--enabled .lg-navbar__lens:not([hidden]) {
  background: var(--lg-nav-lens-background, var(--_lg-lens-fill, none));
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}

/* Equal width: every item takes the widest item's size, so the lens is the same everywhere. The script drops the
   class when a label would no longer fit (setEqualWidth). */
.lg-navbar--equal:not(.lg-navbar--sectioned),
.lg-navbar--equal > [data-navbar-section],
.lg-navbar > [data-navbar-section][data-navbar-equal] {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
}
.lg-navbar--equal.lg-navbar--vertical:not(.lg-navbar--sectioned),
.lg-navbar--equal.lg-navbar--vertical > [data-navbar-section] {
  grid-auto-flow: row;
  grid-auto-rows: minmax(0, 1fr);
  grid-auto-columns: auto;
}
/* Too long to fit: cut labels off with an ellipsis, or let the bar grow to the widest item times the count. */
.lg-navbar--equal-truncate :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { min-width: 0; max-width: 100%; grid-template-columns: minmax(0, 1fr); }
.lg-navbar--equal-truncate > [data-navbar-section] { min-width: 0; }
/* Size an unpinned truncate bar to its content as well. */
.lg-navbar.lg-navbar--equal-truncate { width: max-content; }
.lg-navbar--equal-truncate [data-navbar-label] { display: block; min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.lg-navbar.lg-navbar--equal-grow, .lg-navbar.lg-navbar--equal-grow[data-lg-navbar-position], .lg-navbar--equal-grow > [data-navbar-section] { max-width: none; }
.lg-navbar--equal-grow > [data-navbar-section] { flex-shrink: 0; }
.lg-navbar--equal-grow:not(.lg-navbar--sectioned), .lg-navbar--equal-grow > [data-navbar-section] { grid-auto-columns: minmax(max-content, 1fr); }
.lg-navbar--equal-grow.lg-navbar--vertical:not(.lg-navbar--sectioned), .lg-navbar--equal-grow.lg-navbar--vertical > [data-navbar-section] { grid-auto-rows: minmax(max-content, 1fr); }

/* Recolor the actual glyphs so the lens never paints a second icon or label. */
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) {
  --_lg-item-icon: var(--lg-nav-icon-color, inherit);
  --_lg-item-label: var(--lg-nav-label-color, inherit);
}
.lg-navbar--enabled:not(.lg-navbar--dragging) :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *)[aria-current="page"],
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *).lg-navbar__preview {
  color: var(--lg-nav-accent, #2152a5);
  --_lg-item-icon: var(--lg-nav-icon-accent, inherit);
  --_lg-item-label: var(--lg-nav-label-accent, inherit);
}
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) [data-navbar-icon] { color: var(--_lg-item-icon); }
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) [data-navbar-label] { color: var(--_lg-item-label); }

/* Keep glyphs legible over a changing backdrop without recoloring them. */
.lg-navbar--enabled :is([data-navbar-label], [data-navbar-icon]) {
  --_lg-contrast-edge: white;
  --_lg-contrast-soft: rgb(0 0 0 / .55);
}
@supports (color: oklch(from red clamp(0, calc((.58 - l) * 100), 1) 0 0)) {
  .lg-navbar--enabled :is([data-navbar-label], [data-navbar-icon]) {
    --_lg-contrast-edge: oklch(from currentColor clamp(0, calc((.58 - l) * 100), 1) 0 0);
    --_lg-contrast-soft: color-mix(in srgb, var(--_lg-contrast-edge) 55%, transparent);
  }
}
@supports (color: contrast-color(red)) {
  .lg-navbar--enabled :is([data-navbar-label], [data-navbar-icon]) {
    --_lg-contrast-edge: contrast-color(currentColor);
  }
}
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) [data-navbar-label] {
  text-shadow:
    -.55px 0 var(--_lg-contrast-edge), .55px 0 var(--_lg-contrast-edge),
    0 -.55px var(--_lg-contrast-edge), 0 .55px var(--_lg-contrast-edge),
    0 0 2px var(--_lg-contrast-soft);
}
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) [data-navbar-icon] {
  filter: drop-shadow(0 0 .6px var(--_lg-contrast-edge))
    drop-shadow(0 0 .85px var(--_lg-contrast-soft));
}

/* Link tabs: no native drag ghost while swiping (the script also cancels dragstart). */
.lg-navbar--enabled a:where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { -webkit-user-drag: none; }

.lg-navbar__refraction-assets { position: absolute; width: 0; height: 0; pointer-events: none; }

/* ---- 0.6: rows, overflow, popovers, badges, compact, context actions and adaptive contrast ---- */

/* Multi-row layouts. The script sets the width to the widest row and places explicit row breaks. */
.lg-navbar.lg-navbar--multirow,
.lg-navbar.lg-navbar--multirow[data-lg-navbar-position] {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-content: center;
  box-sizing: border-box;
  width: var(--_lg-rows-width, max-content);
  max-width: none;
}
/* The widest row sets the navbar box. Let gestures beside shorter rows reach the page. */
.lg-navbar.lg-navbar--enabled.lg-navbar--multirow { pointer-events: none; }
.lg-navbar--enabled.lg-navbar--multirow > :is(button, a, .lg-popover),
.lg-navbar--enabled.lg-navbar--multirow > [data-navbar-section] > :is(button, a) {
  pointer-events: auto;
}
.lg-navbar--multirow > .lg-navbar__break { flex-basis: 100%; height: 0; }
.lg-navbar.lg-navbar--enabled.lg-navbar--wrap:not(.lg-navbar--sectioned) {
  padding: 6px;
  row-gap: 2px;
  border-radius: var(--lg-nav-wrap-radius, 30px);
}
.lg-navbar--wrap:not(.lg-navbar--sectioned)::before,
.lg-navbar--wrap:not(.lg-navbar--sectioned)::after { border-radius: inherit !important; }
.lg-navbar.lg-navbar--enabled.lg-navbar--split { row-gap: calc(8px + 2 * 4px); }
.lg-navbar.lg-navbar--split::before, .lg-navbar.lg-navbar--split::after { display: none; }
.lg-navbar--sectioned.lg-navbar--multirow { row-gap: 8px; }
.lg-navbar__surface {
  position: absolute;
  z-index: 0;
  border-radius: 999px;
  pointer-events: none;
}
.lg-navbar__surface::before, .lg-navbar__surface::after { border-radius: inherit !important; }
.lg-navbar--multirow.lg-navbar--equal :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *) {
  box-sizing: border-box;
  width: var(--_lg-equal-width, auto);
}
.lg-navbar--equal.lg-navbar--multirow > [data-navbar-section] { display: flex; }
/* Gestures that move between rows need vertical movement too. */
.lg-navbar--enabled.lg-navbar--free { touch-action: none; }
/* A paired hover bar can also receive a swipe along the cross axis. */
.lg-navbar--enabled.lg-navbar--hover-group :is(button, a[href]) { touch-action: none; }
/* An item with its own swipe keeps the page from scrolling when the swipe starts on it. */
.lg-navbar--enabled [data-navbar-item-swipe] { touch-action: none; }
/* itemSwipe.indicator: a line with an arrowhead from the item toward the swipe, drawn pointing up and rotated. */
.lg-navbar__swipe-hint {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 3;
  width: 3px;
  height: var(--_lg-hint-length, 10px);
  margin-left: -1.5px;
  border-radius: 2px;
  color: var(--lg-nav-icon-accent, var(--lg-nav-accent, #2152a5));
  background: currentColor;
  pointer-events: none;
  opacity: 0;
  transform-origin: 50% 100%;
  transform: translate(var(--_lg-hint-x, 0), calc(var(--_lg-hint-y, 0) - 100%)) rotate(var(--_lg-hint-angle, 0deg));
  /* A thin light halo keeps it visible over dark or busy backdrops. */
  filter: drop-shadow(0 0 1.5px rgb(255 255 255 / .85));
  transition: opacity .2s;
}
.lg-navbar__swipe-hint::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 0;
  width: 9px;
  height: 9px;
  border: solid currentColor;
  border-width: 3px 0 0 3px;
  border-radius: 2px 0 0;
  transform: translate(-50%, 1px) rotate(45deg);
}
.lg-navbar__swipe-hint--on { opacity: .4; transition-duration: .08s; }
.lg-navbar__swipe-hint--ready { opacity: 1; }
@media (forced-colors: active) { .lg-navbar__swipe-hint { color: CanvasText; } }
.lg-navbar--lens-away .lg-navbar__lens { visibility: hidden; }

/* More */
.lg-navbar--enabled .lg-navbar__more[data-navbar-overflow-current] { color: var(--lg-nav-accent, #2152a5); }

/* Anchored popovers */
.lg-popover {
  position: absolute;
  z-index: var(--lg-popover-z, 20);
  box-sizing: border-box;
  min-width: 150px;
  width: max-content;
  max-width: min(280px, var(--_lg-popover-room, calc(100vw - 16px)));
  padding: 4px;
  border: 1px solid var(--lg-nav-rim, rgb(255 255 255 / .7));
  border-radius: var(--lg-popover-radius, 16px);
  background: var(--lg-popover-background, var(--lg-nav-opaque, #f5f9ff));
  color: var(--lg-popover-color, var(--lg-nav-muted, #1b2a40));
  box-shadow: 0 10px 28px var(--lg-nav-shadow, rgb(22 37 56 / .24));
  font-family: var(--lg-nav-font, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif);
  font-size: .9rem;
  user-select: none;
  transform-origin: var(--lg-popover-pointer-x, 50%) 100%;
}
.lg-popover[data-side="below"] { transform-origin: var(--lg-popover-pointer-x, 50%) 0; }
.lg-popover[hidden] { display: none; }
.lg-popover__pointer {
  position: absolute;
  left: var(--lg-popover-pointer-x, 50%);
  top: 100%;
  width: 11px;
  height: 11px;
  margin-top: -6px;
  translate: -50% 0;
  rotate: 45deg;
  background: inherit;
  border: inherit;
  border-top-color: transparent;
  border-left-color: transparent;
  border-radius: 0 0 3px 0;
  pointer-events: none;
}
.lg-popover[data-side="below"] .lg-popover__pointer { top: auto; bottom: 100%; margin: 0 0 -6px; rotate: 225deg; }
.lg-popover__body { position: relative; overflow-y: auto; overscroll-behavior: contain; border-radius: inherit; }
.lg-navbar__popover--expand .lg-popover__body { overflow: visible; }

/* The More menu: the real items, laid out as rows. */
.lg-navbar__overflow--menu { display: grid; gap: 1px; }
.lg-navbar__overflow--menu > :is(button, a) {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 44px;
  box-sizing: border-box;
  padding: 6px 10px;
  border: 0;
  border-radius: 11px;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: 560;
  text-align: start;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  -webkit-user-drag: none;
}
.lg-navbar__overflow--menu svg { width: 19px; height: 19px; flex-shrink: 0; }
.lg-navbar__overflow--menu [data-navbar-label] { display: inline !important; }
.lg-navbar__overflow--menu > :is(button, a):is(:hover, :focus-visible, .lg-navbar__preview),
.lg-navbar__overflow--menu > :is(button, a)[aria-current="page"] {
  background: color-mix(in srgb, var(--lg-nav-accent, #2152a5) 13%, transparent);
  color: var(--lg-nav-accent, #2152a5);
}
.lg-navbar__overflow--menu > :is(button, a)[hidden],
.lg-navbar__overflow > :is(button, a)[data-navbar-hide-icon][data-navbar-hide-label] { display: none; }
.lg-navbar__overflow--menu .lg-navbar__badge { position: static; margin-inline-start: auto; }

/* The expanding row: icons in a shared pill or each in its own glass circle. */
.lg-navbar__popover--expand {
  /* No stacking layer of its own: the lens has to travel over this row's glass, as it does over the bar's. */
  z-index: auto;
  min-width: 0;
  /* Size to the icons, not to the narrower bar it's positioned in; wrap only past the room available. */
  width: max-content;
  max-width: var(--_lg-popover-room, calc(100vw - 16px));
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: none;
  box-shadow: none;
  font-size: inherit;
}
.lg-navbar__popover--expand .lg-popover__pointer {
  background: var(--lg-nav-surface, rgb(245 249 255 / .78));
  border: 1px solid var(--lg-nav-rim, rgb(255 255 255 / .7));
  border-top-color: transparent;
  border-left-color: transparent;
  margin-top: -5px;
}
.lg-navbar__overflow--expand { position: static; display: flex; flex-wrap: wrap; justify-content: center; gap: 1px; }
/* One row reads as a pill; when the icons wrap, the corners stay round around every row. */
.lg-navbar__overflow--shared { position: relative; padding: 4px; border-radius: 30px; }
.lg-navbar__overflow--shared::before, .lg-navbar__overflow--shared::after { border-radius: inherit !important; }
.lg-navbar__overflow--individual { gap: 8px; }
.lg-navbar__overflow--expand > :is(button, a):has([data-navbar-icon]) [data-navbar-label] { display: none; }
.lg-navbar__overflow--expand > :is(button, a) { min-width: 49px; }

/* Badges */
.lg-navbar__badge {
  position: absolute;
  z-index: 3;
  top: 3px;
  inset-inline-end: 4px;
  box-sizing: border-box;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--lg-nav-badge, #d92d4c);
  color: var(--lg-nav-badge-color, #fff);
  font-size: 10.5px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
  text-shadow: none !important;
  pointer-events: none;
}
.lg-navbar__badge[hidden] { display: none; }
.lg-navbar__badge:is([data-kind="dot"], [data-kind="status"]) { min-width: 0; width: 9px; height: 9px; padding: 0; top: 7px; inset-inline-end: 9px; }
.lg-navbar__badge[data-tone="info"] { background: var(--lg-nav-badge-info, #2f7bf5); }
.lg-navbar__badge[data-tone="success"] { background: var(--lg-nav-badge-success, #1f9d55); }
.lg-navbar__badge[data-tone="warning"] { background: var(--lg-nav-badge-warning, #e8a317); }
.lg-navbar__sr {
  position: absolute !important;
  width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}

/* Skip icon filters while the tabs resize to avoid stale glyphs in Safari. */
.lg-navbar--compact :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *):has([data-navbar-icon]):not([data-navbar-hide-icon]) [data-navbar-label] { display: none; }
.lg-navbar--compacting.lg-navbar--enabled :is(button, a) [data-navbar-icon] { filter: none; }

/* Context actions replace the navigation until the app leaves context mode. */
.lg-navbar--context > :not([data-navbar-context], .lg-navbar__lens, .lg-navbar__refraction-assets) { display: none !important; }
.lg-navbar [data-navbar-context-hidden] { display: none !important; }
/* Items straight in a bar that also has sections get a glass pill of their own (painted by the script). */
.lg-navbar--mixed > :is(button, a) { margin-block: 4px; }
.lg-navbar--mixed > :is(button, a):not([data-lg-navbar-run="start"], [data-lg-navbar-run="only"]) { margin-inline-start: -7px; }
.lg-navbar--mixed > :is(button, a):is([data-lg-navbar-run="start"], [data-lg-navbar-run="only"]) { margin-inline-start: 4px; }
.lg-navbar--mixed > :is(button, a):is([data-lg-navbar-run="end"], [data-lg-navbar-run="only"]) { margin-inline-end: 4px; }

/* Adaptive contrast: a readable foreground over dark content, also with clear glass. */
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"] :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) {
  color: var(--lg-nav-on-dark-color, var(--lg-nav-muted, #f3f8ff));
  --_lg-item-icon: var(--lg-nav-icon-color, inherit);
  --_lg-item-label: var(--lg-nav-label-color, inherit);
}
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"]:not(.lg-navbar--dragging) :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *)[aria-current="page"],
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"] :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *).lg-navbar__preview,
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"] .lg-navbar__more[data-navbar-overflow-current] {
  color: var(--lg-nav-on-dark-accent, var(--lg-nav-accent, #a9d1ff));
  --_lg-item-icon: var(--lg-nav-icon-accent, inherit);
  --_lg-item-label: var(--lg-nav-label-accent, inherit);
}
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"] {
  --lg-nav-rim: var(--lg-nav-on-dark-rim, rgb(255 255 255 / .4));
  --lg-nav-highlight: var(--lg-nav-on-dark-highlight, rgb(255 255 255 / .45));
  --lg-nav-tint-surface: var(--lg-nav-on-dark-surface, #263a52);
}
.lg-navbar--enabled[data-lg-navbar-backdrop="light"] :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *):not([aria-current="page"], .lg-navbar__preview, [data-navbar-overflow-current]) {
  color: var(--lg-nav-on-light-color, var(--lg-nav-muted, inherit));
}
@media (prefers-reduced-motion: no-preference) {
  .lg-navbar--enabled:not(.lg-navbar--sectioned)::after,
  .lg-navbar--enabled > [data-navbar-section]::after,
  .lg-navbar--enabled .lg-navbar__surface::after { transition: opacity .15s ease, background-color .15s ease; }
}

/* Magnify: the icon grows and rises away from the bar's edge. The script springs --_lg-magnify per item, so
   nothing here is a timed transition; layout, the lens and the hit areas stay put. */
.lg-navbar--magnify { --_lg-magnify-x: 0; --_lg-magnify-y: -1; --_lg-magnify-origin: 50% 100%; }
.lg-navbar--magnify[data-lg-navbar-position="top"] { --_lg-magnify-y: 1; --_lg-magnify-origin: 50% 0; }
.lg-navbar--magnify[data-lg-navbar-position="left"] { --_lg-magnify-y: 0; --_lg-magnify-x: 1; --_lg-magnify-origin: 0 50%; }
.lg-navbar--magnify[data-lg-navbar-position="right"] { --_lg-magnify-y: 0; --_lg-magnify-x: -1; --_lg-magnify-origin: 100% 50%; }
.lg-navbar--magnify :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) [data-navbar-icon] {
  transform-origin: var(--_lg-magnify-origin);
  translate: calc(var(--_lg-magnify, 0) * var(--_lg-magnify-lift, 10px) * var(--_lg-magnify-x))
    calc(var(--_lg-magnify, 0) * var(--_lg-magnify-lift, 10px) * var(--_lg-magnify-y));
  scale: calc((1 + var(--_lg-magnify, 0) * (var(--_lg-magnify-scale, 1.4) - 1)) * (1 + var(--_lg-bounce, 0) * .22));
}

/* Compacting in motion: labels shrink to nothing (or grow back) by the script's spring value. */
.lg-navbar--compacting :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *):has([data-navbar-icon]):not([data-navbar-hide-icon]) {
  gap: calc(2px * (1 - var(--_lg-compact, 0)));
}
.lg-navbar--compacting :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *):has([data-navbar-icon]):not([data-navbar-hide-icon]) [data-navbar-label] {
  display: block;
  overflow: hidden;
  max-width: calc(var(--_lg-label-w, 6em) * (1 - var(--_lg-compact, 0)));
  max-height: calc(var(--_lg-label-h, 1.2em) * (1 - var(--_lg-compact, 0)));
  opacity: calc(1 - var(--_lg-compact, 0) * 1.5);
}

/* The gradual highlight's copies of a label or icon in the selected colour, clipped to the lens. */
.lg-navbar .lg-navbar__ink { position: absolute; margin: 0; max-width: none; pointer-events: none; white-space: nowrap; }

/* Tap feedback (animations: { tap }): the pressed tab squishes a little and a newly selected icon bounces.
   The script springs --_lg-press and --_lg-bounce. */
.lg-navbar--anim-tap :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { scale: calc(1 - var(--_lg-press, 0) * .08); }
.lg-navbar--anim-tap:not(.lg-navbar--magnify) [data-navbar-icon] { scale: calc(1 + var(--_lg-bounce, 0) * .22); }

/* Safari bends a copy of the marked backdrop (see refractionSources), clipped to the glass shape. It stacks above
   the glass's base layer (::before) and below its tint (::after) and the items, without isolating the glass: that
   would trap the glass's popovers under later page content. Inset by 1px so the rim stays visible. Neither box gets
   any other filter: Safari drops the bend's SVG filter when it's chained with CSS filters or sits inside another
   filtered element. */
.lg-navbar__refraction-copy {
  position: absolute;
  inset: 1px;
  z-index: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}
.lg-navbar__refraction-lens { position: absolute; inset: 0; }
/* WebKit sizes a bounding-box filter to everything inside the filtered element, so the copies are clipped one level
   below it. */
.lg-navbar__refraction-frame { position: absolute; inset: 0; overflow: hidden; contain: paint; }

/* Readable items on bent glass: the backdrop shows through at full strength, so while text, media or an image sits
   behind a piece of glass (the script marks it busy), its icons and labels get a soft halo in the glass's surface
   colour, like iOS does over busy content. Over dark content the halo turns dark. */
.lg-navbar__glass--busy {
  --_lg-halo: var(--lg-nav-halo, rgb(250 252 255 / .92));
}
[data-lg-navbar-backdrop="dark"] .lg-navbar__glass--busy,
[data-lg-navbar-backdrop="dark"].lg-navbar__glass--busy {
  --_lg-halo: var(--lg-nav-on-dark-halo, rgb(14 22 34 / .85));
}
.lg-navbar__glass--busy :is(button, a),
:is(button, a).lg-navbar__glass--busy {
  text-shadow: 0 0 1px var(--_lg-halo), 0 0 4px var(--_lg-halo), 0 0 10px var(--_lg-halo);
}
.lg-navbar__glass--busy :is(button, a) svg,
:is(button, a).lg-navbar__glass--busy svg {
  filter: drop-shadow(0 0 1px var(--_lg-halo)) drop-shadow(0 0 4px var(--_lg-halo));
}

/* The rim, highlight and shadow take the colour of images behind the glass (set by the script); ease between them. */
@media (prefers-reduced-motion: no-preference) {
  .lg-navbar--enabled:not(.lg-navbar--sectioned)::before,
  .lg-navbar--enabled > [data-navbar-section]::before,
  .lg-navbar--enabled .lg-navbar__surface::before,
  .lg-navbar--enabled .lg-navbar__overflow--shared::before { transition: border-color .35s ease, box-shadow .35s ease; }
}

/* Collapsible rows keep their inline size while the spring clips their block size. */
.lg-navbar.lg-navbar--multirow.lg-navbar--enabled.lg-navbar--collapsing { row-gap: 0; }
.lg-navbar .lg-navbar__collapse-unit {
  box-sizing: border-box;
  min-height: 0 !important;
  max-height: calc(var(--_lg-collapse-height, 0px) * var(--_lg-collapse-progress));
  padding-block: calc(var(--_lg-collapse-padding, 0px) * var(--_lg-collapse-progress));
  overflow: clip;
  opacity: var(--_lg-collapse-progress);
  transform: translate(
    calc(var(--_lg-collapse-x, 0px) * (1 - var(--_lg-collapse-progress))),
    calc(var(--_lg-collapse-y, 0px) * (1 - var(--_lg-collapse-progress)))
  ) scaleX(calc(.25 + .75 * var(--_lg-collapse-progress)));
}
.lg-navbar .lg-navbar__collapse-hidden,
.lg-navbar > [data-navbar-section][hidden] { display: none !important; }
/* Only the real glyphs occupy grid cells. The lens copies use button-relative coordinates. */
.lg-navbar__collapse-toggle [data-navbar-icon]:not(.lg-navbar__ink) { grid-area: 1 / 1; }
.lg-navbar__collapse-toggle [data-navbar-icon] > path {
  /* Rotate the glyph inside its icon box. Magnify anchors the outer SVG to the edge of the bar. */
  transform-origin: center;
  rotate: calc(180deg * (1 - var(--_lg-collapse-progress, 1)));
}

.lg-navbar.lg-navbar--no-glow :is(button, a),
.lg-navbar.lg-navbar--no-glow :is(button, a) [data-navbar-label] { text-shadow: none; }
.lg-navbar.lg-navbar--no-halo :is(button, a) :is([data-navbar-icon], svg) { filter: none; }

.lg-navbar__collapse-toggle [data-navbar-label] { text-align: center; }
.lg-navbar__collapse-toggle [data-navbar-label]:not(.lg-navbar__ink) {
  grid-area: 2 / 1;
  justify-self: stretch;
}
.lg-navbar__collapse-toggle .lg-navbar__collapse-sizing,
.lg-navbar__more--reserved { visibility: hidden; }
.lg-navbar--vertical > [data-navbar-section][data-navbar-equal] {
  grid-auto-flow: row;
  grid-auto-rows: minmax(0, 1fr);
  grid-auto-columns: auto;
}

.lg-navbar__collapse-sizing::before { content: attr(data-label); }

.lg-navbar:not(.lg-navbar--vertical) > [data-navbar-section][data-navbar-equal] {
  display: grid;
  grid-auto-columns: var(--_lg-section-equal-width, minmax(0, 1fr));
}
.lg-navbar:not(.lg-navbar--vertical) > [data-navbar-section][data-navbar-equal] > :is(button, a) {
  min-width: 0;
  padding-inline: min(10px, calc(var(--_lg-section-equal-width, 100px) / 6));
  grid-template-columns: minmax(0, 1fr);
}
.lg-navbar > [data-navbar-section][data-navbar-equal] [data-navbar-label] {
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* The live new snapshot follows springs without a second layout animation or additive blending. */
::view-transition-group(.lg-navbar-live) { animation: none; }
::view-transition-image-pair(.lg-navbar-live) { isolation: auto; }
::view-transition-old(.lg-navbar-live) { display: none; }
::view-transition-new(.lg-navbar-live) { animation: none; mix-blend-mode: normal; opacity: 1; }

/* Keyboard focus: a ring inside the item, so it stays clear of its neighbours and readable on any glass tint. */
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *):focus-visible {
  outline: 2px solid var(--lg-nav-focus, var(--lg-nav-accent, #2152a5));
  outline-offset: -2px;
}

/* Increase Contrast: an almost opaque surface, a solid rim, a stronger lens ring and full-strength labels. */
@media (prefers-contrast: more) {
  .lg-navbar--enabled {
    --lg-nav-tint: 1;
    --lg-nav-rim: color-mix(in srgb, currentColor 55%, transparent);
    --lg-nav-surface: var(--lg-nav-opaque, rgb(245 249 255 / .97));
    --lg-nav-muted: currentColor;
  }
  .lg-navbar--enabled .lg-navbar__lens:not([hidden]) { --_lg-lens-rim-width: 2px; }
  .lg-navbar--enabled :is(button, a)[aria-current="page"] [data-navbar-label] { text-decoration: underline 2px; text-underline-offset: 3px; }
}

/* Forced colours (Windows High Contrast and similar): the system palette replaces every colour, and backgrounds and
   shadows are dropped, so glass, tint and lens fill would vanish. Draw the bar and the lens with system colours. */
@media (forced-colors: active) {
  .lg-navbar--enabled:not(.lg-navbar--sectioned)::before,
  .lg-navbar--enabled > [data-navbar-section]::before,
  .lg-navbar--enabled .lg-navbar__surface::before,
  .lg-navbar--enabled .lg-navbar__overflow--shared::before {
    border: 1px solid CanvasText;
    background: Canvas;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .lg-navbar--enabled .lg-navbar__lens:not([hidden]) {
    forced-color-adjust: none;
    background: Highlight;
    box-shadow: none;
    border: 2px solid CanvasText;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .lg-navbar--enabled {
    --lg-nav-accent: HighlightText;
    --lg-nav-icon-accent: HighlightText;
    --lg-nav-label-accent: HighlightText;
    --lg-nav-on-dark-accent: HighlightText;
  }
  .lg-navbar--enabled :is(button, a):is([aria-current="page"], .lg-navbar__preview),
  .lg-navbar--enabled :is(button, a):is([aria-current="page"], .lg-navbar__preview) :is([data-navbar-label], [data-navbar-icon]) {
    forced-color-adjust: none;
    color: HighlightText;
    text-shadow: none;
    filter: none;
  }
  .lg-navbar__ink { display: none; }
  .lg-navbar--enabled :is(button, a):focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
}

.lg-navbar.lg-navbar--scroll-overflow {
  justify-content: flex-start;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  touch-action: pan-x;
}
.lg-navbar.lg-navbar--scroll-overflow.lg-navbar--vertical {
  max-height: calc(100dvh - 2 * var(--lg-nav-offset, 12px) - env(safe-area-inset-top) - env(safe-area-inset-bottom));
  overflow-x: hidden;
  overflow-y: auto;
  touch-action: pan-y;
}
.lg-navbar--scroll-overflow > :is([data-navbar-section], a, button),
.lg-navbar--scroll-overflow > [data-navbar-section] > :is(a, button) { flex-shrink: 0; }
`;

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
var siDiscord = { title: "Discord", slug: "discord", get svg() {
  return c + "Discord" + t + this.path + a;
}, path: "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z", source: "https://discord.com/branding", hex: "5865F2", guidelines: "https://discord.com/branding" };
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

// node_modules/lucide-static/icons/check.svg
var check_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-check"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M20 6 9 17l-5-5" />\n</svg>\n';

// node_modules/lucide-static/icons/minus.svg
var minus_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-minus"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M5 12h14" />\n</svg>\n';

// node_modules/lucide-static/icons/triangle-alert.svg
var triangle_alert_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-triangle-alert"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />\n  <path d="M12 9v4" />\n  <path d="M12 17h.01" />\n</svg>\n';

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

// node_modules/lucide-static/icons/book-open.svg
var book_open_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-book-open"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M12 5v16" />\n  <path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />\n</svg>\n';

// node_modules/lucide-static/icons/package.svg
var package_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-package"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />\n  <path d="M12 22V12" />\n  <polyline points="3.29 7 12 12 20.71 7" />\n  <path d="m7.5 4.27 9 5.15" />\n</svg>\n';

// node_modules/lucide-static/icons/blocks.svg
var blocks_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-blocks"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2" />\n  <rect x="14" y="2" width="8" height="8" rx="1" />\n</svg>\n';

// node_modules/lucide-static/icons/circle-dot.svg
var circle_dot_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-circle-dot"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="12" r="1" />\n  <circle cx="12" cy="12" r="10" />\n</svg>\n';

// node_modules/lucide-static/icons/git-pull-request.svg
var git_pull_request_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-git-pull-request"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="18" cy="18" r="3" />\n  <circle cx="6" cy="6" r="3" />\n  <path d="M13 6h3a2 2 0 0 1 2 2v7" />\n  <line x1="6" x2="6" y1="9" y2="21" />\n</svg>\n';

// node_modules/lucide-static/icons/pencil.svg
var pencil_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-pencil"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />\n  <path d="m15 5 4 4" />\n</svg>\n';

// node_modules/lucide-static/icons/layout-grid.svg
var layout_grid_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-layout-grid"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <rect width="7" height="7" x="3" y="3" rx="1" />\n  <rect width="7" height="7" x="14" y="3" rx="1" />\n  <rect width="7" height="7" x="14" y="14" rx="1" />\n  <rect width="7" height="7" x="3" y="14" rx="1" />\n</svg>\n';

// node_modules/lucide-static/icons/library.svg
var library_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-library"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m16 6 4 14" />\n  <path d="M12 6v14" />\n  <path d="M8 8v12" />\n  <path d="M4 4v16" />\n</svg>\n';

// node_modules/lucide-static/icons/monitor.svg
var monitor_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-monitor"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <rect width="20" height="14" x="2" y="3" rx="2" />\n  <line x1="8" x2="16" y1="21" y2="21" />\n  <line x1="12" x2="12" y1="17" y2="21" />\n</svg>\n';

// node_modules/lucide-static/icons/sun.svg
var sun_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-sun"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="12" r="4" />\n  <path d="M12 2v2" />\n  <path d="M12 20v2" />\n  <path d="m4.93 4.93 1.41 1.41" />\n  <path d="m17.66 17.66 1.41 1.41" />\n  <path d="M2 12h2" />\n  <path d="M20 12h2" />\n  <path d="m6.34 17.66-1.41 1.41" />\n  <path d="m19.07 4.93-1.41 1.41" />\n</svg>\n';

// node_modules/lucide-static/icons/moon.svg
var moon_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-moon"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />\n</svg>\n';

// node_modules/lucide-static/icons/palette.svg
var palette_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-palette"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />\n  <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />\n  <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />\n  <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />\n  <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />\n</svg>\n';

// node_modules/lucide-static/icons/user.svg
var user_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-user"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />\n  <circle cx="12" cy="7" r="4" />\n</svg>\n';

// node_modules/lucide-static/icons/shield.svg
var shield_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-shield"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />\n</svg>\n';

// node_modules/lucide-static/icons/inbox.svg
var inbox_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-inbox"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />\n  <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />\n</svg>\n';

// node_modules/lucide-static/icons/wrench.svg
var wrench_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-wrench"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z" />\n</svg>\n';

// node_modules/lucide-static/icons/chevron-right.svg
var chevron_right_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-chevron-right"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m9 18 6-6-6-6" />\n</svg>\n';

// node_modules/lucide-static/icons/message-square-plus.svg
var message_square_plus_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-message-square-plus"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />\n  <path d="M12 8v6" />\n  <path d="M9 11h6" />\n</svg>\n';

// node_modules/lucide-static/icons/play.svg
var play_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-play"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />\n</svg>\n';

// node_modules/lucide-static/icons/pause.svg
var pause_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-pause"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <rect x="14" y="3" width="5" height="18" rx="1" />\n  <rect x="5" y="3" width="5" height="18" rx="1" />\n</svg>\n';

// node_modules/lucide-static/icons/rotate-ccw.svg
var rotate_ccw_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-rotate-ccw"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />\n  <path d="M3 3v5h5" />\n</svg>\n';

// node_modules/lucide-static/icons/chevrons-down.svg
var chevrons_down_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-chevrons-down"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m7 6 5 5 5-5" />\n  <path d="m7 13 5 5 5-5" />\n</svg>\n';

// node_modules/lucide-static/icons/chevrons-up.svg
var chevrons_up_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-chevrons-up"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m17 11-5-5-5 5" />\n  <path d="m17 18-5-5-5 5" />\n</svg>\n';

// node_modules/lucide-static/icons/house.svg
var house_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-house"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />\n  <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />\n</svg>\n';

// node_modules/lucide-static/icons/tag.svg
var tag_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-tag"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />\n  <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />\n</svg>\n';

// node_modules/lucide-static/icons/arrow-up.svg
var arrow_up_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-arrow-up"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m5 12 7-7 7 7" />\n  <path d="M12 19V5" />\n</svg>\n';

// node_modules/lucide-static/icons/arrow-down.svg
var arrow_down_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-arrow-down"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M12 5v14" />\n  <path d="m19 12-7 7-7-7" />\n</svg>\n';

// node_modules/lucide-static/icons/history.svg
var history_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-history"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />\n  <path d="M3 3v5h5" />\n  <path d="M12 7v5l4 2" />\n</svg>\n';

// node_modules/lucide-static/icons/ellipsis.svg
var ellipsis_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-ellipsis"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="12" r="1" />\n  <circle cx="19" cy="12" r="1" />\n  <circle cx="5" cy="12" r="1" />\n</svg>\n';

// node_modules/lucide-static/icons/chevron-left.svg
var chevron_left_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-chevron-left"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m15 18-6-6 6-6" />\n</svg>\n';

// node_modules/lucide-static/icons/arrow-right.svg
var arrow_right_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-arrow-right"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M5 12h14" />\n  <path d="m12 5 7 7-7 7" />\n</svg>\n';

// node_modules/lucide-static/icons/arrow-left.svg
var arrow_left_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-arrow-left"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m12 19-7-7 7-7" />\n  <path d="M19 12H5" />\n</svg>\n';

// node_modules/lucide-static/icons/external-link.svg
var external_link_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-external-link"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M15 3h6v6" />\n  <path d="M10 14 21 3" />\n  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />\n</svg>\n';

// node_modules/@primer/octicons/build/svg/mark-github-16.svg
var mark_github_16_default = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>';

// node_modules/lucide-static/icons/settings.svg
var settings_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-settings"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />\n  <circle cx="12" cy="12" r="3" />\n</svg>\n';

// node_modules/lucide-static/icons/git-commit-horizontal.svg
var git_commit_horizontal_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-git-commit-horizontal"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="12" r="3" />\n  <line x1="3" x2="9" y1="12" y2="12" />\n  <line x1="15" x2="21" y1="12" y2="12" />\n</svg>\n';

// node_modules/lucide-static/icons/sparkles.svg
var sparkles_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-sparkles"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />\n  <path d="M20 2v4" />\n  <path d="M22 4h-4" />\n  <circle cx="4" cy="20" r="2" />\n</svg>\n';

// node_modules/lucide-static/icons/heart-pulse.svg
var heart_pulse_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-heart-pulse"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />\n  <path d="M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />\n</svg>\n';

// node_modules/lucide-static/icons/calendar-clock.svg
var calendar_clock_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-calendar-clock"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M16 2v3" />\n  <path d="M17 15.5v1.7l1 .625" />\n  <path d="M21 8.936V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h3.935" />\n  <path d="M3 9h9.873" />\n  <path d="M8 2v3" />\n  <circle cx="17" cy="17" r="5" />\n</svg>\n';

// node_modules/lucide-static/icons/thumbs-up.svg
var thumbs_up_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-thumbs-up"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />\n  <path d="M7 10v12" />\n</svg>\n';

// node_modules/lucide-static/icons/thumbs-down.svg
var thumbs_down_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-thumbs-down"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />\n  <path d="M17 14V2" />\n</svg>\n';

// node_modules/lucide-static/icons/gauge.svg
var gauge_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-gauge"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m12 14 4-4" />\n  <path d="M3.34 19a10 10 0 1 1 17.32 0" />\n</svg>\n';

// node_modules/lucide-static/icons/trending-up.svg
var trending_up_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-trending-up"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M16 7h6v6" />\n  <path d="m22 7-8.5 8.5-5-5L2 17" />\n</svg>\n';

// node_modules/lucide-static/icons/users.svg
var users_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-users"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />\n  <path d="M16 3.128a4 4 0 0 1 0 7.744" />\n  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />\n  <circle cx="9" cy="7" r="4" />\n</svg>\n';

// node_modules/lucide-static/icons/activity.svg
var activity_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-activity"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />\n</svg>\n';

// node_modules/lucide-static/icons/shield-check.svg
var shield_check_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-shield-check"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />\n  <path d="m9 12 2 2 4-4" />\n</svg>\n';

// node_modules/lucide-static/icons/newspaper.svg
var newspaper_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-newspaper"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M15 18h-5" />\n  <path d="M18 14h-8" />\n  <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2" />\n  <rect width="8" height="4" x="10" y="6" rx="1" />\n</svg>\n';

// node_modules/lucide-static/icons/info.svg
var info_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-info"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="12" r="10" />\n  <path d="M12 16v-4" />\n  <path d="M12 8h.01" />\n</svg>\n';

// node_modules/lucide-static/icons/circle-plus.svg
var circle_plus_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-circle-plus"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="12" r="10" />\n  <path d="M8 12h8" />\n  <path d="M12 8v8" />\n</svg>\n';

// node_modules/lucide-static/icons/layers.svg
var layers_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-layers"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />\n  <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />\n  <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />\n</svg>\n';

// node_modules/lucide-static/icons/image.svg
var image_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-image"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />\n  <circle cx="9" cy="9" r="2" />\n  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />\n</svg>\n';

// node_modules/lucide-static/icons/shuffle.svg
var shuffle_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-shuffle"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m18 14 4 4-4 4" />\n  <path d="m18 2 4 4-4 4" />\n  <path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22" />\n  <path d="M2 6h1.972a4 4 0 0 1 3.6 2.2" />\n  <path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" />\n</svg>\n';

// node_modules/lucide-static/icons/chart-bar.svg
var chart_bar_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-chart-bar"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M3 3v16a2 2 0 0 0 2 2h16" />\n  <path d="M7 16h8" />\n  <path d="M7 11h12" />\n  <path d="M7 6h3" />\n</svg>\n';

// node_modules/lucide-static/icons/arrow-up-right.svg
var arrow_up_right_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-arrow-up-right"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M7 7h10v10" />\n  <path d="M7 17 17 7" />\n</svg>\n';

// node_modules/lucide-static/icons/volume-2.svg
var volume_2_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-volume-2"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />\n  <path d="M16 9a5 5 0 0 1 0 6" />\n  <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />\n</svg>\n';

// node_modules/lucide-static/icons/badge-check.svg
var badge_check_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-badge-check"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />\n  <path d="m16 9-5.5 5.5L8 12" />\n</svg>\n';

// node_modules/lucide-static/icons/zap.svg
var zap_default = '<!-- @license lucide-static v1.80.0 - ISC -->\n<svg\n  class="lucide lucide-zap"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z" />\n</svg>\n';

// node_modules/@primer/octicons/build/svg/issue-opened-16.svg
var issue_opened_16_default = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>';

// node_modules/@primer/octicons/build/svg/issue-closed-16.svg
var issue_closed_16_default = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z"/><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z"/></svg>';

// node_modules/@primer/octicons/build/svg/git-pull-request-16.svg
var git_pull_request_16_default = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/></svg>';

// node_modules/@primer/octicons/build/svg/git-pull-request-closed-16.svg
var git_pull_request_closed_16_default = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/></svg>';

// node_modules/@primer/octicons/build/svg/git-merge-16.svg
var git_merge_16_default = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"/></svg>';

// node_modules/@primer/octicons/build/svg/git-pull-request-draft-16.svg
var git_pull_request_draft_16_default = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"/></svg>';

// frontend/ts/catalog-icons.ts
var icons = {
  "issue-open": issue_opened_16_default,
  "issue-closed": issue_closed_16_default,
  "pull-open": git_pull_request_16_default,
  "pull-closed": git_pull_request_closed_16_default,
  "pull-merged": git_merge_16_default,
  "pull-draft": git_pull_request_draft_16_default,
  "book-open": book_open_default,
  package: package_default,
  blocks: blocks_default,
  "circle-dot": circle_dot_default,
  "git-pull-request": git_pull_request_default,
  pencil: pencil_default,
  settings: settings_default,
  "arrow-left": arrow_left_default,
  "layout-grid": layout_grid_default,
  library: library_default,
  monitor: monitor_default,
  sun: sun_default,
  moon: moon_default,
  palette: palette_default,
  user: user_default,
  shield: shield_default,
  inbox: inbox_default,
  wrench: wrench_default,
  "chevron-right": chevron_right_default,
  "message-square-plus": message_square_plus_default,
  play: play_default,
  pause: pause_default,
  "rotate-ccw": rotate_ccw_default,
  "arrow-right": arrow_right_default,
  "arrow-up": arrow_up_default,
  "arrow-down": arrow_down_default,
  history: history_default,
  ellipsis: ellipsis_default,
  "chevron-left": chevron_left_default,
  tag: tag_default,
  house: house_default,
  "chevrons-down": chevrons_down_default,
  "chevrons-up": chevrons_up_default,
  code: code_xml_default,
  github: mark_github_16_default,
  "external-link": external_link_default,
  "git-commit": git_commit_horizontal_default,
  "heart-pulse": heart_pulse_default,
  sparkles: sparkles_default,
  "calendar-clock": calendar_clock_default,
  "thumbs-up": thumbs_up_default,
  "thumbs-down": thumbs_down_default,
  gauge: gauge_default,
  "trending-up": trending_up_default,
  users: users_default,
  activity: activity_default,
  "shield-check": shield_check_default,
  newspaper: newspaper_default,
  info: info_default,
  "circle-plus": circle_plus_default,
  layers: layers_default,
  image: image_default,
  shuffle: shuffle_default,
  "chart-bar": chart_bar_default,
  "arrow-up-right": arrow_up_right_default,
  discord: siDiscord.svg,
  "volume-2": volume_2_default,
  "badge-check": badge_check_default,
  zap: zap_default,
  search: search_default,
  star: star_default,
  calendar: calendar_default,
  boxes: boxes_default,
  "git-fork": git_fork_default,
  "sliders-horizontal": sliders_horizontal_default,
  "refresh-cw": refresh_cw_default,
  plus: plus_default,
  x: x_default,
  check: check_default,
  minus: minus_default,
  "alert-triangle": triangle_alert_default,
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
var languageColors = { java: "E76F00" };
function renderIcons(root = document) {
  for (const slot of root.querySelectorAll("[data-icon], [data-language-icon]")) {
    const language = slot.dataset.languageIcon;
    const brand = language && languages[language.toLowerCase()];
    slot.innerHTML = language ? brand ? brand.svg : code_xml_default : icons[slot.dataset.icon ?? ""] ?? "";
    slot.setAttribute("aria-hidden", "true");
    if (brand) slot.closest(".language-pill, .info-language")?.style.setProperty("--language-color", `#${languageColors[language.toLowerCase()] ?? brand.hex}`);
  }
}

// frontend/ts/motion.ts
function reducedMotion3() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
}
function createSpring2(initial, onUpdate, { response = 0.35, dampingRatio = 1, precision = 0.1, onRest } = {}) {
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
      if (reducedMotion3()) {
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

// frontend/ts/discord-library-catalog.ts
var stylesheet = document.createElement("style");
stylesheet.dataset.liquidGlassNavbar = "";
stylesheet.textContent = navbar_default;
document.head.append(stylesheet);
var navbars = /* @__PURE__ */ new Map();
var viewTransitions = () => "startViewTransition" in document && !reducedMotion3();
async function smoothly(update) {
  const clear = () => {
    delete document.documentElement.dataset.navDirection;
  };
  if (!viewTransitions()) {
    update();
    clear();
    return;
  }
  const transition = document.startViewTransition(update);
  void transition.finished.finally(clear);
  await transition.updateCallbackDone.catch(() => void 0);
}
function tabPosition(root) {
  const active = root.querySelector('[data-navbar-key] > [data-catalog-destination][aria-current="page"]');
  const section = active?.parentElement;
  const key = section?.dataset.navbarKey;
  if (!section || !key || !active) return void 0;
  const items = [...section.querySelectorAll(":scope > [data-catalog-destination]")];
  return [key, orderedItems(items, key, (item) => item.dataset.catalogDestination ?? "").indexOf(active)];
}
var switchSprings = /* @__PURE__ */ new WeakMap();
function springSwitches(root = document) {
  for (const input of root.querySelectorAll("input.switch")) {
    let spring = switchSprings.get(input);
    if (!spring) {
      spring = createSpring2(input.checked ? 1 : 0, (value) => input.style.setProperty("--thumb", value.toFixed(4)), {
        response: 0.32,
        dampingRatio: 0.85,
        precision: 1e-3
      });
      switchSprings.set(input, spring);
      spring.set(input.checked ? 1 : 0);
      input.addEventListener("change", () => spring?.to(input.checked ? 1 : 0));
    } else {
      spring.set(input.checked ? 1 : 0);
    }
  }
}
function springSegmented(root = document) {
  for (const group of root.querySelectorAll(".segmented")) {
    if (group.dataset.sprung) continue;
    group.dataset.sprung = "1";
    const thumb = document.createElement("span");
    thumb.className = "segmented__thumb";
    thumb.setAttribute("aria-hidden", "true");
    group.prepend(thumb);
    const x = createSpring2(0, (value) => thumb.style.setProperty("--x", `${value}px`), { response: 0.36, dampingRatio: 0.9 });
    const width = createSpring2(0, (value) => thumb.style.setProperty("--w", `${value}px`), { response: 0.36, dampingRatio: 1 });
    let placed = false;
    const place = () => {
      const checked = group.querySelector("input:checked")?.closest("label");
      if (!checked) {
        thumb.hidden = true;
        return;
      }
      thumb.hidden = false;
      const left = checked.offsetLeft, size = checked.offsetWidth;
      if (placed) {
        x.to(left);
        width.to(size);
      } else {
        x.set(left);
        width.set(size);
        placed = true;
      }
    };
    group.addEventListener("change", place);
    new ResizeObserver(() => {
      placed = false;
      place();
    }).observe(group);
    place();
  }
}
var colorScheme = matchMedia("(prefers-color-scheme: dark)");
var floatingNav = document.querySelector(".catalog-floating-navigation");
var modes = ["device", "light", "dark"];
function stored(key, choices, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value && choices.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}
var currentMode = () => stored("discord-libraries-mode", modes, "device");
try {
  for (const key of ["discord-libraries-palette", "catalog-font", "catalog-corners", "catalog-keep-position"]) localStorage.removeItem(key);
} catch {
}
function applyTheme() {
  const mode = currentMode();
  const root = document.documentElement;
  if (mode === "device") delete root.dataset.theme;
  else root.dataset.theme = mode;
  delete root.dataset.palette;
  delete root.dataset.corners;
  root.dataset.catalogFont = "system";
  applyAccent();
  navbars.forEach(themeNavbar);
}
function themeNavbar(navbar) {
  navbar.setBackground(void 0);
  navbar.setColors({ selected: "var(--c-glass-accent)", unselected: "var(--c-text)" });
}
var ACCENTS = ["#5865f2", "#3ba55d", "#eb459e", "#ed4245", "#00a8fc", "#9b84ff"];
function currentAccent() {
  try {
    const value = (localStorage.getItem("discord-libraries-accent") ?? "").toLowerCase();
    return ACCENTS.includes(value) ? value : "";
  } catch {
    return "";
  }
}
function textOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (luminance + 0.05) / 0.05 > 1.05 / (luminance + 0.05) ? "#060607" : "#ffffff";
}
function setAccent(accent) {
  const root = document.documentElement.style;
  if (accent) {
    root.setProperty("--accent", accent);
    root.setProperty("--on-accent", textOn(accent));
  } else {
    root.removeProperty("--accent");
    root.removeProperty("--on-accent");
  }
}
function applyAccent() {
  setAccent(currentAccent());
  navbars.forEach((navbar) => navbar.refreshColors());
}
var desktopQuery = matchMedia("(min-width: 900px)");
var defaultNavbarPosition = () => desktopQuery.matches ? "top" : "bottom";
var currentNavbarPosition = () => stored("catalog-navbar-position", ["top", "bottom", "left", "right"], defaultNavbarPosition());
function applyNavbarPosition(position) {
  if (position === "bottom") delete document.documentElement.dataset.navbarPosition;
  else document.documentElement.dataset.navbarPosition = position;
}
function syncThemeControl() {
  const accent = currentAccent();
  for (const radio of document.querySelectorAll('input[name="catalog-accent"]')) radio.checked = radio.value.toLowerCase() === accent;
  for (const radio of document.querySelectorAll('input[name="catalog-mode"]')) radio.checked = radio.value === currentMode();
  const navbarSticky = document.querySelector('input[name="catalog-navbar-sticky"]');
  if (navbarSticky) navbarSticky.checked = document.documentElement.dataset.navbarSticky !== "off";
  const position = currentNavbarPosition();
  for (const radio of document.querySelectorAll('input[name="catalog-navbar-position"]')) {
    radio.checked = radio.value === position;
  }
}
var relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
function renderRelativeTimes(root = document) {
  const today = /* @__PURE__ */ new Date();
  const key = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const yesterday = new Date(today.getTime() - 864e5);
  for (const time of root.querySelectorAll("time[data-relative-day]")) {
    if (time.dateTime === key(today)) time.textContent = "Today";
    else if (time.dateTime === key(yesterday)) time.textContent = "Yesterday";
  }
  const steps = [
    ["year", 31536e3],
    ["month", 2592e3],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60]
  ];
  for (const time of root.querySelectorAll("time[data-relative-time]")) {
    const date = new Date(time.dateTime);
    if (Number.isNaN(date.getTime())) continue;
    const seconds = (date.getTime() - Date.now()) / 1e3;
    const [unit, size] = steps.find(([, size2]) => Math.abs(seconds) >= size2) ?? ["second", 1];
    time.textContent = relative.format(Math.round(seconds / size), unit);
    time.title = date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
  }
}
function saveChoice(key, value, fallback) {
  try {
    if (value === fallback) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
  }
}
colorScheme.addEventListener("change", applyTheme);
var keepsPosition = () => true;
var navbarScrollCompact = () => currentNavbarPosition() === "bottom" ? { threshold: 24 } : false;
var lastScrollCompactEnabled = null;
function syncNavbarScrollCompact() {
  const next = navbarScrollCompact();
  const enabled = Boolean(next);
  if (lastScrollCompactEnabled === enabled) return;
  lastScrollCompactEnabled = enabled;
  for (const [element, navbar] of navbars) {
    if (!element.hasAttribute("data-settings-nav")) navbar.setScrollCompact(next);
  }
}
var sideNavbar = () => ["left", "right"].includes(document.documentElement.dataset.navbarPosition ?? "");
var barsCollapsed = () => stored("catalog-bars", ["open", "collapsed"], "open") === "collapsed";
function syncStripToCollapse(collapsed) {
  const strip = floatingNav?.querySelector("[data-filter-strip]");
  if (strip) strip.hidden = collapsed;
}
var topShown = false;
function updateScrollJump(force = false) {
  const showTop = sideNavbar() || scrollY >= innerHeight * 0.5;
  for (const element of navbars.keys()) {
    const jump = element.querySelector("[data-scroll-jump]");
    if (!jump) continue;
    const collapsed = barsCollapsed();
    const icon = jump.querySelector("[data-navbar-icon]");
    if (icon) icon.dataset.icon = showTop ? "arrow-up" : collapsed ? "chevrons-down" : "chevrons-up";
    renderIcons(jump);
    const text = showTop ? "Back to the top" : collapsed ? "Show navigation" : "Hide navigation";
    jump.setAttribute("aria-label", text);
    const hint = sideNavbar() ? "Swipe up or down to jump to the page edge." : "Swipe up or down to jump. Swipe sideways to show or hide the extra row.";
    jump.title = `${text}. ${hint}`;
    jump.setAttribute("aria-description", hint);
    const label = jump.querySelector("[data-scroll-jump-label]");
    if (label) label.textContent = showTop ? "Top" : collapsed ? "Show" : "Hide";
  }
}
function toggleCatalogLinks() {
  const collapsed = !barsCollapsed();
  saveChoice("catalog-bars", collapsed ? "collapsed" : "open", "open");
  for (const [element, navbar] of navbars) {
    if (!element.querySelector("[data-scroll-jump]")) continue;
    navbar.setCollapsed(collapsed);
  }
  syncStripToCollapse(collapsed);
  updateScrollJump(true);
}
function listenForVerticalSwipe(element, swipe, { signal, selector } = {}) {
  const phoneLayout = matchMedia("(max-width: 899px)");
  let start;
  element.addEventListener("pointerdown", (event) => {
    if (!(event instanceof PointerEvent)) return;
    if (!phoneLayout.matches || event.pointerType !== "touch" || !event.isPrimary) return;
    if (selector && (!(event.target instanceof Element) || !event.target.closest(selector))) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }, { signal });
  element.addEventListener("pointerup", (event) => {
    if (!(event instanceof PointerEvent)) return;
    if (!start || start.id !== event.pointerId) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    start = void 0;
    if (Math.abs(y) >= 44 && Math.abs(y) > Math.abs(x) * 1.5) swipe(y < 0 ? -1 : 1);
  }, { signal });
  element.addEventListener("pointercancel", (event) => {
    if (!(event instanceof PointerEvent)) return;
    if (start?.id === event.pointerId) start = void 0;
  }, { signal });
}
function scrollToPageEdge(down) {
  scrollTo({ top: down ? document.documentElement.scrollHeight : 0, behavior: reducedMotion3() ? "auto" : "smooth" });
}
var lastItemSwipe = -Infinity;
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || !event.target.closest("[data-scroll-jump]")) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (event.detail !== 0 && performance.now() - lastItemSwipe < 500) return;
  if (sideNavbar() || scrollY >= innerHeight * 0.5) scrollToPageEdge(false);
  else toggleCatalogLinks();
}, { capture: true });
function updateTopButton(force = false) {
  updateScrollJump(force);
  const show = scrollY > innerHeight * 0.9;
  if (show === topShown && !force) return;
  topShown = show;
  for (const [element, navbar] of navbars) {
    const button = element.querySelector("[data-scroll-top]");
    if (button) navbar.setItemHidden(button, !show);
  }
}
addEventListener("scroll", () => requestAnimationFrame(() => updateTopButton()), { passive: true });
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || !event.target.closest("[data-scroll-top]")) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}, { capture: true });
document.addEventListener("change", (event) => {
  const toggle = event.target;
  if (!(toggle instanceof HTMLInputElement) || toggle.name !== "within") return;
  const input = document.querySelector("#catalog-search-input");
  if (input) input.placeholder = toggle.checked ? input.dataset.tabPlaceholder ?? input.placeholder : "Search everything\u2026";
});
document.addEventListener("change", (event) => {
  const target = event.target;
  if (target instanceof HTMLInputElement && target.name === "catalog-accent") {
    saveChoice("discord-libraries-accent", target.value, "");
    applyAccent();
    syncThemeControl();
    return;
  }
  if (target instanceof HTMLInputElement && target.name === "catalog-navbar-sticky") {
    saveChoice("catalog-navbar-sticky", target.checked ? "on" : "off", "on");
    if (target.checked) delete document.documentElement.dataset.navbarSticky;
    else document.documentElement.dataset.navbarSticky = "off";
    syncNavbarScrollCompact();
    return;
  }
  if (!(target instanceof HTMLInputElement) || target.type !== "radio") return;
  if (target.name === "catalog-navbar-position") {
    const pos = target.value;
    saveChoice("catalog-navbar-position", pos, "");
    applyNavbarPosition(pos);
    syncNavbarScrollCompact();
    for (const [element, navbar] of navbars) {
      applyPhoneCaps(element);
      navbar.setOverflow(sideNavbar() ? false : {});
      navbar.sync();
    }
    updateScrollJump(true);
    return;
  }
  if (target.name !== "catalog-mode") return;
  saveChoice("discord-libraries-mode", target.value, "device");
  void smoothly(applyTheme);
});
addEventListener("pageshow", () => syncThemeControl());
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || event.button !== 0) return;
  const back = event.target.closest("[data-navbar-back]");
  if (back) {
    if (history.state?.catalogVisit) {
      event.preventDefault();
      event.stopImmediatePropagation();
      history.back();
    }
    return;
  }
  const action = event.target.closest("[data-navbar-action]")?.dataset.navbarAction;
  if (!action) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (action === "search") {
    const input = document.querySelector("#catalog-search-input");
    input?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    input?.focus({ preventScroll: true });
  } else if (action === "filters") {
    const opener = document.querySelector("#open-catalog-filters");
    if (opener && !opener.hidden) opener.click();
    else document.querySelector("#catalog-filters")?.scrollIntoView({ block: "start", behavior: "smooth" });
  }
}, { capture: true });
var phone = matchMedia("(max-width: 899px)");
var navbarSources = /* @__PURE__ */ new WeakMap();
function orderedItems(items, key, identify) {
  let order;
  try {
    order = JSON.parse(localStorage.getItem(`catalog-navbar-order-${key}`) ?? "null");
  } catch {
    return items;
  }
  if (!Array.isArray(order)) return items;
  const positions = new Map(order.map((item, index) => [item, index]));
  return items.sort((a2, b) => (positions.get(identify(a2)) ?? order.length) - (positions.get(identify(b)) ?? order.length));
}
function navbarPlacement(key, item) {
  return stored(`catalog-navbar-placement-${key}-${item}`, ["auto", "bar", "more", "hidden"], "auto");
}
function applyNavbarOrder(root) {
  for (const section of root.querySelectorAll("[data-navbar-section][data-navbar-key]")) {
    const items = [...section.querySelectorAll(":scope > [data-catalog-destination]")];
    const ordered = orderedItems([...items], section.dataset.navbarKey ?? "", (item) => item.dataset.catalogDestination ?? "");
    if (ordered.some((item, index) => item !== items[index])) section.append(...ordered);
    for (const item of ordered) {
      if (navbarPlacement(section.dataset.navbarKey ?? "", item.dataset.catalogDestination ?? "") === "hidden") item.remove();
    }
    if (!["preferences", "library-bar"].includes(section.dataset.navbarKey ?? "")) continue;
    const more = section.cloneNode(false);
    more.dataset.navbarKey += "-more";
    more.removeAttribute("data-phone-cap");
    more.dataset.navbarMaxVisible = "0";
    for (const item of ordered) {
      const placement = navbarPlacement(section.dataset.navbarKey ?? "", item.dataset.catalogDestination ?? "");
      if (placement === "bar") item.dataset.navbarOverflow = "never";
      if (placement === "more") {
        item.dataset.navbarOverflow = "auto";
        more.append(item);
      }
    }
    if (more.childElementCount) section.after(more);
  }
}
function configureNavbarOrder(signal) {
  const editor = document.querySelector('[data-detail-content="settings-navbar"]');
  const edit = editor?.querySelector("[data-navbar-edit]");
  const save = editor?.querySelector("[data-navbar-save]");
  const exit = editor?.querySelector("[data-navbar-exit]");
  if (!editor || !edit || !save || !exit) return;
  let editing = false;
  const setEditing = (active) => {
    editing = active;
    editor.toggleAttribute("data-navbar-editing", active);
    edit.hidden = active;
    save.hidden = exit.hidden = !active;
    for (const label of editor.querySelectorAll("[data-navbar-drag-label]")) label.draggable = active;
    (active ? save : edit).focus();
  };
  edit.addEventListener("click", () => setEditing(true), { signal });
  save.addEventListener("click", () => {
    editor.dispatchEvent(new Event("navbar-save-draft"));
    setEditing(false);
  }, { signal });
  exit.addEventListener("click", () => {
    editor.dispatchEvent(new Event("navbar-discard-draft"));
    setEditing(false);
  }, { signal });
  for (const section of document.querySelectorAll("[data-navbar-order-settings]")) {
    const key = section.dataset.navbarOrderSettings ?? "";
    const list = section.querySelector("ol");
    const status = section.querySelector("[data-navbar-order-status]");
    if (!list || !status) continue;
    const defaults = [...list.querySelectorAll("[data-navbar-order-item]")];
    const identify = (item) => item.dataset.navbarOrderItem ?? "";
    let order = orderedItems([...defaults], key, identify);
    const render = () => {
      list.append(...order);
      order.forEach((item, index) => {
        item.querySelector('[data-navbar-move="-1"]').disabled = index === 0;
        item.querySelector('[data-navbar-move="1"]').disabled = index === order.length - 1;
      });
    };
    const refresh = () => {
      for (const [element, navbar] of navbars) {
        const source = navbarSources.get(element);
        if (!source || !source.querySelector(`[data-navbar-key="${CSS.escape(key)}"]`)) continue;
        const replacement = source.cloneNode(true);
        applyNavbarOrder(replacement);
        applyPhoneCaps(replacement);
        navbar.update(replacement, { key: navbarKey });
      }
    };
    editor.addEventListener("navbar-save-draft", () => {
      saveChoice(`catalog-navbar-order-${key}`, JSON.stringify(order.map(identify)), JSON.stringify(defaults.map(identify)));
      for (const item of defaults) {
        const select = item.querySelector("[data-navbar-placement]");
        if (select) saveChoice(`catalog-navbar-placement-${key}-${identify(item)}`, select.value, "auto");
      }
      refresh();
    }, { signal });
    editor.addEventListener("navbar-discard-draft", () => {
      order = orderedItems([...defaults], key, identify);
      for (const item of defaults) {
        const select = item.querySelector("[data-navbar-placement]");
        if (select) select.value = navbarPlacement(key, identify(item));
      }
      render();
    }, { signal });
    let dragged;
    let dropTarget;
    const markDrop = (destination, y) => {
      dropTarget?.removeAttribute("data-navbar-drop-target");
      const target = destination?.closest("[data-navbar-order-item], [data-navbar-drop]");
      dropTarget = target && section.contains(target) ? target : void 0;
      if (!dropTarget) return;
      const box = dropTarget.getBoundingClientRect();
      dropTarget.dataset.navbarDropTarget = dropTarget.hasAttribute("data-navbar-drop") ? "zone" : y < box.top + box.height / 2 ? "before" : "after";
    };
    const clearDrag = () => {
      section.querySelector("[data-navbar-dragging]")?.removeAttribute("data-navbar-dragging");
      markDrop(null, 0);
      dragged = void 0;
    };
    signal.addEventListener("abort", clearDrag, { once: true });
    section.addEventListener("dragstart", (event) => {
      if (!editing || !(event.target instanceof HTMLElement)) return;
      dragged = event.target.closest("[data-navbar-order-item]") ?? void 0;
      if (dragged) {
        event.dataTransfer?.setData("text/plain", identify(dragged));
        dragged.dataset.navbarDragging = "mouse";
      }
    }, { signal });
    section.addEventListener("dragend", clearDrag, { signal });
    section.addEventListener("dragover", (event) => {
      if (dragged && event.target instanceof Element && event.target.closest("[data-navbar-order-item], [data-navbar-drop]")) {
        event.preventDefault();
        markDrop(event.target, event.clientY);
      }
    }, { signal });
    const dropItem = (item, destination, y) => {
      const zone = destination.closest("[data-navbar-drop]");
      const target = destination.closest("[data-navbar-order-item]");
      if (zone && section.contains(zone)) {
        const select = item.querySelector("[data-navbar-placement]");
        if (!select) return false;
        select.value = zone.dataset.navbarDrop ?? "auto";
        select.dispatchEvent(new Event("change"));
        return true;
      }
      if (!target || target === item || !order.includes(target)) return false;
      order.splice(order.indexOf(item), 1);
      const box = target.getBoundingClientRect();
      order.splice(order.indexOf(target) + Number(y > box.top + box.height / 2), 0, item);
      render();
      return true;
    };
    section.addEventListener("drop", (event) => {
      if (!dragged || !(event.target instanceof Element)) return;
      if (dropItem(dragged, event.target, event.clientY)) event.preventDefault();
      clearDrag();
    }, { signal });
    for (const item of defaults) {
      const select = item.querySelector("[data-navbar-placement]");
      if (select) select.value = navbarPlacement(key, identify(item));
      let start;
      item.addEventListener("pointerdown", (event) => {
        if (!editing || event.pointerType !== "touch" || !event.isPrimary || !(event.target instanceof Element) || !event.target.closest('[draggable="true"]')) return;
        start = { id: event.pointerId, x: event.clientX, y: event.clientY };
        item.setPointerCapture(event.pointerId);
      }, { signal });
      const label = item.querySelector("[data-navbar-drag-label]");
      const finishTouch = () => {
        start = void 0;
        label?.style.removeProperty("translate");
        clearDrag();
      };
      item.addEventListener("pointermove", (event) => {
        if (!start || start.id !== event.pointerId) return;
        const x = event.clientX - start.x;
        const y = event.clientY - start.y;
        if (!item.hasAttribute("data-navbar-dragging") && Math.hypot(x, y) < 8) return;
        item.dataset.navbarDragging = "touch";
        if (label) label.style.translate = `${x}px ${y}px`;
        markDrop(document.elementFromPoint(event.clientX, event.clientY), event.clientY);
      }, { signal });
      item.addEventListener("pointerup", (event) => {
        if (!start || start.id !== event.pointerId) return;
        const x = event.clientX - start.x;
        const y = event.clientY - start.y;
        finishTouch();
        if (Math.abs(y) >= 30 && Math.abs(y) > Math.abs(x)) {
          const destination = document.elementFromPoint(event.clientX, event.clientY);
          if (destination) dropItem(item, destination, event.clientY);
          return;
        }
        if (!select?.querySelector('option[value="more"]') || Math.abs(x) < 40 || Math.abs(x) < 1.5 * Math.abs(y)) return;
        select.value = x < 0 ? "more" : "bar";
        select.dispatchEvent(new Event("change"));
        status.textContent = x < 0 ? "Moved to More." : "Moved to the bar.";
      }, { signal });
      item.addEventListener("pointercancel", finishTouch, { signal });
    }
    render();
    section.addEventListener("click", (event) => {
      if (!editing || !(event.target instanceof Element)) return;
      const move = event.target.closest("[data-navbar-move]");
      const item = move?.closest("[data-navbar-order-item]");
      if (move && item) {
        const from = order.indexOf(item);
        const to = from + Number(move.dataset.navbarMove);
        if (from < 0 || to < 0 || to >= order.length) return;
        [order[from], order[to]] = [order[to], order[from]];
        status.textContent = `${item.querySelector("span")?.textContent} moved to position ${to + 1}.`;
      } else if (event.target.closest("[data-navbar-order-reset]")) {
        order = [...defaults];
        for (const entry of defaults) {
          const select = entry.querySelector("[data-navbar-placement]");
          if (select) select.value = "auto";
        }
        status.textContent = "Default order restored.";
      } else return;
      render();
      if (item) (move?.disabled ? item.querySelector("button:not(:disabled)") : move)?.focus();
    }, { signal });
  }
}
function applyPhoneCaps(root) {
  const side = sideNavbar();
  for (const section of root.querySelectorAll("[data-phone-cap]")) {
    if (phone.matches && !side) section.dataset.navbarMaxVisible = section.dataset.phoneCap;
    else delete section.dataset.navbarMaxVisible;
  }
}
phone.addEventListener("change", () => {
  const pos = currentNavbarPosition();
  applyNavbarPosition(pos);
  syncThemeControl();
  for (const [element, navbar] of navbars) {
    applyPhoneCaps(element);
    navbar.sync();
  }
});
var NAVBAR_LOOK = {
  magnify: false,
  animations: { reflow: true, popovers: true, tap: true, badges: true },
  lens: { pressScale: [1.04, 1.04], dragScale: [1.08, 1.08] },
  contrast: { halo: false, glow: false },
  // Plain backdrop blur everywhere: no copied or SVG-displaced refraction.
  refractionSources: false
};
function mountNavbars(root) {
  for (const [element, navbar] of navbars) {
    if (!element.isConnected) {
      navbar.destroy();
      navbars.delete(element);
    }
  }
  for (const element of root.querySelectorAll("[data-catalog-navbar]")) {
    if (navbars.has(element)) continue;
    navbarSources.set(element, element.cloneNode(true));
    applyNavbarOrder(element);
    let navbar;
    if (element.hasAttribute("data-settings-nav")) {
      navbar = mountLiquidGlassNavbar(element, { layout: "row", ...NAVBAR_LOOK });
    } else if (element.hasAttribute("data-filter-strip")) {
      navbar = mountLiquidGlassNavbar(element, {
        layout: "row",
        ...NAVBAR_LOOK,
        scrollCompact: navbarScrollCompact(),
        overflow: { maxVisible: { 0: 4, 900: 9 }, moreLabel: false }
      });
      element.hidden = barsCollapsed();
    } else {
      const rows = element.hasAttribute("data-navbar-rows");
      const library = element.hasAttribute("data-library-nav");
      const collapsed = rows && barsCollapsed();
      applyPhoneCaps(element);
      navbar = mountLiquidGlassNavbar(element, {
        layout: rows ? "rows" : "row",
        ...rows ? { maxRows: 2 } : {},
        ...NAVBAR_LOOK,
        scrollCompact: navbarScrollCompact(),
        overflow: sideNavbar() ? false : {},
        itemSwipe: { indicator: true },
        onItemSwipe: (item, direction) => {
          if (item.hasAttribute("data-scroll-jump")) {
            lastItemSwipe = performance.now();
            if (direction === "up" || direction === "down") scrollToPageEdge(direction === "down");
            else if (sideNavbar()) scrollToPageEdge(false);
            else toggleCatalogLinks();
          }
        },
        onAction: (item) => {
          if (item.hasAttribute("data-scroll-jump")) sideNavbar() || scrollY >= innerHeight * 0.5 ? scrollToPageEdge(false) : toggleCatalogLinks();
        },
        // Only bars marked collapsible get Hide; the owner bar sits above the main bar without it.
        ...rows && element.hasAttribute("data-navbar-collapsible") ? {
          collapsible: { rows: [1], initial: collapsed ? "collapsed" : "open", toggle: false, anchor: "[data-scroll-jump]" },
          onCollapse: (value) => {
            saveChoice("catalog-bars", value ? "collapsed" : "open", "open");
            syncStripToCollapse(value);
          }
        } : {}
      });
    }
    navbars.set(element, navbar);
    themeNavbar(navbar);
  }
  updateTopButton(true);
}
if (floatingNav) {
  let stableNavHeight = 0;
  new ResizeObserver(() => {
    const h = floatingNav.offsetHeight;
    if (h <= 0) return;
    const isCompacting = Boolean(floatingNav.querySelector(".lg-navbar--compact, .lg-navbar--compacting"));
    if (!isCompacting || stableNavHeight === 0) {
      stableNavHeight = h;
      document.documentElement.style.setProperty("--catalog-navigation-space", `${h + 20}px`);
    }
  }).observe(floatingNav);
}
var swipeTipShown = false;
function scheduleSwipeTip(signal) {
  const button = document.querySelector("[data-scroll-jump]");
  if (!button || swipeTipShown || !matchMedia("(any-pointer: coarse)").matches) return;
  let tip;
  let expiry;
  const dismiss = () => {
    window.clearTimeout(timer);
    window.clearTimeout(expiry);
    tip?.remove();
  };
  const timer = window.setTimeout(() => {
    const rect = button.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight || document.hidden) return;
    swipeTipShown = true;
    const tips = ["Swipe up to jump to the top.", "Swipe down to jump to the bottom."];
    if (!sideNavbar()) tips.push("Swipe sideways to show or hide the extra row.");
    tip = document.createElement("p");
    tip.className = "catalog-swipe-tip";
    tip.setAttribute("role", "tooltip");
    tip.textContent = tips[Math.floor(Math.random() * tips.length)];
    document.body.append(tip);
    const width = tip.offsetWidth;
    const height = tip.offsetHeight;
    tip.style.left = `${Math.max(12, Math.min(rect.right - width, innerWidth - width - 12))}px`;
    tip.style.top = `${rect.top > height + 12 ? rect.top - height - 8 : rect.bottom + 8}px`;
    expiry = window.setTimeout(dismiss, 3200);
  }, 2e3 + Math.random() * 2500);
  button.addEventListener("pointerdown", dismiss, { once: true, signal });
  signal.addEventListener("abort", dismiss, { once: true });
}
var disposePage;
var unlockFiltersForNavigation;
function initializePage() {
  disposePage?.();
  const listeners = new AbortController();
  disposePage = () => listeners.abort();
  const surpriseNotice = document.querySelector("[data-surprise-notice]");
  if (surpriseNotice) {
    const url = new URL(location.href);
    url.searchParams.delete("surprise");
    history.replaceState(history.state, "", url);
    const dismiss = surpriseNotice.querySelector("[data-dismiss-surprise]");
    let closing = false;
    const closeNotice = () => {
      if (closing) return;
      closing = true;
      if (reducedMotion3()) {
        surpriseNotice.remove();
        return;
      }
      const animation = surpriseNotice.animate([
        { transform: "translate(-50%, 0)", opacity: 1 },
        { transform: "translate(-50%, 1.4rem)", opacity: 0 }
      ], { duration: 200, easing: "ease-in", fill: "forwards" });
      void animation.finished.then(() => surpriseNotice.remove(), () => surpriseNotice.remove());
    };
    if (dismiss) {
      dismiss.hidden = false;
      dismiss.addEventListener("click", closeNotice, { signal: listeners.signal });
    }
    const timeout = window.setTimeout(() => {
      if (!surpriseNotice.matches(":focus-within")) closeNotice();
    }, 9e3);
    listeners.signal.addEventListener("abort", () => window.clearTimeout(timeout), { once: true });
  }
  renderIcons();
  mountNavbars(document);
  scheduleSwipeTip(listeners.signal);
  configureNavbarOrder(listeners.signal);
  syncThemeControl();
  renderRelativeTimes();
  springSwitches();
  springSegmented();
  const panel = document.getElementById("catalog-filters");
  const opener = document.getElementById("open-catalog-filters");
  const close = document.getElementById("close-catalog-filters");
  const header = document.querySelector("[data-catalog-controls]");
  if (panel && opener instanceof HTMLButtonElement && close instanceof HTMLButtonElement && header) {
    const place = () => panel.style.setProperty("--filters-top", `${Math.round(header.getBoundingClientRect().bottom)}px`);
    const triggers = [opener, ...document.querySelectorAll("[data-open-filters]")];
    const setExpanded = () => {
      for (const trigger of triggers) trigger.setAttribute("aria-expanded", String(!panel.hidden));
    };
    const background = [];
    let returnFocus = opener;
    const root2 = document.documentElement;
    let pageScroll = 0;
    const openFilters = (trigger) => {
      returnFocus = trigger;
      for (let node = panel; node.parentElement && node !== document.body; node = node.parentElement) {
        for (const sibling of node.parentElement.children) {
          if (!(sibling instanceof HTMLElement) || sibling === node || sibling.inert || sibling.matches(".filter-backdrop, script")) continue;
          sibling.inert = true;
          background.push(sibling);
        }
      }
      pageScroll = window.scrollY;
      root2.style.setProperty("--catalog-filters-scroll-top", `-${pageScroll}px`);
      root2.setAttribute("data-catalog-filters-open", "");
      place();
      panel.hidden = false;
      setExpanded();
      const heading = panel.querySelector("#catalog-filter-title");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    };
    const closeFilters = (restoreFocus = true) => {
      if (panel.hidden) return;
      panel.hidden = true;
      root2.removeAttribute("data-catalog-filters-open");
      root2.style.removeProperty("--catalog-filters-scroll-top");
      window.scrollTo({ top: pageScroll, behavior: "instant" });
      setExpanded();
      for (const element of background.splice(0)) element.inert = false;
      if (restoreFocus) returnFocus.focus({ preventScroll: true });
    };
    unlockFiltersForNavigation = () => closeFilters(false);
    listeners.signal.addEventListener("abort", () => {
      closeFilters(false);
      unlockFiltersForNavigation = void 0;
    }, { once: true });
    const toggle = (trigger) => panel.hidden ? openFilters(trigger) : closeFilters();
    panel.hidden = true;
    setExpanded();
    let lastOpenerSwipe = -Infinity;
    listenForVerticalSwipe(opener, (direction) => {
      if (direction !== -1 || !panel.hidden) return;
      lastOpenerSwipe = performance.now();
      openFilters(opener);
    }, { signal: listeners.signal });
    const swipeHandle = panel.querySelector("[data-filter-swipe-handle]");
    if (swipeHandle) listenForVerticalSwipe(swipeHandle, (direction) => {
      if (direction === 1) closeFilters();
    }, { signal: listeners.signal });
    opener.addEventListener("click", (event) => {
      if (event.detail === 0 || performance.now() - lastOpenerSwipe > 400) toggle(opener);
    }, { signal: listeners.signal });
    for (const trigger of triggers.slice(1)) {
      trigger.addEventListener("click", () => toggle(trigger), { signal: listeners.signal });
    }
    close.addEventListener("click", () => closeFilters(), { signal: listeners.signal });
    document.addEventListener("keydown", (event) => {
      if (panel.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeFilters();
      } else if (event.key === "Tab") {
        const focusable2 = [...panel.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')].filter((field) => field.getClientRects().length && (!(field instanceof HTMLInputElement) || field.type !== "radio" || field.checked));
        const first = focusable2[0];
        const last = focusable2.at(-1);
        const focused = document.activeElement;
        if (first && last && (event.shiftKey && (focused === first || !(focused instanceof HTMLElement && focusable2.includes(focused))) || !event.shiftKey && focused === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    }, { signal: listeners.signal });
    document.addEventListener("pointerdown", (event) => {
      if (panel.hidden || !(event.target instanceof Element)) return;
      if (!event.target.closest("#catalog-filters, #open-catalog-filters, [data-open-filters]")) closeFilters();
    }, { signal: listeners.signal });
    const follow = () => {
      if (!panel.hidden) requestAnimationFrame(place);
    };
    addEventListener("scroll", follow, { passive: true, signal: listeners.signal });
    addEventListener("resize", follow, { signal: listeners.signal });
    new ResizeObserver(follow).observe(header);
  }
  const controls = document.querySelector("[data-catalog-controls]");
  if (controls) {
    const reserve = () => {
      if (controls.hasAttribute("data-compact")) return;
      controls.style.minHeight = "";
      controls.style.minHeight = `${Math.ceil(controls.getBoundingClientRect().height)}px`;
    };
    reserve();
    const count = controls.querySelector("[data-filter-count]");
    const active = controls.querySelectorAll(".catalog-controls__chips > .glass--chip:not([data-open-filters])").length;
    if (count) {
      count.textContent = String(active);
      count.hidden = active === 0;
      document.getElementById("open-catalog-filters")?.setAttribute("aria-label", active ? `Filters, ${active} active` : "Filters");
    }
    const chipsRow = controls.querySelector(".catalog-controls__chips");
    const sizes = new ResizeObserver(reserve);
    if (chipsRow) sizes.observe(chipsRow);
    listeners.signal.addEventListener("abort", () => sizes.disconnect());
    const pieces = () => [...controls.querySelectorAll(".catalog-controls__row, .catalog-search, #open-catalog-filters, .catalog-controls__chips")];
    const morph = (change, reveal) => {
      const before = reducedMotion3() ? void 0 : new Map(pieces().map((piece) => [piece, piece.getBoundingClientRect()]));
      change();
      if (!before) return;
      const timing = { duration: 380, easing: "cubic-bezier(.22, 1, .36, 1)" };
      for (const [piece, from] of before) {
        const to = piece.getBoundingClientRect();
        if (piece.classList.contains("catalog-controls__chips")) {
          if (to.width) piece.animate([{ opacity: 0, transform: `translateY(${reveal ? -6 : 6}px)` }, { opacity: 1, transform: "none" }], timing);
          continue;
        }
        if (from.width && to.width && Math.abs(from.width - to.width) > 1) {
          piece.animate([
            // Grow and shrink are held at 0 so the flex layout can't jump straight to the end size.
            { width: `${from.width}px`, flexBasis: `${from.width}px`, flexGrow: 0, flexShrink: 0, minWidth: 0 },
            { width: `${to.width}px`, flexBasis: `${to.width}px`, flexGrow: 0, flexShrink: 0, minWidth: 0 }
          ], timing);
        }
      }
      if (reveal) {
        for (const element of controls.querySelectorAll(".catalog-search input, .catalog-search .glass--primary, .glass__label")) {
          element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 90, easing: "ease-out", fill: "backwards" });
        }
      }
    };
    const setCompact = (compact) => {
      if (compact === controls.hasAttribute("data-compact")) return;
      morph(() => {
        controls.toggleAttribute("data-compact", compact);
        if (!compact) controls.removeAttribute("data-search-open");
      }, !compact);
    };
    const setSearchOpen = (open) => {
      if (open === controls.hasAttribute("data-search-open")) return;
      morph(() => controls.toggleAttribute("data-search-open", open), open);
    };
    const field = controls.querySelector(".catalog-search");
    const input = field?.querySelector('input[type="search"]');
    let wantCompact = false;
    const stuck = () => {
      const style = getComputedStyle(controls);
      if (style.position !== "sticky") return false;
      const top = parseFloat(style.top) || 0;
      return controls.getBoundingClientRect().top <= top + 1;
    };
    const apply = () => {
      if (input && document.activeElement === input) return;
      if (document.documentElement.hasAttribute("data-catalog-filters-open")) return;
      const compact = wantCompact && stuck();
      if (compact) reserve();
      setCompact(compact);
    };
    const stopWatching = watchScrollDirection({ threshold: 24 }, (compact) => {
      wantCompact = compact;
      apply();
    });
    let pending = 0;
    addEventListener("scroll", () => {
      if (pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        if (controls.hasAttribute("data-compact") !== (wantCompact && stuck())) apply();
      });
    }, { passive: true, signal: listeners.signal });
    listeners.signal.addEventListener("abort", stopWatching);
    field?.addEventListener("click", () => {
      if (!controls.hasAttribute("data-compact") || controls.hasAttribute("data-search-open")) return;
      setSearchOpen(true);
      input?.focus({ preventScroll: true });
    }, { signal: listeners.signal });
    input?.addEventListener("blur", () => {
      if (!input.value) setSearchOpen(false);
      requestAnimationFrame(apply);
    }, { signal: listeners.signal });
  }
  const searchInput = document.querySelector("#catalog-search-input");
  const suggestions = document.getElementById("catalog-suggestions");
  const index = document.getElementById("catalog-search-index");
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
        if (!terms.every((term) => entry.search.includes(term))) return [];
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
  for (const toggle of document.querySelectorAll("input[data-health-setting], input[data-card-setting]")) {
    const setting = toggle.dataset.healthSetting ? `health-${toggle.dataset.healthSetting}` : `card-${toggle.dataset.cardSetting}`;
    const key = `catalog-${setting}`;
    const attribute = `data-${setting}`;
    const defaultValue = toggle.dataset.healthDefault ?? toggle.dataset.cardDefault ?? "on";
    try {
      toggle.checked = (localStorage.getItem(key) ?? defaultValue) === "on";
    } catch {
    }
    toggle.addEventListener("change", () => {
      const value = toggle.checked ? "on" : "off";
      saveChoice(key, value, defaultValue);
      if (value === defaultValue) document.documentElement.removeAttribute(attribute);
      else document.documentElement.setAttribute(attribute, value);
      if (setting === "card-banner") showBanners();
    }, { signal: listeners.signal });
  }
  const root = document.documentElement;
  const newsTeaserToggle = document.querySelector("[data-news-teaser-toggle]");
  if (newsTeaserToggle) {
    const syncNewsTeaserToggle = () => {
      const collapsed = root.dataset.newsTeaser === "collapsed";
      newsTeaserToggle.setAttribute("aria-expanded", String(!collapsed));
      const label = collapsed ? "Expand recent releases" : "Collapse recent releases";
      newsTeaserToggle.setAttribute("aria-label", label);
      newsTeaserToggle.title = label;
    };
    syncNewsTeaserToggle();
    newsTeaserToggle.addEventListener("click", () => {
      const collapsed = root.dataset.newsTeaser === "collapsed";
      const next = collapsed ? "on" : "collapsed";
      saveChoice("catalog-news-teaser", next, "on");
      if (next === "collapsed") root.dataset.newsTeaser = "collapsed";
      else delete root.dataset.newsTeaser;
      syncNewsTeaserToggle();
    }, { signal: listeners.signal });
  }
  const newsTeaserHide = document.querySelector("[data-news-teaser-hide]");
  if (newsTeaserHide) {
    newsTeaserHide.addEventListener("click", () => {
      saveChoice("catalog-news-teaser", "off", "on");
      root.dataset.newsTeaser = "off";
    }, { signal: listeners.signal });
  }
  const newsTeaserShow = document.querySelector("#catalog-news-teaser-show");
  if (newsTeaserShow) {
    try {
      newsTeaserShow.checked = localStorage.getItem("catalog-news-teaser") !== "off";
    } catch {
    }
    newsTeaserShow.addEventListener("change", () => {
      if (newsTeaserShow.checked) {
        saveChoice("catalog-news-teaser", "on", "on");
        delete root.dataset.newsTeaser;
      } else {
        saveChoice("catalog-news-teaser", "off", "on");
        root.dataset.newsTeaser = "off";
      }
    }, { signal: listeners.signal });
  }
  const scoreStyle = document.querySelector("#catalog-health-score-style");
  if (scoreStyle) {
    scoreStyle.value = root.dataset.healthScoreStyle === "minimal" ? "minimal" : "round";
    scoreStyle.addEventListener("change", () => {
      const value = scoreStyle.value;
      saveChoice("catalog-health-score-style", value, "round");
      if (value === "minimal") root.dataset.healthScoreStyle = value;
      else delete root.dataset.healthScoreStyle;
    }, { signal: listeners.signal });
  }
  const showBanners = () => {
    if (root.dataset.cardBanner === "off") return;
    for (const template of document.querySelectorAll("template[data-card-banner]")) {
      const image = template.content.querySelector("img")?.cloneNode();
      if (!(image instanceof HTMLImageElement)) continue;
      image.addEventListener("error", () => image.remove(), { once: true });
      template.replaceWith(image);
    }
  };
  showBanners();
  for (const avatar of document.querySelectorAll(".repo-avatar")) {
    const useFallback = () => {
      avatar.hidden = true;
      avatar.parentElement?.classList.remove("has-avatar");
    };
    avatar.addEventListener("error", useFallback, { once: true });
    if (avatar.complete && !avatar.naturalWidth) useFallback();
  }
}
var navbarKey = (element) => element.dataset.catalogDestination ?? element.getAttribute("aria-label") ?? void 0;
function updateBar(selector, next, prepend = false) {
  if (!floatingNav) return;
  const current = floatingNav.querySelector(selector);
  const replacement = next.querySelector(`.catalog-floating-navigation ${selector}`);
  const instance = current ? navbars.get(current) : void 0;
  const sameShape = current && replacement && instance && current.hasAttribute("data-navbar-rows") === replacement.hasAttribute("data-navbar-rows") && current.hasAttribute("data-library-nav") === replacement.hasAttribute("data-library-nav") && current.hasAttribute("data-navbar-collapsible") === replacement.hasAttribute("data-navbar-collapsible");
  if (sameShape) {
    renderIcons(replacement);
    navbarSources.set(current, replacement.cloneNode(true));
    applyNavbarOrder(replacement);
    applyPhoneCaps(replacement);
    showWhatsNewTour(replacement);
    const top = replacement.querySelector("[data-scroll-top]");
    if (top) top.hidden = !topShown;
    instance.update(replacement, { key: navbarKey });
    return;
  }
  if (current) {
    instance?.destroy();
    navbars.delete(current);
    current.remove();
  }
  if (replacement) {
    if (prepend) floatingNav.prepend(replacement);
    else floatingNav.append(replacement);
    renderIcons(replacement);
    mountNavbars(floatingNav);
  }
}
function updateNavbars(next) {
  updateBar("[data-filter-strip]", next, true);
  updateBar("[data-catalog-navbar]:not([data-filter-strip])", next);
  syncStripToCollapse(barsCollapsed());
}
var pendingVisit;
var pollId;
var scrollHistory = /* @__PURE__ */ new Map();
var catalogBase = (document.body.dataset.catalogBase || "/discord/libraries").replace(/\/+$/, "");
var isCatalogRoute = (pathname) => {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean !== catalogBase && !clean.startsWith(`${catalogBase}/`)) return false;
  return !clean.startsWith(`${catalogBase}/assets/`) && clean !== `${catalogBase}/summary.json`;
};
function readPage(html) {
  return new DOMParser().parseFromString(html, "text/html");
}
async function loadPageStyles(next) {
  const desired = [...next.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')].map((link) => link.getAttribute("href")).filter((href) => Boolean(href));
  const desiredSet = new Set(desired);
  const existing = [...document.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')];
  const existingHrefs = new Set(existing.map((link) => link.getAttribute("href") ?? ""));
  const pending = [];
  for (const href of desired) {
    if (existingHrefs.has(href)) continue;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.setAttribute("data-page-style", "");
    pending.push(new Promise((resolve) => {
      link.addEventListener("load", () => resolve(), { once: true });
      link.addEventListener("error", () => resolve(), { once: true });
    }));
    document.head.append(link);
  }
  if (pending.length) await Promise.all(pending);
  return () => {
    for (const link of existing) {
      const href = link.getAttribute("href") ?? "";
      if (!desiredSet.has(href)) link.remove();
    }
  };
}
var TAB_ORDER = ["overview", "health", "features", "community", "issues", "packages", "addons", "forks", "edit", "manage"];
var tabIndex = (detail) => {
  const tab = (detail.dataset.detailContent ?? "").split("-").pop() ?? "";
  return TAB_ORDER.indexOf(["pulls", "commits", "stars", "changes"].includes(tab) ? "issues" : tab);
};
function switchLibraryTab(currentDetail, nextDetail) {
  const from = tabIndex(currentDetail);
  const to = tabIndex(nextDetail);
  if (!reducedMotion3()) {
    nextDetail.style.setProperty("--tab-shift", from < 0 || to < 0 || from === to ? "0px" : to > from ? "18px" : "-18px");
    nextDetail.classList.add("catalog-tab-in");
    nextDetail.addEventListener("animationend", () => nextDetail.classList.remove("catalog-tab-in"), { once: true });
  }
  currentDetail.replaceWith(nextDetail);
  initializePage();
}
function rememberActivityTab(page) {
  const tab = page.querySelector("[data-detail-content]")?.dataset.detailContent?.split("-").pop();
  const tabs = ["issues", "pulls", "commits", "stars", "changes"];
  try {
    const key = "catalog-activity-tab";
    if (tab && tabs.includes(tab)) localStorage.setItem(key, tab);
    const remembered = localStorage.getItem(key);
    if (!remembered || !tabs.includes(remembered)) return;
    for (const link of page.querySelectorAll('[data-catalog-destination="issues-and-pulls"]')) {
      const url = new URL(link.getAttribute("href") ?? "", location.href);
      const match = url.pathname.match(/^(.*\/library\/\d+)(?:\/[^/]+)?$/);
      if (match) {
        url.pathname = `${match[1]}/${remembered}`;
      } else {
        url.searchParams.set("tab", remembered);
      }
      link.setAttribute("href", url.pathname + url.search + url.hash);
    }
  } catch {
  }
}
function replacePage(next) {
  const currentMain = document.querySelector("main");
  const nextMain = next.querySelector("main");
  if (!currentMain || !nextMain) return false;
  rememberActivityTab(next);
  const currentDetail = currentMain.querySelector("[data-detail-content]");
  const nextDetail = nextMain.querySelector("[data-detail-content]");
  const sameDetail = Boolean(currentDetail && nextDetail && currentDetail.dataset.detailContent === nextDetail.dataset.detailContent);
  const currentLibrary = currentMain.querySelector(".library-page[data-library]");
  const nextLibrary = nextMain.querySelector(".library-page[data-library]");
  if (!sameDetail && currentDetail && nextDetail && currentLibrary && nextLibrary && currentLibrary.dataset.library === nextLibrary.dataset.library) {
    switchLibraryTab(currentDetail, nextDetail);
    document.title = next.title;
    updateNavbars(next);
    updateTopButton(true);
    return true;
  }
  if (sameDetail && currentDetail && nextDetail) {
    if (!viewTransitions()) nextDetail.classList.add("catalog-swapped");
    currentDetail.replaceWith(nextDetail);
    currentMain.querySelector("[data-scan-status]")?.remove();
    const status = nextMain.querySelector("[data-scan-status]");
    if (status) nextDetail.before(status);
    renderIcons(nextDetail);
    renderRelativeTimes(nextDetail);
    mountNavbars(nextDetail);
    if (nextDetail.dataset.detailContent?.startsWith("settings")) initializePage();
  } else {
    disposePage?.();
    disposePage = void 0;
    if (!viewTransitions()) nextMain.classList.add("catalog-swapped");
    currentMain.replaceWith(nextMain);
    initializePage();
  }
  document.title = next.title;
  document.body.toggleAttribute("data-catalog-busy", next.body.hasAttribute("data-catalog-busy"));
  updateNavbars(next);
  syncThemeControl();
  updateTopButton(true);
  return sameDetail;
}
function scheduleScanCheck() {
  clearTimeout(pollId);
  if (document.body.hasAttribute("data-catalog-busy")) {
    pollId = window.setTimeout(checkScan, 2500);
  }
}
async function checkScan() {
  const current = location.href;
  try {
    const response = await fetch(current, {
      cache: "no-store",
      headers: { "X-Catalog-Background": "scan-poll" }
    });
    if (response.ok && location.href === current && !pendingVisit) {
      const next = readPage(await response.text());
      if (!next.body.hasAttribute("data-catalog-busy") && location.href === current && !pendingVisit) {
        replacePage(next);
      }
    }
  } catch {
  } finally {
    scheduleScanCheck();
  }
}
function revealAnchor(hash) {
  const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (!target) return false;
  const panel = target.closest("details");
  if (panel) panel.open = true;
  target.scrollIntoView();
  return true;
}
async function visit(url, mode, body) {
  unlockFiltersForNavigation?.();
  pendingVisit?.abort();
  const controller = new AbortController();
  pendingVisit = controller;
  const main = document.querySelector("main");
  main?.setAttribute("aria-busy", "true");
  try {
    const response = await fetch(url, {
      method: body ? "POST" : "GET",
      body,
      signal: controller.signal,
      cache: "no-store"
    });
    if (!response.ok) throw new Error("Catalog request failed.");
    const next = readPage(await response.text());
    if (controller.signal.aborted) return;
    if (!next.querySelector("main") || !next.querySelector(".catalog-floating-navigation")) {
      throw new Error("Catalog response was incomplete.");
    }
    const cleanupStyles = await loadPageStyles(next);
    if (controller.signal.aborted) return;
    const listPage = (href) => {
      const parsed = new URL(href);
      return (parsed.pathname.replace(/\/+$/, "") || "/") === catalogBase;
    };
    const keepPosition = keepsPosition() && listPage(location.href) && listPage(url.href) ? scrollY : null;
    if (mode === "push") {
      scrollHistory.set(location.href, scrollY);
      const target = new URL(response.url);
      target.hash = url.hash;
      if (target.href !== location.href) history.pushState({ catalogVisit: true }, "", target);
    }
    const swap = () => {
      const sameDetail = replacePage(next);
      cleanupStyles();
      if (mode === "pop") scrollTo(0, scrollHistory.get(location.href) ?? 0);
      else if (!revealAnchor(location.hash) && !body) {
        if (keepPosition !== null) {
          scrollTo(0, keepPosition);
        } else if (!sameDetail) {
          scrollTo(0, 0);
          const heading = document.querySelector("main h1");
          heading?.setAttribute("tabindex", "-1");
          heading?.focus({ preventScroll: true });
        } else {
          const detail = document.querySelector("[data-detail-content]");
          if (detail && detail.getBoundingClientRect().top < 0) detail.scrollIntoView({ block: "start" });
        }
      }
    };
    const here = document.querySelector(".library-page[data-library]")?.dataset.library;
    const sameLibrary = here !== void 0 && here === next.querySelector(".library-page[data-library]")?.dataset.library;
    delete document.documentElement.dataset.navDirection;
    if (sameLibrary) swap();
    else {
      const currentNavbar = floatingNav?.querySelector(".site-navbar");
      const from = currentNavbar && tabPosition(navbarSources.get(currentNavbar) ?? currentNavbar);
      const nextNavbar = next.querySelector(".catalog-floating-navigation .site-navbar");
      const to = nextNavbar && tabPosition(nextNavbar);
      if (from && to && from[0] === to[0] && from[1] !== to[1]) {
        document.documentElement.dataset.navDirection = to[1] > from[1] ? "forward" : "back";
      }
      await smoothly(swap);
    }
  } catch {
    if (!controller.signal.aborted) {
      if (!body) location.assign(url);
      else {
        const notice = document.createElement("p");
        notice.className = "status";
        notice.setAttribute("role", "alert");
        notice.textContent = "Could not start the GitHub refresh. Try again in a moment.";
        main?.prepend(notice);
      }
    }
  } finally {
    if (pendingVisit === controller) {
      pendingVisit = void 0;
      main?.removeAttribute("aria-busy");
      scheduleScanCheck();
    }
  }
}
document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const widgetBtn = target.closest("[data-widget-embed]");
  if (widgetBtn) {
    const guildId = widgetBtn.dataset.widgetEmbed;
    const host = widgetBtn.closest(".support-widget-box")?.querySelector("[data-widget-frame]");
    if (guildId && host) {
      const dark = document.documentElement.dataset.theme === "dark" || !document.documentElement.dataset.theme && colorScheme.matches;
      const iframe = document.createElement("iframe");
      iframe.src = `https://discord.com/widget?id=${encodeURIComponent(guildId)}&theme=${dark ? "dark" : "light"}`;
      iframe.title = "Discord server widget";
      iframe.width = "100%";
      iframe.height = "420";
      iframe.setAttribute("allowtransparency", "true");
      iframe.setAttribute("sandbox", "allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts");
      host.replaceChildren(iframe);
      host.hidden = false;
      widgetBtn.remove();
    }
    return;
  }
  const opener = target.closest("[data-feature-modal]");
  if (opener) {
    const id = opener.dataset.featureModal;
    const dialog = id ? document.getElementById(id) : null;
    if (dialog instanceof HTMLDialogElement) dialog.showModal();
    return;
  }
  const closer = target.closest("[data-dialog-close]");
  if (closer) {
    const dialog = closer.closest("dialog");
    if (dialog instanceof HTMLDialogElement) dialog.close();
    return;
  }
  if (target instanceof HTMLDialogElement && target.classList.contains("feature-dialog")) {
    target.close();
  }
});
document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!link || link.target || link.hasAttribute("download")) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || !isCatalogRoute(url.pathname) || url.pathname === location.pathname && url.search === location.search && url.hash) return;
  event.preventDefault();
  if (url.href !== location.href) void visit(url, "push");
});
document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const action = event.submitter instanceof HTMLButtonElement ? event.submitter.value : "";
  const scan = form.method === "post" && ["discover", "refresh-all", "refresh"].includes(action);
  if (form.id !== "catalog-query" && !scan) return;
  event.preventDefault();
  if (scan && (pendingVisit || document.body.hasAttribute("data-catalog-busy"))) return;
  const fields = new URLSearchParams();
  for (const [key, value] of new FormData(form, event.submitter)) {
    if (typeof value === "string") fields.append(key, value);
  }
  const url = new URL(form.getAttribute("action") || location.href, location.href);
  if (!scan) url.search = fields.toString();
  void visit(url, "push", scan ? fields : void 0);
});
window.addEventListener("popstate", () => void visit(new URL(location.href), "pop"));
rememberActivityTab(document);
initializePage();
scheduleScanCheck();
function placeHealthPeek(button, panel) {
  const box = button.getBoundingClientRect();
  const width = panel.offsetWidth;
  const left = Math.min(Math.max(8, box.left + box.width / 2 - width / 2), innerWidth - width - 8);
  const below = box.bottom + 12 + panel.offsetHeight <= innerHeight;
  panel.style.left = `${left}px`;
  panel.style.top = `${below ? box.bottom + 12 : Math.max(8, box.top - 12 - panel.offsetHeight)}px`;
  panel.style.setProperty("--peek-arrow-x", `${Math.min(Math.max(16, box.left + box.width / 2 - left), width - 16)}px`);
  panel.dataset.side = below ? "below" : "above";
}
function closeHealthPeeks(except) {
  for (const panel of document.querySelectorAll(".health-peek:popover-open")) {
    if (except instanceof Node && (panel.contains(except) || document.querySelector(`[popovertarget="${panel.id}"]`)?.contains(except))) continue;
    panel.hidePopover();
  }
}
document.addEventListener("pointerdown", (event) => closeHealthPeeks(event.target), true);
addEventListener("scroll", () => closeHealthPeeks(), { passive: true, capture: true });
addEventListener("resize", () => closeHealthPeeks());
document.addEventListener("toggle", (event) => {
  const panel = event.target;
  if (!(panel instanceof HTMLElement) || !panel.classList.contains("health-peek") || !panel.matches(":popover-open")) return;
  const button = document.querySelector(`[popovertarget="${panel.id}"]`);
  if (button) placeHealthPeek(button, panel);
}, true);
var hoverable = matchMedia("(hover: hover) and (pointer: fine)");
var peekTimer = 0;
document.addEventListener("pointerover", (event) => {
  if (!hoverable.matches) return;
  const button = event.target.closest("[data-health-peek]");
  if (!button) return;
  clearTimeout(peekTimer);
  peekTimer = window.setTimeout(() => {
    const panel = document.getElementById(button.getAttribute("popovertarget") ?? "");
    if (panel && !panel.matches(":popover-open")) panel.showPopover();
  }, 250);
});
document.addEventListener("pointerout", (event) => {
  if (!hoverable.matches) return;
  const from = event.target.closest("[data-health-peek], .health-peek");
  const to = event.relatedTarget?.closest("[data-health-peek], .health-peek");
  if (!from || to) return;
  clearTimeout(peekTimer);
  peekTimer = window.setTimeout(() => {
    for (const panel of document.querySelectorAll(".health-peek:popover-open")) {
      if (!panel.matches(":hover")) panel.hidePopover();
    }
  }, 200);
});
function showWhatsNewTour(root = document) {
  const tour = root.querySelector("[data-whats-new-tour]");
  if (!tour || tour.dataset.bound) return;
  tour.dataset.bound = "1";
  const latest = tour.dataset.latest ?? "";
  const slides = tour.querySelector("[data-tour-slides]");
  const count = tour.querySelector("[data-tour-count]");
  const back = tour.querySelector('[data-tour-step="-1"]');
  const next = tour.querySelector('[data-tour-step="1"]');
  const total = slides.children.length;
  let index = 0;
  let moving2 = 0;
  const fromScroll = () => Math.min(total - 1, Math.max(0, Math.round(slides.scrollLeft / Math.max(1, slides.clientWidth))));
  const sync = () => {
    count.textContent = `${index + 1} of ${total}`;
    back.disabled = index === 0;
    next.textContent = index === total - 1 ? next.dataset.doneLabel : next.dataset.nextLabel;
  };
  const close = () => {
    saveChoice("catalog-whats-new-seen", latest, "");
    tour.hidden = true;
    document.documentElement.removeAttribute("data-tour-showing");
  };
  const go = (step) => {
    const target = index + step;
    if (target >= total) return close();
    index = Math.max(0, target);
    sync();
    moving2 = Date.now();
    slides.scrollTo({ left: index * slides.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  let settle = 0;
  slides.addEventListener("scroll", () => {
    clearTimeout(settle);
    settle = window.setTimeout(() => {
      if (Date.now() - moving2 < 700) return;
      index = fromScroll();
      tour.querySelector("[data-tour-hint]")?.setAttribute("data-swiped", "");
      sync();
    }, 120);
  }, { passive: true });
  back.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));
  for (const control of tour.querySelectorAll("[data-tour-close], [data-tour-done]")) control.addEventListener("click", close);
  tour.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
    else if (event.key === "ArrowRight") go(1);
    else if (event.key === "ArrowLeft") go(-1);
  });
  const open = () => {
    renderIcons(tour);
    tour.hidden = false;
    document.documentElement.setAttribute("data-tour-showing", "");
    index = 0;
    slides.scrollTo({ left: 0 });
    sync();
    next.focus({ preventScroll: true });
  };
  tour.addEventListener("tour:open", open);
  let seen = false;
  try {
    seen = localStorage.getItem("catalog-whats-new-seen") === latest;
  } catch {
    seen = true;
  }
  if (tour.hasAttribute("data-autoshow") && !seen) open();
}
showWhatsNewTour();
document.addEventListener("click", (event) => {
  if (!event.target.closest("[data-tour-open]")) return;
  const tour = document.querySelector("[data-whats-new-tour]");
  if (!tour) return;
  showWhatsNewTour(tour.parentElement ?? document);
  tour.dispatchEvent(new Event("tour:open"));
});
