import Link from 'next/link';
import { lines, plural } from '@/lib/format';
import type { Item } from '@/lib/types';

/** One line under a card title: what guests most need to know. */
export function meta(item: Item): string {
  const f = item.fields;
  switch (item.section) {
    case 'podniky': return f.tagline ?? '';
    case 'poukazy': return [f.price, f.validity].filter(Boolean).join(' · ');
    case 'pronajem': return [
      f.capacity_seated && plural(+f.capacity_seated, 'místo k sezení', 'místa k sezení', 'míst k sezení'),
      f.capacity_standing && plural(+f.capacity_standing, 'místo ve stoje', 'místa ve stoje', 'míst ve stoje'),
    ].filter(Boolean).join(' · ');
    case 'apartmany': return [f.guests && `až ${plural(+f.guests, 'host', 'hosté', 'hostů')}`, f.price && `${f.price} za noc`].filter(Boolean).join(' · ');
    default: return '';
  }
}

function action(item: Item): { href: string; label: string } | null {
  const f = item.fields;
  if (item.section === 'poukazy') return f.buy_url ? { href: f.buy_url, label: 'Koupit poukaz' } : { href: `/rezervace?type=voucher&item=${encodeURIComponent(item.id)}`, label: 'Objednat poukaz' };
  if (item.section === 'pronajem') return { href: `/rezervace?type=rental&item=${encodeURIComponent(item.id)}`, label: 'Zeptat se na termín' };
  if (item.section === 'apartmany') return f.booking_url ? { href: f.booking_url, label: 'Rezervovat' } : { href: `/rezervace?type=apartment&item=${encodeURIComponent(item.id)}`, label: 'Ověřit volný termín' };
  return null;
}

export function Cards({ items }: { items: Item[] }) {
  return (
    <ul className="cards">
      {items.map((item) => {
        const m = meta(item);
        const a = action(item);
        const amenities = lines(item.fields.amenities);
        return (
          <li key={item.id} className="card">
            {item.image && <img src={item.image} alt="" loading="lazy" />}
            <h3><Link href={`/${item.section}/${item.slug}`}>{item.title}</Link></h3>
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

export function MenuList({ menus, full = false }: { menus: Item[]; full?: boolean }) {
  return (
    <ul className="menus">
      {menus.map((m) => (
        <li key={m.id}>
          <h3><Link href={`/menu/${m.slug}`}>{m.title}</Link></h3>
          {full ? <div className="body-html" dangerouslySetInnerHTML={{ __html: m.bodyHtml }} /> : m.summary && <p>{m.summary}</p>}
          {m.fields.file && m.fields.file !== '#' && <p><a className="pdf" href={m.fields.file}>Stáhnout PDF</a></p>}
        </li>
      ))}
    </ul>
  );
}
