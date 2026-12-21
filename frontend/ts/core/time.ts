const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const timestamp = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_536_000], ['month', 2_592_000], ['week', 604_800], ['day', 86_400], ['hour', 3_600], ['minute', 60],
];

const dayKey = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export function renderRelativeTimes(root: ParentNode): void {
  // Day headings: "Today" and "Yesterday" read better than a date for the last two days.
  const now = Date.now();
  const today = dayKey(new Date(now));
  const yesterday = dayKey(new Date(now - 86_400_000));
  for (const time of root.querySelectorAll<HTMLTimeElement>('time[data-relative-day]')) {
    if (time.dateTime === today) time.textContent = 'Today';
    else if (time.dateTime === yesterday) time.textContent = 'Yesterday';
  }
  for (const time of root.querySelectorAll<HTMLTimeElement>('time[data-relative-time]')) {
    const date = new Date(time.dateTime);
    if (Number.isNaN(date.getTime())) continue;
    const seconds = (date.getTime() - now) / 1000;
    const [unit, size] = STEPS.find(([, step]) => Math.abs(seconds) >= step) ?? ['second', 1];
    time.textContent = relative.format(Math.round(seconds / size), unit);
    time.title = timestamp.format(date);
  }
}
