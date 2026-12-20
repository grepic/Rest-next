import { menuIsCurrent, todayIn } from './request';
import { section } from './sections';
import { createSource, TIME_ZONE } from './source';
import type { Item } from './types';

/** Items of a section that belong to a venue or to all venues. */
export function forVenue(items: Item[], venue?: Item): Item[] {
  return items.filter((i) => !venue || !i.fields.venue || i.fields.venue === venue.id);
}

export async function venues(): Promise<Item[]> {
  return createSource().list(section('podniky'));
}

export async function currentMenus(venue?: Item, now = new Date()): Promise<Item[]> {
  const day = todayIn(TIME_ZONE, now);
  const menus = await createSource().list(section('menu'));
  return forVenue(menus, venue).filter((m) => menuIsCurrent(m.fields.valid_from, m.fields.valid_to, day));
}
