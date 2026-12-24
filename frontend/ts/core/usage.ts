/** Once a day: which settings this browser has changed. Shelf only adds them to that day's totals. */
import { ROOT_CHOICES } from '../appearance/root-choices.js';
import { FALLBACKS } from '../appearance/apply.js';
import { base } from './base.js';
import { signalOff } from './signals.js';

const SENT = 'shelf-usage-sent';
const today = new Date().toISOString().slice(0, 10);

function changed(): Record<string, string> {
  const found: Record<string, string> = {};
  const keys = new Set([...ROOT_CHOICES.keys(), ...Object.keys(FALLBACKS), ...Object.keys(localStorage).filter(key => /^catalog-navbar-(order|placement)-/.test(key))]);
  for (const key of keys) {
    const value = window.shelfChoice(key);
    if (value !== null && value !== (ROOT_CHOICES.get(key)?.[1] ?? FALLBACKS[key])) found[key] = value;
  }
  // About reviews, and the Privacy page says that one stays here.
  delete found['catalog-reviews'];
  if (signalOff('ai')) found['catalog-health-ai'] = 'off';
  return found;
}

// Later, so it doesn't compete with the page itself.
setTimeout(() => {
  try {
    if (signalOff('views') || localStorage.getItem(SENT) === today) return;
    localStorage.setItem(SENT, today);
    void fetch(`${base}/settings/used`, {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(changed()),
    }).catch(() => { /* Tomorrow again. */ });
  } catch { /* Without storage it would be sent with every page. */ }
}, 5000);
