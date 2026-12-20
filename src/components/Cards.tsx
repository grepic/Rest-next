import Link from 'next/link';
import { instant } from '@/lib/content';
import { humanDate, lines } from '@/lib/format';
import { LOCALES, t, type Lang } from '@/lib/i18n';
import { i18n } from '@/lib/lang';
import { TIME_ZONE } from '@/lib/source';
import type { Item } from '@/lib/types';

/** One line under a card title: what guests most need to know. */
export function meta(item: Item, lang: Lang = 'en'): string {
  const f = item.fields;
  switch (item.section) {
    case 'locations': return f.tagline ?? '';
    case 'gift-cards': return [f.price, f.validity].filter(Boolean).join(' · ');
    case 'catering': return [
      f.serves && t(lang, 'serves', f.serves), f.price, f.minimum && t(lang, 'minimum', f.minimum), f.lead_time && t(lang, 'leadTime', f.lead_time),
    ].filter(Boolean).join(' · ');
    case 'private-events': return [
      f.capacity_seated && `${f.capacity_seated} ${t(lang, 'seated')}`,
      f.capacity_standing && `${f.capacity_standing} ${t(lang, 'standing')}`,
      f.price,
    ].filter(Boolean).join(' · ');
    case 'stay': return [
      f.guests && t(lang, 'upToGuests', f.guests),
      f.price && t(lang, 'perNight', f.price),
    ].filter(Boolean).join(' · ');
    case 'events': return [humanDate(f.start, LOCALES[lang], TIME_ZONE, instant(f.start)), f.price].filter(Boolean).join(' · ');
    case 'jobs': return [f.pay].filter(Boolean).join(' · ');
    default: return '';
  }
}

export function action(item: Item, lang: Lang, lp: (p: string) => string): { href: string; label: string } | null {
  const f = item.fields;
  const req = (type: string) => lp(`/reservations?type=${type}&item=${encodeURIComponent(item.id)}`);
  if (item.section === 'gift-cards') return f.buy_url ? { href: f.buy_url, label: t(lang, 'buyVoucher') } : { href: req('voucher'), label: t(lang, 'orderVoucher') };
  if (item.section === 'catering') return f.order_url ? { href: f.order_url, label: t(lang, 'orderCatering') } : { href: req('catering'), label: t(lang, 'askCatering') };
  if (item.section === 'private-events') return { href: req('rental'), label: t(lang, 'askDate') };
  if (item.section === 'stay') return f.booking_url ? { href: f.booking_url, label: t(lang, 'book') } : { href: req('apartment'), label: t(lang, 'checkDate') };
  if (item.section === 'events' && f.booking_url) return { href: f.booking_url, label: t(lang, 'tickets') };
  if (item.section === 'jobs' && f.apply_email) return { href: `mailto:${f.apply_email}?subject=${encodeURIComponent(item.title)}`, label: t(lang, 'apply') };
  return null;
}

/** Month and day for the date stamp on event cards. */
function stamp(raw: string | undefined, lang: Lang): { month: string; day: string } | null {
  const ms = instant(raw);
  if (!raw || !Number.isFinite(ms) || !ms) return null;
  const d = new Date(ms);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(LOCALES[lang], { timeZone: TIME_ZONE, ...o }).format(d);
  return { month: f({ month: 'short' }).replace('.', ''), day: f({ day: 'numeric' }) };
}

/** Cards with a picture (the item's photo, or the design's artwork), a title and what guests need to know. */
export async function Cards({ items }: { items: Item[] }) {
  const { lang, lp } = await i18n();
  return (
    <ul className="k-cards cards">
      {items.map((item) => {
        const m = meta(item, lang);
        const a = action(item, lang, lp);
        const amenities = lines(item.fields.amenities);
        const st = item.section === 'events' ? stamp(item.fields.start, lang) : null;
        return (
          <li key={item.id} className="k-card card">
            <div className="k-media">
              {/* eslint-disable-next-line @next/next/no-img-element -- CMS images come from any host */}
              {item.image && <img src={item.image} alt="" loading="lazy" />}
              {st && <p className="k-date" aria-hidden="true"><span className="k-month">{st.month}</span><span className="k-day">{st.day}</span></p>}
            </div>
            <div className="k-card-body">
              <h3><Link href={lp(`/${item.section}/${item.slug}`)}>{item.title}</Link></h3>
              {m && <p className="k-meta meta">{m}</p>}
              {item.summary && <p>{item.summary}</p>}
              {amenities.length > 0 && <ul className="amenities">{amenities.map((x) => <li key={x}>{x}</li>)}</ul>}
              {a && <p className="k-card-action"><a className="k-btn button" href={a.href}>{a.label}</a></p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export async function MenuList({ menus, full = false }: { menus: Item[]; full?: boolean }) {
  const { lang, lp } = await i18n();
  return (
    <ul className="menus">
      {menus.map((m) => (
        <li key={m.id}>
          <h3><Link href={lp(`/menu/${m.slug}`)}>{m.title}</Link></h3>
          {m.fields.served && <p className="meta">{t(lang, 'servedAt', m.fields.served)}</p>}
          {full ? <div className="body-html" dangerouslySetInnerHTML={{ __html: m.bodyHtml }} /> : m.summary && <p>{m.summary}</p>}
          {m.fields.file && m.fields.file !== '#' && <p><a className="pdf" href={m.fields.file}>{t(lang, 'pdf')}</a></p>}
        </li>
      ))}
    </ul>
  );
}
