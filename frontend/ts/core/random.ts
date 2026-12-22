/** Chance, for what is different on every visit. */
export const chance = (part: number): boolean => Math.random() < part;
export const between = (low: number, high: number): number => low + Math.random() * (high - low);
export const random = <T>(items: readonly T[]): T | undefined => items[Math.floor(Math.random() * items.length)];

export function shuffled<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/** Any of these, but not the same one as last time in this tab. */
export function another<T>(items: readonly T[], storageKey: string, nameOf: (item: T) => string = String): T | undefined {
  let previous: string | null = null;
  try { previous = sessionStorage.getItem(storageKey); } catch { /* Without storage it can repeat. */ }
  const pick = random(items.length > 1 ? items.filter(item => nameOf(item) !== previous) : items);
  try { if (pick) sessionStorage.setItem(storageKey, nameOf(pick)); } catch { /* Idem. */ }
  return pick;
}
