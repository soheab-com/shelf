/** Asks something that needs an answer first. Resolves with the value of the button, or nothing when it is waved away. */
import { openDialog } from './snap-sheet.js';

export interface Answer { value: string; label: string; primary?: boolean }

export function ask(question: string, explanation: string, answers: Answer[]): Promise<string | undefined> {
  const dialog = document.createElement('dialog');
  dialog.className = 'feature-dialog question';
  dialog.setAttribute('aria-label', question);
  dialog.innerHTML = '<div><h2></h2><p></p><div class="question__answers"></div></div>';
  dialog.querySelector('h2')!.textContent = question;
  dialog.querySelector('p')!.textContent = explanation;
  return new Promise(resolve => {
    for (const { value, label, primary } of answers) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = primary ? 'button primary' : 'button';
      button.textContent = label;
      button.addEventListener('click', () => {
        dialog.returnValue = value;
        dialog.close(value);
      });
      dialog.querySelector('.question__answers')!.append(button);
    }
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue || undefined);
    }, { once: true });
    document.body.append(dialog);
    openDialog(dialog);
  });
}
