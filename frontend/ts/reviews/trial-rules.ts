/** Which question someone in the preview gets, and when. */
const DAY = 86_400_000;

export interface TrialState {
  joined: number;
  pages: number;
  /** Visits to Releases, and different comparisons. */
  releases: number;
  compares: number;
  /** When they last chose another design, or 0. */
  styleChosen: number;
  lastAsked: number;
  asked: string[];
  stopped: boolean;
  /** When they were last asked why they go back, or 0. */
  askedWhy: number;
  /** Whether What's new has opened. It does so once, however often they switch. */
  toured: boolean;
  /** The pages they opened, in order, and how often each. Sent along when they go back. */
  visited: [string, number][];
  lastPath: string;
  lastComparison: string;
}

export const fresh = (now: number): TrialState => ({
  joined: now, pages: 0, releases: 0, compares: 0, styleChosen: 0, lastAsked: 0, asked: [], stopped: false, askedWhy: 0, toured: false, visited: [],
  lastPath: '', lastComparison: '',
});

const PAGES_KEPT = 60;

/** Only its address, so nothing of what they searched for. */
export function visit(state: TrialState, path: string): void {
  const known = state.visited.find(([page]) => page === path);
  if (known) known[1]++;
  else if (state.visited.length < PAGES_KEPT) state.visited.push([path, 1]);
}

/** Counts a page that is shown. */
export function seePage(state: TrialState, { path, search }: { path: string; search: string }): void {
  state.pages++;
  if (path === '/news' && state.lastPath !== path) state.releases++;
  if (path === '/compare' && search.includes(',') && state.lastComparison !== search) {
    state.compares++;
    state.lastComparison = search;
  }
  state.lastPath = path;
}

/** Someone who switches back and forth isn't asked every time. */
export const asksWhy = (state: TrialState, now: number): boolean => now - state.askedWhy >= DAY;

/** `assigned` is someone who got the new Shelf on their first visit: they can't say whether it is better. */
export function nextQuestion(state: TrialState, { path }: { path: string }, now: number, assigned = false): string | undefined {
  if (state.stopped || now - state.lastAsked < DAY) return undefined;
  const due: [string, boolean][] = [
    ['design', state.styleChosen > 0 && now - state.styleChosen > 60_000],
    ['releases', !assigned && path === '/news' && state.releases >= 3],
    ['compare', path === '/compare' && state.compares >= 2],
    [assigned ? 'fresh-look' : 'first-look', state.pages >= 10 || new Date(state.joined).toDateString() !== new Date(now).toDateString()],
  ];
  return due.find(([key, isDue]) => isDue && !state.asked.includes(key))?.[0];
}
