import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Booking } from '@/components/Booking';
import { Cards, MenuList } from '@/components/Cards';
import { JsonLd, jsonLd } from '@/components/JsonLd';
import { VenueInfo } from '@/components/VenueInfo';
import { siteConfig } from '@/lib/config';
import { currentMenus, forVenue, venues } from '@/lib/content';
import { section, sectionByPath } from '@/lib/sections';
import { createSource } from '@/lib/source';

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = await createSource().get(section('podniky'), (await params).slug);
  return v ? { title: v.title, description: v.fields.tagline || v.summary } : {};
}

/** Every venue page has the same sections in the same order. */
export default async function VenuePage({ params }: Props) {
  const source = createSource();
  const venue = await source.get(section('podniky'), (await params).slug);
  if (!venue) notFound();
  const on = (p: string) => siteConfig().sections.some((s) => s.path === p);
  const load = async (p: string) => (on(p) ? forVenue(await source.list(sectionByPath(p)!), venue) : []);
  const [menus, vouchers, spaces, apartments, all] = await Promise.all([
    currentMenus(venue), load('poukazy'), load('pronajem'), load('apartmany'), venues(),
  ]);
  const daily = menus.filter((m) => m.fields.kind === 'daily');
  const others = all.filter((v) => v.id !== venue.id);
  const sections: Array<[string, string, React.ReactNode]> = [
    ['info', 'Kde nás najdete', <VenueInfo key="i" venue={venue} />],
    ['dnes', 'Dnešní menu', daily.length ? <MenuList menus={daily} full /> : <p className="meta">Dnešní menu tu bude brzy.</p>],
    ['menu', 'Menu', <MenuList key="m" menus={menus.filter((m) => m.fields.kind !== 'daily')} />],
    ['rezervace', '', <Booking key="b" venue={venue} />],
    ['poukazy', 'Dárkové poukazy', vouchers.length ? <Cards items={vouchers} /> : null],
    ['pronajem', 'Pronájem prostor', spaces.length ? <Cards items={spaces} /> : null],
    ['ubytovani', 'Ubytování', apartments.length ? <Cards items={apartments} /> : null],
    ['dalsi', 'Objevte i naše další podniky', others.length ? <Cards items={others} /> : null],
  ];
  return (
    <div className="wrap">
      <JsonLd data={jsonLd(venue, section('podniky'), `${process.env.REST_SITE_URL ?? ''}/podniky/${venue.slug}`)} />
      <header className="page-head">
        <nav className="breadcrumb" aria-label="Drobečková navigace"><Link href="/">Úvod</Link> / <Link href="/podniky">Podniky</Link></nav>
        <h1>{venue.title}</h1>
        {venue.fields.tagline && <p className="lead">{venue.fields.tagline}</p>}
      </header>
      {venue.bodyHtml && <div className="body-html" dangerouslySetInnerHTML={{ __html: venue.bodyHtml }} />}
      {sections.filter(([, , c]) => c).map(([id, title, content]) => (
        <section key={id} id={id} className="venue-section">
          {title && <h2>{title}</h2>}
          {content}
        </section>
      ))}
    </div>
  );
}
