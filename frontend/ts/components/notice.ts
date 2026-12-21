/** The message at the bottom of a page you were sent to, such as a surprise pick or a posted review. */
import { reducedMotion } from '../core/motion.js';
import { onPage } from '../core/page.js';
import { replaceAddress } from '../navigation/visit.js';

const LEAVES_AFTER = 9000;

onPage(signal => {
  const notice = document.querySelector<HTMLElement>('[data-surprise-notice], [data-feedback-notice]');
  if (!notice) return;
  // A reload, or the back button, shouldn't show it again.
  const url = new URL(location.href);
  url.searchParams.delete(notice.hasAttribute('data-feedback-notice') ? 'feedback_result' : 'surprise');
  replaceAddress(url);

  let closing = false;
  const close = (): void => {
    if (closing) return;
    closing = true;
    if (reducedMotion()) {
      notice.remove();
      return;
    }
    const leaving = notice.animate([
      { transform: 'translate(-50%, 0)', opacity: 1 },
      { transform: 'translate(-50%, 1.4rem)', opacity: 0 },
    ], { duration: 200, easing: 'ease-in', fill: 'forwards' });
    leaving.onfinish = leaving.oncancel = () => notice.remove();
  };
  const dismiss = notice.querySelector<HTMLButtonElement>('[data-dismiss-surprise], [data-dismiss-notice]');
  if (dismiss) {
    dismiss.hidden = false;
    dismiss.addEventListener('click', close, { signal });
  }
  const timer = setTimeout(() => { if (!notice.matches(':focus-within')) close(); }, LEAVES_AFTER);
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
});
