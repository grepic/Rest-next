import type { Lang } from './i18n';
import { menuIsCurrent, todayIn } from './request';
import { section, sectionByPath } from './sections';
import { createSource, TIME_ZONE } from './source';
import type { Item } from './types';
import { siteConfig } from './config';

/** Items of a section that belong to a venue or to all venues. */
export function forVenue(items: Item[], venue?: Item): Item[] {
  return items.filter((i) => !venue || !i.fields.venue || i.fields.venue === venue.id);
}

/** Whether a feature (section) is switched on for this site. */
export function isOn(path: string): boolean {
  return siteConfig().sections.some((s) => s.path === path);
}

/** Items of a switched-on section, or none. */
export async function listOf(path: string, lang?: Lang): Promise<Item[]> {
  const s = sectionByPath(path);
  return s && isOn(path) ? createSource().list(s, lang) : [];
}

export async function venues(lang?: Lang): Promise<Item[]> {
  return createSource().list(section('podniky'), lang);
}

export async function currentMenus(venue?: Item, now = new Date(), lang?: Lang): Promise<Item[]> {
  const day = todayIn(TIME_ZONE, now);
  const menus = await createSource().list(section('menu'), lang);
  return forVenue(menus, venue).filter((m) => menuIsCurrent(m.fields.valid_from, m.fields.valid_to, day));
}

/** Dishes of a menu grouped by section, in the CMS's order. */
export function groupDishes(dishes: Item[], menu: Item): Array<[string, Item[]]> {
  const list = dishes
    .filter((d) => d.fields.menu === menu.id)
    .sort((a, b) => (+(a.fields.weight ?? 0) - +(b.fields.weight ?? 0)) || a.title.localeCompare(b.title, 'cs'));
  const groups = new Map<string, Item[]>();
  for (const d of list) {
    const key = d.fields.section ?? '';
    groups.set(key, [...(groups.get(key) ?? []), d]);
  }
  return [...groups.entries()];
}

/**
 * A moment as milliseconds. Values with an offset (Drupal) are exact; values
 * without one (WordPress) are wall-clock time in the site's time zone.
 */
export function instant(value: string | undefined, timeZone = TIME_ZONE): number {
  if (!value) return NaN;
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(value)) return Date.parse(value);
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (!m) return NaN;
  const asUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0));
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(asUtc));
  const get = (t: string) => +(parts.find((p) => p.type === t)?.value ?? 0);
  const shown = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return asUtc - (shown - asUtc);
}

/** Upcoming events, soonest first; an event without an end counts until it starts plus a few hours. */
export function upcoming(events: Item[], now = new Date()): Item[] {
  const t = now.getTime();
  return events
    .filter((e) => {
      const end = instant(e.fields.end) || instant(e.fields.start) + 4 * 3600_000;
      return end >= t;
    })
    .sort((a, b) => instant(a.fields.start) - instant(b.fields.start));
}

/** Holiday hours and closures running on a day, or from that day on. */
export function noticesOn(notices: Item[], day: string, fromThenOn = false): Item[] {
  return notices
    .filter((n) => {
      const from = n.fields.from ?? '';
      const to = n.fields.to || from;
      return from !== '' && (fromThenOn ? to >= day : from <= day && to >= day);
    })
    .sort((a, b) => (a.fields.from ?? '').localeCompare(b.fields.from ?? ''));
}

/** Job offers still open. */
export function openJobs(jobs: Item[], day: string): Item[] {
  return jobs.filter((j) => !j.fields.valid_through || j.fields.valid_through >= day);
}
