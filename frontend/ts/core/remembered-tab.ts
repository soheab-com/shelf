/** Which tab was open on a page whose tabs have no address of their own. It belongs to this visit: a reload, back and forward return to it. */
interface PageState { tabs?: Record<string, string> }
const state = (): PageState | null => history.state as PageState | null;

export const rememberedTab = (list: string): string | undefined => state()?.tabs?.[list];

export function rememberTab(list: string, tab: string): void {
  history.replaceState({ ...state(), tabs: { ...state()?.tabs, [list]: tab } }, '');
}
