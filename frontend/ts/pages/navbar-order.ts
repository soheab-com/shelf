/** Settings → Navigation → Order: which links the bars show, and in which order. Nothing changes until it is saved. */
import { onChoicesChanged, saveChoice } from '../core/choices.js';
import { createVelocityTracker, moveSmoothly, offsetOf, rubberBand } from '../core/motion.js';
import { onPage } from '../core/page.js';
import { navbarPlacement, orderedItems, rearrangeNavbar } from '../navigation/navbar.js';

/** A press that moves less than this isn't a drag. */
const TAP = 6;
/** Dragging a link this far sideways moves it to More (left) or back to the bar (right). */
const SWIPE = 40;

const nameOf = (item: HTMLElement): string => item.dataset.navbarOrderItem!;
const labelOf = (item: HTMLElement): string => item.querySelector('[data-navbar-drag-label]')!.textContent!.trim();
const placementOf = (item: HTMLElement): HTMLSelectElement => item.querySelector<HTMLSelectElement>('[data-navbar-placement]')!;
const moveButton = (item: HTMLElement, direction: number): HTMLButtonElement =>
  item.querySelector<HTMLButtonElement>(`[data-navbar-move="${direction}"]`)!;

/** One bar: `save` keeps what the list says now, `restore` goes back to what was saved. */
function mountSection(section: HTMLElement, editing: () => boolean, signal: AbortSignal): { save(): void; restore(): void } {
  const options = { signal };
  const key = section.dataset.navbarOrderSettings!;
  const list = section.querySelector('ol')!;
  const status = section.querySelector('[data-navbar-order-status]')!;
  const defaults = [...list.querySelectorAll<HTMLElement>('[data-navbar-order-item]')];
  const items = (): HTMLElement[] => [...list.children] as HTMLElement[];

  function syncButtons(): void {
    items().forEach((item, index) => {
      moveButton(item, -1).disabled = index === 0;
      moveButton(item, 1).disabled = index === defaults.length - 1;
    });
  }

  function arrange(order: HTMLElement[], placement: (item: HTMLElement) => string): void {
    if (order.some((item, index) => item !== list.children[index])) list.append(...order);
    for (const item of order) placementOf(item).value = placement(item);
    syncButtons();
  }
  const showSaved = (): void =>
    arrange(orderedItems([...defaults], key, nameOf), item => navbarPlacement(key, nameOf(item)));

  const neighbour = (item: HTMLElement, direction: number): HTMLElement | null =>
    (direction < 0 ? item.previousElementSibling : item.nextElementSibling) as HTMLElement | null;
  /** The other one changes place in the document, so `item` keeps the focus and the pointer. */
  function swap(item: HTMLElement, other: HTMLElement, gliding: HTMLElement[]): void {
    const down = other === item.nextElementSibling;
    moveSmoothly(gliding, () => { if (down) item.before(other); else item.after(other); });
    syncButtons();
  }
  function announcePosition(item: HTMLElement): void {
    status.textContent = `${labelOf(item)} moved to position ${items().indexOf(item) + 1}.`;
  }

  function place(item: HTMLElement, placement: string): void {
    placementOf(item).value = placement;
    status.textContent = `${labelOf(item)} moved to ${placement === 'more' ? 'More' : 'the bar'}.`;
  }

  section.addEventListener('click', event => {
    const target = event.target as Element;
    const button = target.closest<HTMLButtonElement>('[data-navbar-move]');
    if (button) {
      const item = button.closest<HTMLElement>('[data-navbar-order-item]')!;
      const direction = Number(button.dataset.navbarMove);
      const other = neighbour(item, direction)!;
      swap(item, other, [item, other]);
      announcePosition(item);
      if (button.disabled) moveButton(item, -direction).focus();
    } else if (target.closest('[data-navbar-order-reset]')) {
      moveSmoothly(defaults, () => arrange(defaults, () => 'auto'));
      status.textContent = 'Default order restored.';
    }
  }, options);

  // Dragging: the link follows the pointer and the others make room for it.
  let drag: { id: number; item: HTMLElement; x: number; y: number; top: number; index: number; moved: boolean } | undefined;
  let zone: HTMLElement | undefined;
  const speed = createVelocityTracker();

  function showZone(next: HTMLElement | undefined): void {
    zone?.removeAttribute('data-drop-target');
    zone = next;
    zone?.setAttribute('data-drop-target', '');
  }

  list.addEventListener('pointerdown', event => {
    const label = (event.target as Element).closest('[data-navbar-drag-label]');
    if (drag || !label || event.button !== 0 || !editing()) return;
    event.preventDefault();
    const item = label.closest<HTMLElement>('[data-navbar-order-item]')!;
    item.setPointerCapture(event.pointerId);
    const { x, y } = offsetOf(item);
    x.stop();
    y.stop();
    drag = {
      id: event.pointerId, item, x: event.pageX - x.value, y: event.pageY - y.value,
      top: item.offsetTop, index: items().indexOf(item), moved: false,
    };
    speed.reset();
  }, options);

  list.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const { item } = drag;
    const across = event.pageX - drag.x, along = event.pageY - drag.y;
    if (!drag.moved && Math.hypot(across, along) < TAP) return;
    drag.moved = true;
    item.setAttribute('data-dragging', '');
    speed.add(event.pageY);
    const { x, y } = offsetOf(item);
    x.set(rubberBand(across, item.offsetWidth / 4));
    // Its own place in the list moves along with every swap.
    const follow = (): void => y.set(along - (item.offsetTop - drag!.top));
    follow();
    for (const direction of [-1, 1]) {
      let other = neighbour(item, direction);
      while (other && y.value * direction > Math.abs(other.offsetTop - item.offsetTop) / 2) {
        swap(item, other, [other]);
        follow();
        other = neighbour(item, direction);
      }
    }
    showZone([...section.querySelectorAll<HTMLElement>('[data-navbar-drop]')].find(each => {
      const { left, right, top, bottom } = each.getBoundingClientRect();
      return event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
    }));
  }, options);

  function release(event: PointerEvent): void {
    if (event.pointerId !== drag?.id) return;
    const { item, moved, index, x: startX, y: startY } = drag;
    const across = event.pageX - startX, along = event.pageY - startY;
    drag = undefined;
    if (!moved) return;
    item.removeAttribute('data-dragging');
    const swiped = Math.abs(across) >= SWIPE && Math.abs(across) > Math.abs(along) * 1.5;
    const target = event.type === 'pointercancel' ? undefined
      : zone?.dataset.navbarDrop ?? (swiped && section.querySelector('[data-navbar-drop]') ? across < 0 ? 'more' : 'bar' : undefined);
    showZone(undefined);
    if (target) {
      // It was on its way to another bar, so it keeps its place in the order.
      while (items().indexOf(item) < index) swap(item, neighbour(item, 1)!, [item, neighbour(item, 1)!]);
      place(item, target);
    } else if (items().indexOf(item) !== index) announcePosition(item);
    const { x, y } = offsetOf(item);
    x.to(0);
    y.to(0, target ? undefined : speed.velocity());
  }
  list.addEventListener('pointerup', release, options);
  list.addEventListener('pointercancel', release, options);

  showSaved();
  return {
    save() {
      const order = items();
      saveChoice(`catalog-navbar-order-${key}`, JSON.stringify(order.map(nameOf)), JSON.stringify(defaults.map(nameOf)));
      for (const item of order) {
        saveChoice(`catalog-navbar-placement-${key}-${nameOf(item)}`, placementOf(item).value, 'auto');
      }
      rearrangeNavbar(key);
    },
    restore: () => moveSmoothly(defaults, showSaved),
  };
}

