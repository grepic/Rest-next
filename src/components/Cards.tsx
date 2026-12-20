import Link from 'next/link';
import { instant } from '@/lib/content';
import { humanDate, lines, plural } from '@/lib/format';
import { LOCALES, t, type Lang } from '@/lib/i18n';
import { i18n } from '@/lib/lang';
import { TIME_ZONE } from '@/lib/source';
import type { Item } from '@/lib/types';

/** One line under a card title: what guests most need to know. */
export function meta(item: Item, lang: Lang = 'cs'): string {
  const f = item.fields;
  const cs = lang === 'cs';
  switch (item.section) {
    case 'podniky': return f.tagline ?? '';
    case 'poukazy': return [f.price, f.validity].filter(Boolean).join(' · ');
    case 'pronajem': return [
      f.capacity_seated && (cs ? plural(+f.capacity_seated, 'místo k sezení', 'místa k sezení', 'míst k sezení') : `${f.capacity_seated} ${t(lang, 'seated')}`),
      f.capacity_standing && (cs ? plural(+f.capacity_standing, 'místo ve stoje', 'místa ve stoje', 'míst ve stoje') : `${f.capacity_standing} ${t(lang, 'standing')}`),
    ].filter(Boolean).join(' · ');
    case 'apartmany': return [
      f.guests && (cs ? `až ${plural(+f.guests, 'host', 'hosté', 'hostů')}` : t(lang, 'upToGuests', f.guests)),
      f.price && t(lang, 'perNight', f.price),
    ].filter(Boolean).join(' · ');
    case 'akce': return [humanDate(f.start, LOCALES[lang], TIME_ZONE, instant(f.start)), f.price].filter(Boolean).join(' · ');
    case 'prace': return [f.pay].filter(Boolean).join(' · ');
    default: return '';
  }
}

export function action(item: Item, lang: Lang, lp: (p: string) => string): { href: string; label: string } | null {
  const f = item.fields;
  const req = (type: string) => lp(`/rezervace?type=${type}&item=${encodeURIComponent(item.id)}`);
  if (item.section === 'poukazy') return f.buy_url ? { href: f.buy_url, label: t(lang, 'buyVoucher') } : { href: req('voucher'), label: t(lang, 'orderVoucher') };
  if (item.section === 'pronajem') return { href: req('rental'), label: t(lang, 'askDate') };
  if (item.section === 'apartmany') return f.booking_url ? { href: f.booking_url, label: t(lang, 'book') } : { href: req('apartment'), label: t(lang, 'checkDate') };
  if (item.section === 'akce' && f.booking_url) return { href: f.booking_url, label: t(lang, 'tickets') };
  if (item.section === 'prace' && f.apply_email) return { href: `mailto:${f.apply_email}?subject=${encodeURIComponent(item.title)}`, label: t(lang, 'apply') };
  return null;
}

export async function Cards({ items }: { items: Item[] }) {
  const { lang, lp } = await i18n();
  return (
    <ul className="cards">
      {items.map((item) => {
        const m = meta(item, lang);
        const a = action(item, lang, lp);
        const amenities = lines(item.fields.amenities);
        return (
          <li key={item.id} className="card">
            {item.image && <img src={item.image} alt="" loading="lazy" />}
            <h3><Link href={lp(`/${item.section}/${item.slug}`)}>{item.title}</Link></h3>
            {m && <p className="meta">{m}</p>}
            {item.summary && <p>{item.summary}</p>}
            {amenities.length > 0 && <ul className="amenities">{amenities.map((x) => <li key={x}>{x}</li>)}</ul>}
            {a && <p><a className="button" href={a.href}>{a.label}</a></p>}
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
          {full ? <div className="body-html" dangerouslySetInnerHTML={{ __html: m.bodyHtml }} /> : m.summary && <p>{m.summary}</p>}
          {m.fields.file && m.fields.file !== '#' && <p><a className="pdf" href={m.fields.file}>{t(lang, 'pdf')}</a></p>}
        </li>
      ))}
    </ul>
  );
}
