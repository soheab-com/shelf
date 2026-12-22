/** A library's calendar: a day opens in a sheet, and you can swipe on to the next one, also into another month. */
import { createSwipeSheet } from '../components/swipe-sheet.js';
import { onPage, prepareContent } from '../core/page.js';
import { readPage } from '../navigation/visit.js';

const MONTH = '[data-calendar-month]';
/** How long after a turn the month under the sheet follows, so it doesn't cost the turn a frame. */
const FOLLOWS_AFTER = 600;

interface Day { month: HTMLElement; content: HTMLTemplateElement }

onPage(signal => {
  const dialog = document.querySelector<HTMLDialogElement>('[data-day-sheet]');
  const opened = document.querySelector<HTMLElement>(MONTH);
  if (!dialog || !opened) return;
  // Numbered from the first day of the month that was opened. Days before it are negative.
  const days = new Map<number, Day>();
  let first = 0, last = -1;
  /** The nearest day before and after the months that are here. */
  let { earlier, later } = opened.dataset;
  const requests = new Map<string, Promise<void>>();
  let timer = 0;
  let current: Day | undefined;

  function add(month: HTMLElement, after: boolean): void {
    const contents = [...month.querySelectorAll('template')];
    if (after) {
      for (const content of contents) days.set(++last, { month, content });
      later = month.dataset.later;
    } else {
      for (const content of contents.reverse()) days.set(--first, { month, content });
      earlier = month.dataset.earlier;
    }
  }
  add(opened, true);

  function show({ month }: Day): void {
    clearTimeout(timer);
    const shown = document.querySelector(MONTH);
    if (!shown || shown === month) return;
    shown.replaceWith(month);
    prepareContent(month);
  }

  const numberOf = (date: string | undefined): number | undefined =>
    [...days].find(([, { content }]) => content.dataset.day === date)?.[0];

  const sheet = createSwipeSheet(dialog, {
    get(page) {
      const day = days.get(page);
      return day && { title: day.content.dataset.title!, content: day.content };
    },
    addressOf(page) {
      const day = days.get(page);
      if (day) return `${day.month.dataset.address}#activity-${day.content.dataset.day}`;
      return (page === first - 1 ? earlier : page === last + 1 ? later : undefined) || undefined;
    },
    load(page) {
      const after = page > last, address = (after ? later : earlier)!;
      const request = requests.get(address) ?? fetch(address, { signal }).then(async response => {
        const month = response.ok && readPage(await response.text()).querySelector<HTMLElement>(MONTH);
        if (!month) throw new Error('This month is unavailable.');
        add(month, after);
      }).finally(() => requests.delete(address));
      requests.set(address, request);
      return request;
    },
    turned(page) {
      const day = current = days.get(page)!;
      clearTimeout(timer);
      timer = window.setTimeout(() => { if (!signal.aborted) show(day); }, FOLLOWS_AFTER);
    },
    closed() {
      show(current!);
      document.querySelector<HTMLElement>(`[data-calendar-day="${current!.content.dataset.day}"]`)?.focus({ preventScroll: true });
      return current!.month.dataset.address!;
    },
  }, signal);

  document.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-calendar-day]') : null;
    const page = numberOf(button?.dataset.calendarDay);
    if (page !== undefined) void sheet.open(page);
  }, { signal });

  const linked = numberOf(/^#activity-(.+)$/.exec(location.hash)?.[1]);
  if (linked !== undefined) void sheet.open(linked);
});
