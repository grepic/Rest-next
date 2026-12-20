import { isSafeUrl, lines } from '@/lib/format';
import { t } from '@/lib/i18n';
import { currentLang } from '@/lib/lang';
import { ORDER_SERVICES } from '@/lib/reviews';
import type { Item } from '@/lib/types';
import { Embed } from './Embed';

export function hasOrdering(venue: Item): boolean {
  const f = venue.fields;
  return ORDER_SERVICES.some(([k]) => isSafeUrl(f[k])) || isSafeUrl(f.waitlist_url) || !!f.pickup_hours || !!f.delivery_note;
}

/** Pickup and delivery: own online ordering first, then DoorDash, Uber Eats, Grubhub and ezCater (rest_ordering). */
export async function Ordering({ venue }: { venue: Item }) {
  const lang = await currentLang();
  const f = venue.fields;
  const links = ORDER_SERVICES.filter(([k]) => isSafeUrl(f[k]));
  const pickup = lines(f.pickup_hours);
  const label = (k: string, name: string) => k === 'order_online' ? t(lang, 'orderOnline') : k === 'order_catering' ? t(lang, 'orderCatering') : t(lang, 'orderOn', name);
  return (
    <div className="ordering">
      <Embed url={f.order_embed} title={t(lang, 'orderOnline')} lang={lang} />
      {(links.length > 0 || isSafeUrl(f.waitlist_url)) && (
        <p className="actions-row">
          {links.map(([k, name], i) => (
            <a key={k} className={i ? 'button button-alt' : 'button'} href={f[k]} rel="noopener" data-service={k.replace('order_', '')}>{label(k, name)}</a>
          ))}
          {isSafeUrl(f.waitlist_url) && <a className="button button-alt" href={f.waitlist_url} rel="noopener">{t(lang, 'waitlist')}</a>}
        </p>
      )}
      {pickup.length > 0 && <p className="meta">{t(lang, 'pickup')}: {pickup.join(', ')}</p>}
      {f.curbside === '1' && <p className="meta">{t(lang, 'curbside')}</p>}
      {f.delivery_note && <p className="meta">{f.delivery_note}</p>}
    </div>
  );
}
