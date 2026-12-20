import { venues } from '@/lib/content';
import { currentLang } from '@/lib/lang';
import { todayIn } from '@/lib/request';
import { createSource, TIME_ZONE } from '@/lib/source';
import type { Item } from '@/lib/types';
import { ReservationForm } from './ReservationForm';

/** Server wrapper: venue options use the id the CMS's endpoint expects. */
export async function Booking({ venue, type, item, title }: { venue?: Item; type?: string; item?: Item; title?: string }) {
  const source = createSource();
  const lang = await currentLang();
  const list = await venues(lang);
  const options = (venue ? [venue] : list).map((v) => ({ ref: source.requestRef(v), title: v.title }));
  return (
    <ReservationForm
      lang={lang}
      venues={options}
      venue={venue ? source.requestRef(venue) : ''}
      type={type}
      item={item ? source.requestRef(item) : ''}
      itemTitle={item?.title}
      today={todayIn(TIME_ZONE)}
      started={String(Math.floor(Date.now() / 1000))}
      title={title}
    />
  );
}
