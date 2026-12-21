/**
 * Runs in the page's head, so the visitor's choices are there before anything is drawn.
 * The build inlines it into the base template; keep it small.
 */
import { applyAppearance } from '../appearance/apply.js';

window.shelfChoice = key => {
  const account = window.shelfPreferences;
  if (account?.values && account.keys.includes(key)) return account.values[key] ?? null;
  try { return localStorage.getItem(key); } catch { return null; }
};

const { dataset } = document.documentElement;
if ((navigator.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2) dataset.motion = 'off';
if (navigator.connection?.saveData) dataset.saveData = '';
applyAppearance(window.shelfChoice);

// The Glass design has its own navigation bar. Fetch it along with the main script.
if (dataset.style === 'glass' && dataset.glassNavbar && !dataset.navbarPosition?.match(/left|right/)) {
  const preload = document.createElement('link');
  preload.rel = 'modulepreload';
  preload.href = dataset.glassNavbar;
  document.head.append(preload);
}
