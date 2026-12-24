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
  /** Whether What's new has opened. It does so once, however often they switch. */
  toured: boolean;
  lastPath: string;
  lastComparison: string;
}

export const fresh = (now: number): TrialState => ({
  joined: now, pages: 0, releases: 0, compares: 0, styleChosen: 0, lastAsked: 0, asked: [], stopped: false, toured: false,
  lastPath: '', lastComparison: '',
});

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

export function nextQuestion(state: TrialState, { path }: { path: string }, now: number): string | undefined {
  if (state.stopped || now - state.lastAsked < DAY) return undefined;
  const due: [string, boolean][] = [
    ['design', state.styleChosen > 0 && now - state.styleChosen > 60_000],
    ['releases', path === '/news' && state.releases >= 3],
    ['compare', path === '/compare' && state.compares >= 2],
    ['first-look', state.pages >= 10 || new Date(state.joined).toDateString() !== new Date(now).toDateString()],
  ];
  return due.find(([key, isDue]) => isDue && !state.asked.includes(key))?.[0];
}
