/**
 * The moving pictures in What's new. The stylesheet has the clocks; this runs them only while a picture is in view,
 * lets visitors pause one, tips it towards the pointer and changes the design in the picture of the designs.
 */
import { createSpring, reducedMotion } from '../core/motion.js';
import { onContent } from '../core/page.js';

/** How long each design stays in front. */
const DESIGN_FOR = 3400;
/** How far a picture tips, in degrees. */
const TIP = 5;

const watcher = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    target.toggleAttribute('data-playing', isIntersecting);
    if (!target.isConnected) watcher.unobserve(target);
  }
}, { threshold: .3 });

function setHeld(stage: HTMLElement, held: boolean): void {
  stage.toggleAttribute('data-held', held);
  stage.querySelector('[data-scene-pause]')!.setAttribute('aria-pressed', String(held));
}

function show(stage: HTMLElement, name: string): void {
  const before = stage.querySelector<HTMLElement>('[data-front]')!;
  const next = stage.querySelector<HTMLElement>(`[data-design="${name}"]`)!;
  if (before === next) return;
  const buttons = [...stage.querySelectorAll<HTMLElement>('[data-show-design]')];
  const chosen = buttons.findIndex(button => button.dataset.showDesign === name);
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === buttons[chosen]));
  for (const design of stage.querySelectorAll('[data-design]')) {
    design.toggleAttribute('data-under', design === before);
    design.removeAttribute('data-front');
    design.removeAttribute('data-coming');
  }
  next.style.setProperty('--from', `${(chosen + .5) / buttons.length * 100}%`);
  next.setAttribute('data-front', '');
  next.toggleAttribute('data-coming', !reducedMotion());
}

function changeDesigns(stage: HTMLElement): void {
  const names = [...stage.querySelectorAll<HTMLElement>('[data-show-design]')].map(button => button.dataset.showDesign!);
  const timer = window.setInterval(() => {
    if (!stage.isConnected) { clearInterval(timer); return; }
    if (!stage.hasAttribute('data-playing') || stage.hasAttribute('data-held') || document.hidden) return;
    const front = stage.querySelector<HTMLElement>('[data-front]')!.dataset.design!;
    show(stage, names[(names.indexOf(front) + 1) % names.length]);
  }, DESIGN_FOR);
}

function tip(stage: HTMLElement, scene: HTMLElement): void {
  const draw = (): void => {
    scene.style.transform = x.value || y.value ? `rotateY(${x.value.toFixed(2)}deg) rotateX(${y.value.toFixed(2)}deg)` : '';
  };
  const feel = { response: .5, dampingRatio: .8, precision: .02 };
  const x = createSpring(0, draw, feel), y = createSpring(0, draw, feel);
  let box: DOMRect | undefined;
  stage.addEventListener('pointerenter', () => { box = stage.getBoundingClientRect(); });
  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !box) return;
    x.to(((event.clientX - box.left) / box.width - .5) * 2 * TIP);
    y.to((.5 - (event.clientY - box.top) / box.height) * 2 * TIP);
  });
  stage.addEventListener('pointerleave', () => { x.to(0); y.to(0); });
}

onContent(root => {
  for (const stage of root.querySelectorAll<HTMLElement>('[data-stage]:not([data-ready])')) {
    stage.setAttribute('data-ready', '');
    const designs = stage.querySelector('[data-design]');
    stage.addEventListener('click', event => {
      const button = event.target instanceof Element ? event.target.closest<HTMLElement>('button') : null;
      if (button?.hasAttribute('data-scene-pause')) setHeld(stage, !stage.hasAttribute('data-held'));
      else if (button?.dataset.showDesign) {
        show(stage, button.dataset.showDesign);
        setHeld(stage, true);
      }
    });
    if (reducedMotion()) continue;
    stage.setAttribute('data-moving', '');
    stage.querySelector<HTMLElement>('[data-scene-pause]')!.hidden = false;
    watcher.observe(stage);
    const scene = stage.querySelector<HTMLElement>('.wn-scene');
    if (designs) changeDesigns(stage);
    else if (scene && matchMedia('(hover: hover) and (pointer: fine)').matches) tip(stage, scene);
  }
});

/** Before and after: the old page lies on the new one and is cut off where the line is. */
onContent(root => {
  for (const card of root.querySelectorAll<HTMLElement>('[data-before-after]:not([data-ready])')) {
    card.setAttribute('data-ready', '');
    const picture = card.querySelector<HTMLElement>('.wn-compare')!;
    const at = card.querySelector<HTMLInputElement>('[data-compare-at]')!;
    const cut = (): void => picture.style.setProperty('--at', `${at.value}%`);
    at.addEventListener('input', cut);
    // The slider itself only answers to its own small knob on some phones; here the whole picture does.
    let box: DOMRect | undefined;
    const follow = (event: PointerEvent): void => {
      if (!box) return;
      at.value = String((event.clientX - box.left) / box.width * 100);
      cut();
    };
    picture.addEventListener('pointerdown', event => {
      if (event.button) return;
      box = picture.getBoundingClientRect();
      picture.setPointerCapture(event.pointerId);
      follow(event);
    });
    picture.addEventListener('pointermove', follow);
    for (const end of ['pointerup', 'pointercancel'] as const) picture.addEventListener(end, () => { box = undefined; });
    cut();
    card.addEventListener('click', event => {
      const chosen = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-compare-show]') : null;
      if (!chosen) return;
      for (const button of card.querySelectorAll('[data-compare-show]')) button.setAttribute('aria-pressed', String(button === chosen));
      for (const view of card.querySelectorAll<HTMLElement>('[data-compare-view]')) view.hidden = view.dataset.compareView !== chosen.dataset.compareShow;
    });
  }
});
