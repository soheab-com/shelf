/** Anonymous visits and theme changes, which the visitor can turn off in Settings → Health. */
import { base } from './base.js';

export const signalOff = (name: string): boolean =>
  document.cookie.split(';').some(cookie => cookie.trim() === `catalog-health-${name}=off`);

export function setSignal(name: string, on: boolean): void {
  document.cookie = `catalog-health-${name}=off; Max-Age=${on ? 0 : 31536000}; Path=/; SameSite=Lax; Secure`;
}

export function recordTheme(theme: string): void {
  document.dispatchEvent(new Event('shelf:style-chosen'));
  if (signalOff('views')) return;
  void fetch(`${base}/settings/look/applied`, {
    method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ theme }),
  }).catch(() => { /* The choice is saved in the browser even when offline. */ });
}
