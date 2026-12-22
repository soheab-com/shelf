import { reducedMotion } from './motion.js';

let active: ViewTransition | undefined;

export const viewTransitions = (): boolean => typeof document.startViewTransition === 'function' && !reducedMotion('pages');

export function skipTransition(): void { active?.skipTransition(); }

/** Resolves once no page is fading in any more. */
export const settled = async (): Promise<void> => { await active?.finished.catch(() => {}); };

/** Cross-fades whatever `update` changes. Resolves when the update is in the page, not when the fade ends. */
export async function smoothly(update: () => void, finished?: () => void, ready?: () => void): Promise<void> {
  skipTransition();
  if (!viewTransitions()) {
    update();
    finished?.();
    return;
  }
  const transition = document.startViewTransition(update);
  active = transition;
  const done = (): void => {
    if (active === transition) active = undefined;
    finished?.();
  };
  // Skipping one rejects this. The page changes all the same.
  transition.ready.then(ready).catch(() => {});
  void transition.finished.then(done, done);
  await transition.updateCallbackDone;
}
