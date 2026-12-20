import type { Metadata } from 'next';
import { Booking } from '@/components/Booking';
import { t } from '@/lib/i18n';
import { currentLang } from '@/lib/lang';
import { TYPES } from '@/lib/request';
import { sectionByPath } from '@/lib/sections';
import { pageMeta } from '@/lib/seo';
import { createSource } from '@/lib/source';
import type { Item, RequestType } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await currentLang();
  return pageMeta('/reservations', t(lang, 'requestsTitle'), t(lang, 'requestsLead'));
}

const ITEM_SECTIONS: Record<string, string> = { voucher: 'gift-cards', rental: 'private-events', catering: 'catering', apartment: 'stay' };

export default async function ReservationPage({ searchParams }: { searchParams: Promise<{ type?: string; item?: string }> }) {
  const q = await searchParams;
  const lang = await currentLang();
  const type = TYPES.includes(q.type as RequestType) ? (q.type as RequestType) : 'table';
  let item: Item | undefined;
  const path = ITEM_SECTIONS[type];
  if (path && q.item) {
    item = (await createSource().list(sectionByPath(path)!, lang)).find((i) => i.id === q.item);
  }
  return (
    <div className="wrap narrow">
      <header className="page-head">
        <h1>{t(lang, 'requestsTitle')}</h1>
        <p className="lead">{t(lang, 'requestsLead')}</p>
      </header>
      <Booking type={type} item={item} title={t(lang, 'yourRequest')} />
    </div>
  );
}
