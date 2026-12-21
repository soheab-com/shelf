/** Writing, editing and deleting a review. The buttons stay off without this script, because every step asks first. */
import { openDialog } from '../components/snap-sheet.js';
import { onPage } from '../core/page.js';
import { containsProfanity } from './profanity.js';

type Action = 'create' | 'edit' | 'delete' | 'clear-samples';

interface Question { title: string; copy: string; accept: string; danger?: boolean }

const QUESTIONS: Record<Action, Question> = {
  create: {
    title: 'Publish your review?',
    copy: 'Your avatar, display name, username and account ID will be visible to people who can view Shelf.',
    accept: 'Publish review',
  },
  edit: {
    title: 'Save your edit?',
    copy: 'You can edit this review once. You can still delete it after saving.',
    accept: 'Save edit',
  },
  delete: {
    title: 'Delete your review?',
    copy: 'Your review will be removed from Shelf.',
    accept: 'Delete review',
    danger: true,
  },
  'clear-samples': {
    title: 'Remove sample reviews?',
    copy: 'This removes the generated reviews and their votes from this library.',
    accept: 'Remove samples',
    danger: true,
  },
};

const consentOf = (form: HTMLFormElement): HTMLInputElement => form.querySelector<HTMLInputElement>('input[name="confirm"]')!;

const HALVES = 10;

/** Half stars, by sliding over them, with a tap or with the arrow keys. */
function mountRating(rating: HTMLElement, signal: AbortSignal): void {
  const slider = rating.querySelector<HTMLInputElement>('input[type="range"]')!;
  const stars = rating.querySelectorAll<HTMLElement>('[data-preview-star]');
  const label = rating.querySelector('[data-feedback-rating-value]')!;
  const update = (): void => {
    const value = slider.valueAsNumber;
    stars.forEach((star, index) => {
      star.dataset.fill = value >= index + 1 ? 'full' : value > index ? 'half' : 'empty';
    });
    label.textContent = `${value} / 5`;
    slider.setAttribute('aria-valuetext', `${value} out of 5 stars`);
  };
  // The browser rounds to the nearest step. A finger on the left half of a star means that half.
  const pick = (event: PointerEvent): void => {
    const { left, width } = slider.getBoundingClientRect();
    const half = Math.ceil((event.clientX - left) / width * HALVES);
    slider.valueAsNumber = Math.min(HALVES, Math.max(1, half)) / 2;
    slider.dispatchEvent(new Event('input', { bubbles: true }));
  };
  slider.addEventListener('input', update, { signal });
  slider.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    slider.focus({ preventScroll: true });
    slider.setPointerCapture(event.pointerId);
    pick(event);
  }, { signal });
  slider.addEventListener('pointermove', event => { if (slider.hasPointerCapture(event.pointerId)) pick(event); }, { signal });
  update();
}

/** The button works once there is something to send. */
function checkInput(form: HTMLFormElement, button: HTMLButtonElement, signal: AbortSignal): void {
  const body = form.querySelector('textarea');
  button.disabled = Boolean(body);
  if (!body) return;
  const rating = form.querySelector<HTMLInputElement>('input[name="rating"]')!;
  const validation = form.querySelector('[data-feedback-validation]')!;
  const originalRating = rating.value;
  const update = (): void => {
    const text = body.value.trim();
    const blocked = containsProfanity(text);
    const unchanged = form.dataset.feedbackAction === 'edit' && text === body.defaultValue.trim() && rating.value === originalRating;
    button.disabled = !text || blocked || unchanged;
    validation.textContent = blocked ? 'Please remove profanity before posting.' : '';
  };
  form.addEventListener('input', update, { signal });
  update();
}

onPage(signal => {
  for (const rating of document.querySelectorAll<HTMLElement>('[data-feedback-rating]')) mountRating(rating, signal);

  const dialog = document.querySelector<HTMLDialogElement>('[data-feedback-confirmation]');
  if (!dialog) return;
  const find = <T extends HTMLElement>(name: string): T => dialog.querySelector<T>(`[data-confirmation-${name}]`)!;
  const title = find('title'), copy = find('copy'), identity = find('identity'), accept = find<HTMLButtonElement>('accept');
  let asking: HTMLFormElement | undefined;

  function ask(form: HTMLFormElement): void {
    const action = form.dataset.feedbackAction as Action;
    const question = QUESTIONS[action];
    title.textContent = question.title;
    copy.textContent = question.copy;
    identity.hidden = action !== 'create';
    accept.textContent = question.accept;
    accept.classList.toggle('feedback-confirmation__danger', Boolean(question.danger));
    asking = form;
    dialog!.returnValue = '';
    openDialog(dialog!);
  }

  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'yes' || !asking) return;
    const consent = consentOf(asking);
    consent.value = 'yes';
    asking.requestSubmit();
    // The form has been read by now. After going back, it asks again.
    consent.value = '';
  }, { signal });

  for (const form of document.querySelectorAll<HTMLFormElement>('[data-feedback-action]')) {
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    checkInput(form, button, signal);
    form.addEventListener('submit', event => {
      if (consentOf(form).value !== 'yes') {
        event.preventDefault();
        ask(form);
        return;
      }
      button.disabled = true;
      form.setAttribute('aria-busy', 'true');
    }, { signal });
  }
});
