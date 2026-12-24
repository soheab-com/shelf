/** Tells Shelf that a browser opened it. Visits that don't are counted as bots. Caddy answers, and it ends up in its log. */
import { base } from './base.js';
import { signalOff } from './signals.js';

const SAID = 'shelf-here';

function said(): boolean {
  try {
    if (sessionStorage.getItem(SAID)) return true;
    sessionStorage.setItem(SAID, '1');
  } catch { /* Without storage every page says it. */ }
  return false;
}

if (!signalOff('views') && !said()) navigator.sendBeacon(`${base}/here`);
