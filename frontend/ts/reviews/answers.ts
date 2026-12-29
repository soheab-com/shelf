/** The parts of a question: its answers, and room to say more. */
export const messageOf = (form: HTMLFormElement): string => new FormData(form).get('message')?.toString().trim() ?? '';
export const answerOf = (part: Element): string =>
  part.querySelector<HTMLElement>('[data-answer][aria-pressed="true"]')?.dataset.answer ?? '';
export const bodyOf = (part: HTMLElement): URLSearchParams => new URLSearchParams({
  moment: part.dataset.moment!, answer: answerOf(part), message: messageOf(part.querySelector('form')!),
});

/** Marks the answer, and makes room to say more. Another tap on it takes it back. */
export function choose(part: Element, chosen: HTMLElement): void {
  const pressed = chosen.getAttribute('aria-pressed') !== 'true';
  for (const button of part.querySelectorAll('[data-answer]')) button.setAttribute('aria-pressed', String(pressed && button === chosen));
  for (const extra of part.querySelectorAll<HTMLElement>('[data-trial-more], [data-trial-send], [data-trial-skip]')) extra.hidden = !pressed;
}
