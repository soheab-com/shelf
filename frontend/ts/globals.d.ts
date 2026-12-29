declare module '*.svg' {
  const content: string;
  export default content;
}

declare module '*.css' {
  const content: string;
  export default content;
}

interface ShelfPreferences {
  version: string;
  /** The settings that sync once the visitor turns that on. */
  keys: string[];
  inactiveVersion: string;
  activity: {
    comparison?: { version: string; items: string[] };
    recent?: { version: string };
  };
  /** `null` until sync is on. */
  values: Record<string, string> | null;
}

interface Window {
  /** Set by the base template for signed-in visitors. */
  shelfPreferences?: ShelfPreferences | null;
  /** Reads a saved setting, from the account or this browser. Set by `first-paint.ts`. */
  shelfChoice: (key: string) => string | null;
  /** The design from a shared link, until it is saved. Set by `first-paint.ts`. */
  shelfLinkedStyle?: string;
  /** Where each design's icons are. Set by the base template. */
  shelfIconSets?: Record<string, string>;
  /** The sets that are loaded. */
  shelfDrawings?: Record<string, import('./appearance/drawings.js').Drawings | undefined>;
  /** Draws the icons and the logo as the chosen design does. Set by `first-paint.ts`. */
  shelfDraw: () => void;
  /** The same for a page that isn't shown yet. Set by `first-paint.ts`. */
  shelfRedraw: (within: Element) => void;
}

interface Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}
