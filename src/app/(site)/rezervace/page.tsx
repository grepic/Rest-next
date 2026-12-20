import type { Metadata } from 'next';
import { Booking } from '@/components/Booking';
import { TYPES } from '@/lib/request';
import { sectionByPath } from '@/lib/sections';
import { createSource } from '@/lib/source';
import type { Item, RequestType } from '@/lib/types';

export const metadata: Metadata = { title: 'Rezervace a poptávky' };

const ITEM_SECTIONS: Record<string, string> = { voucher: 'poukazy', rental: 'pronajem', apartment: 'apartmany' };

export default async function ReservationPage({ searchParams }: { searchParams: Promise<{ type?: string; item?: string }> }) {
  const q = await searchParams;
  const type = TYPES.includes(q.type as RequestType) ? (q.type as RequestType) : 'table';
  let item: Item | undefined;
  const path = ITEM_SECTIONS[type];
  if (path && q.item) {
    item = (await createSource().list(sectionByPath(path)!)).find((i) => i.id === q.item);
  }
  return (
    <div className="wrap narrow">
      <header className="page-head">
        <h1>Rezervace a poptávky</h1>
        <p className="lead">Stůl, dárkový poukaz, pronájem prostor nebo ubytování: vše jedním formulářem. Ozveme se co nejdřív.</p>
      </header>
      <Booking type={type} item={item} title="Vaše žádost" />
    </div>
  );
}
