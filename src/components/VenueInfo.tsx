import { isSafeUrl, lines } from '@/lib/format';
import { t } from '@/lib/i18n';
import { currentLang } from '@/lib/lang';
import type { Item } from '@/lib/types';

export async function VenueInfo({ venue }: { venue: Item }) {
  const lang = await currentLang();
  const f = venue.fields;
  return (
    <dl className="venue-info">
      {f.address && <div><dt>{t(lang, 'address')}</dt><dd>{lines(f.address).map((l) => <span key={l}>{l}<br /></span>)}</dd></div>}
      {f.cuisine && <div><dt>{t(lang, 'cuisine')}</dt><dd>{f.cuisine}{f.price_range ? ` · ${f.price_range}` : ''}</dd></div>}
      {f.hours && <div><dt>{t(lang, 'hours')}</dt><dd>{lines(f.hours).map((l) => <span key={l}>{l}<br /></span>)}</dd></div>}
      {f.phone && <div><dt>{t(lang, 'phone')}</dt><dd><a href={`tel:${f.phone.replace(/[^\d+]/g, '')}`}>{f.phone}</a></dd></div>}
      {f.email && <div><dt>{t(lang, 'email')}</dt><dd><a href={`mailto:${f.email}`}>{f.email}</a></dd></div>}
      {f.accessibility && <div><dt>{t(lang, 'accessibility')}</dt><dd>{lines(f.accessibility).map((l) => <span key={l}>{l}<br /></span>)}</dd></div>}
      {isSafeUrl(f.map_url) && <div><dt>{t(lang, 'map')}</dt><dd><a href={f.map_url}>{t(lang, 'showMap')}</a></dd></div>}
      {isSafeUrl(f.video_url) && <div><dt>{t(lang, 'video')}</dt><dd><a href={f.video_url}>{t(lang, 'playVideo')}</a></dd></div>}
    </dl>
  );
}
