import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { meta } from '@/components/Cards';
import { JsonLd, jsonLd } from '@/components/JsonLd';
import { siteConfig } from '@/lib/config';
import { czDate, isSafeUrl, lines } from '@/lib/format';
import { createSource } from '@/lib/source';

export const revalidate = 300;

type Props = { params: Promise<{ section: string; slug: string }> };

async function load(params: Props['params']) {
  const { section: path, slug } = await params;
  const s = siteConfig().sections.find((x) => x.path === path);
  if (!s) return null;
  const item = await createSource().get(s, decodeURIComponent(slug));
  return item ? { s, item } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await load(params);
  return f ? { title: f.item.title, description: f.item.summary } : {};
}

export default async function DetailPage({ params }: Props) {
  const found = await load(params);
  if (!found) notFound();
  const { s, item } = found;
  const f = item.fields;
  const cta =
    s.path === 'poukazy' ? (isSafeUrl(f.buy_url) ? [f.buy_url, 'Koupit poukaz'] : [`/rezervace?type=voucher&item=${encodeURIComponent(item.id)}`, 'Objednat poukaz'])
    : s.path === 'pronajem' ? [`/rezervace?type=rental&item=${encodeURIComponent(item.id)}`, 'Zeptat se na termín']
    : s.path === 'apartmany' ? (isSafeUrl(f.booking_url) ? [f.booking_url, 'Rezervovat'] : [`/rezervace?type=apartment&item=${encodeURIComponent(item.id)}`, 'Ověřit volný termín'])
    : null;
  const amenities = lines(f.amenities);
  return (
    <div className="wrap">
      <JsonLd data={jsonLd(item, s, `${process.env.REST_SITE_URL ?? ''}/${s.path}/${item.slug}`)} />
      <header className="page-head">
        <nav className="breadcrumb" aria-label="Drobečková navigace"><Link href="/">Úvod</Link> / <Link href={`/${s.path}`}>{s.label}</Link></nav>
        <h1>{item.title}</h1>
        {meta(item) && <p className="lead">{meta(item)}</p>}
        {s.path === 'menu' && (f.valid_from || f.valid_to) && <p className="meta">Platí {f.valid_from && `od ${czDate(f.valid_from)}`} {f.valid_to && `do ${czDate(f.valid_to)}`}</p>}
      </header>
      <div className="detail">
        <div>
          <div className="body-html" dangerouslySetInnerHTML={{ __html: item.bodyHtml || `<p>${item.summary}</p>` }} />
          {amenities.length > 0 && <><h2>Vybavení</h2><ul className="amenities">{amenities.map((a) => <li key={a}>{a}</li>)}</ul></>}
          {isSafeUrl(f.file) && f.file !== '#' && <p><a className="pdf" href={f.file}>Stáhnout PDF</a></p>}
        </div>
        {cta && <aside><a className="button" href={cta[0]}>{cta[1]}</a></aside>}
      </div>
    </div>
  );
}
