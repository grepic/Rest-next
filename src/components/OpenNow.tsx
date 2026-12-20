import { clock, openStatus, wallClock } from '@/lib/hours';
import { t, type Lang } from '@/lib/i18n';
import type { Item } from '@/lib/types';

/** "Open now · closes 10 PM" from the venue's hours and today's holiday notice. */
export function openLabel(venue: Item, todayNotices: Item[], now: Date, timeZone: string, lang: Lang, twelve = true): { text: string; open: boolean } | null {
  const n = todayNotices[todayNotices.length - 1];
  const today = n ? { closed: n.fields.closed === '1', opens: n.fields.opens, closes: n.fields.closes } : undefined;
  const { dow, min } = wallClock(now, timeZone);
  const s = openStatus(venue.fields.hours, dow, min, today);
  if (!s.known) return null;
  const c = (hm: string) => (clock(hm, twelve) === 'midnight' && lang !== 'en' ? '00:00' : clock(hm, twelve));
  if (s.open) return { text: t(lang, 'openNow', c(s.until)), open: true };
  if (!s.next) return { text: t(lang, 'closedNow'), open: false };
  return { text: t(lang, s.inDays === 0 ? 'closedOpens' : s.inDays === 1 ? 'closedOpensTomorrow' : 'closedOpens', c(s.next)), open: false };
}

export function OpenNow({ label }: { label: { text: string; open: boolean } | null }) {
  if (!label) return null;
  return <p className={`open-now ${label.open ? 'is-open' : 'is-closed'}`} role="status">{label.text}</p>;
}