onPage(signal => {
  const editor = document.querySelector<HTMLElement>('[data-detail-content="settings-navbar"]');
  if (!editor) return;
  const find = (action: string): HTMLButtonElement => editor.querySelector<HTMLButtonElement>(`[data-navbar-${action}]`)!;
  const edit = find('edit'), save = find('save'), exit = find('exit');
  const editing = (): boolean => editor.hasAttribute('data-navbar-editing');
  const sections = [...editor.querySelectorAll<HTMLElement>('[data-navbar-order-settings]')]
    .map(section => mountSection(section, editing, signal));
  const setEditing = (active: boolean): void => {
    editor.toggleAttribute('data-navbar-editing', active);
    edit.hidden = active;
    save.hidden = exit.hidden = !active;
    (active ? save : edit).focus();
  };
  edit.addEventListener('click', () => setEditing(true), { signal });
  save.addEventListener('click', () => {
    for (const section of sections) section.save();
    setEditing(false);
  }, { signal });
  exit.addEventListener('click', () => {
    for (const section of sections) section.restore();
    setEditing(false);
  }, { signal });
  onChoicesChanged(keys => {
    if (![...keys].some(key => key.startsWith('catalog-navbar-order-'))) return;
    for (const section of sections) section.restore();
    if (editing()) setEditing(false);
  }, signal);
});
