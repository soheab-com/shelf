/** Who is invited to try the Discord server design, and what they are asked about it, and when. */
const MINUTE = 60_000;
const GAP = 5 * MINUTE;
const PAGES_BEFORE_INVITING = 2, INVITATIONS = 2;

export interface ExperimentState {
  /** Whether the design was in use when this was last saved. */
  on: boolean;
  source: string;
  /** The design they had before, to switch back to. */
  before: string;
  days: number;
  lastDay: string;
  pages: number;
  profiles: number;
  /** Parts of the design they used, as in shelf/web/experiment.py. */
  used: string[];
  asked: string[];
  lastAsked: number;
  stopped: boolean;
  /** Pages opened in other designs, and how often and on which day the invitation was there. */
  seen: number;
  invited: number;
  invitedOn: string;
  /** Said no, or has used it before. */
  settled: boolean;
}

export const fresh = (): ExperimentState => ({
  on: false, source: '', before: 'default', days: 0, lastDay: '', pages: 0, profiles: 0, used: [],
  asked: [], lastAsked: 0, stopped: false, seen: 0, invited: 0, invitedOn: '', settled: false,
});

/** Starts using it. What was asked before isn't asked again. */
export function join(state: ExperimentState, source: string): void {
  Object.assign(state, { on: true, source, days: 0, lastDay: '', pages: 0, profiles: 0, used: [], settled: true });
}

/** Counts a page in the design. Says whether it is the first one on another day than the day they started. */
export function seePage(state: ExperimentState, today: string): boolean {
  state.pages++;
  if (state.lastDay === today) return false;
  state.lastDay = today;
  return ++state.days > 1;
}

export const invites = (state: ExperimentState, today: string): boolean =>
  !state.on && !state.settled && state.seen >= PAGES_BEFORE_INVITING && state.invited < INVITATIONS && state.invitedOn !== today;

export function nextQuestion(state: ExperimentState, now: number, phone: boolean): string | undefined {
  if (!state.on || state.stopped || now - state.lastAsked < GAP) return undefined;
  const due: [string, boolean][] = [
    ['look', state.pages >= 3],
    ['members', state.profiles >= 2],
    ['phone', phone && state.pages >= 6],
    ['keep', state.days >= 2],
    ['finding', state.pages >= 10],
    ['better', state.pages >= 20],
  ];
  return due.find(([key, isDue]) => isDue && !state.asked.includes(key))?.[0];
}
