import { isSafeUrl, lines } from '@/lib/format';
import { t } from '@/lib/i18n';
import { currentLang } from '@/lib/lang';
import type { Item } from '@/lib/types';

const SERVICES: Array<[string, string]> = [['order_wolt', 'Wolt'], ['order_foodora', 'Foodora'], ['order_bolt_food', 'Bolt Food'], ['order_eshop', '']];

export function hasOrdering(venue: Item): boolean {
  return SERVICES.some(([k]) => isSafeUrl(venue.fields[k])) || !!venue.fields.pickup_hours;
}

/** Delivery and takeaway links of a venue (rest_ordering in the CMS). */
export async function Ordering({ venue }: { venue: Item }) {
  const lang = await currentLang();
  const links = SERVICES.filter(([k]) => isSafeUrl(venue.fields[k]));
  const pickup = lines(venue.fields.pickup_hours);
  return (
    <div className="ordering">
      {links.length > 0 && (
        <p className="actions-row">
          {links.map(([k, name]) => (
            <a key={k} className="button" href={venue.fields[k]} rel="noopener">{name ? t(lang, 'orderOn', name) : t(lang, 'orderOnline')}</a>
          ))}
        </p>
      )}
      {pickup.length > 0 && <p className="meta">{t(lang, 'pickup')}: {pickup.join(', ')}</p>}
    </div>
  );
}
