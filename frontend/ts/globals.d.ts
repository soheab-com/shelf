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
}

interface Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}
