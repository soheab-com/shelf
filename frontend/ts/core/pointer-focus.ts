/**
 * Safari can keep :focus-visible when a tap opens a dialog or restores focus. Elements focused by a
 * pointer carry `data-pointer-focus`, and the stylesheet keeps the outline for the keyboard.
 * Only the focused element is marked: an attribute on the root would restyle the whole page per tap.
 */

let usingPointer = false;
let marked: Element | null = null;

function mark(): void {
  const focused = usingPointer && document.activeElement !== document.body ? document.activeElement : null;
  if (focused === marked) return;
  marked?.removeAttribute('data-pointer-focus');
  focused?.setAttribute('data-pointer-focus', '');
  marked = focused;
}

const use = (pointer: boolean) => (): void => {
  usingPointer = pointer;
  mark();
};
const usePointer = use(true);
const useKeyboard = use(false);

const TYPED = 'textarea, input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=range],[type=color],[type=file])';

document.addEventListener('pointerdown', usePointer, { capture: true, passive: true });
document.addEventListener('focusin', mark, { capture: true });
document.addEventListener('keydown', event => {
  const target = event.target;
  const typing = target instanceof HTMLElement && (target.isContentEditable || target.matches(TYPED));
  if (!typing || event.key === 'Tab') useKeyboard();
}, { capture: true });
document.addEventListener('click', event => {
  if (event.isTrusted && event.detail === 0) useKeyboard();
}, { capture: true });

export const focusedByPointer = (): boolean => usingPointer;
