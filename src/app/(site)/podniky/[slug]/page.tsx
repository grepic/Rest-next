import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Booking } from '@/components/Booking';
import { Cards, MenuList } from '@/components/Cards';
import { JsonLd, jsonLd } from '@/components/JsonLd';
import { Notices } from '@/components/Notices';
import { hasOrdering, Ordering } from '@/components/Ordering';
import { VenueInfo } from '@/components/VenueInfo';
import { siteConfig } from '@/lib/config';
import { currentMenus, forVenue, listOf, noticesOn, upcoming, venues } from '@/lib/content';
import { isSafeUrl } from '@/lib/format';
import { t } from '@/lib/i18n';
import { currentLang, i18n } from '@/lib/lang';
import { todayIn } from '@/lib/request';
import { section } from '@/lib/sections';
import { absUrl, pageMeta } from '@/lib/seo';
import { createSource, TIME_ZONE } from '@/lib/source';

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const v = await createSource().get(section('podniky'), slug, await currentLang());
  return v ? pageMeta(`/podniky/${v.slug}`, v.title, v.fields.tagline || v.summary, v.image) : {};
}

/** Every venue page has the same sections in the same order. */
export default async function VenuePage({ params }: Props) {
  const { lang, lp } = await i18n();
  const source = createSource();
  const venue = await source.get(section('podniky'), (await params).slug, lang);
  if (!venue) notFound();
  const mine = async (p: string) => forVenue(await listOf(p, lang), venue);
  const [menus, vouchers, spaces, apartments, events, notices, all] = await Promise.all([
    currentMenus(venue, new Date(), lang), mine('poukazy'), mine('pronajem'), mine('apartmany'), mine('akce'), mine('oznameni'), venues(lang),
  ]);
  const today = todayIn(TIME_ZONE);
  const special = noticesOn(notices, today, true);
  const soon = upcoming(events).slice(0, 4);
  const daily = menus.filter((m) => m.fields.kind === 'daily');
  const others = all.filter((v) => v.id !== venue.id);
  const ordering = hasOrdering(venue);
  const sections: Array<[string, string, React.ReactNode]> = [
    ['info', t(lang, 'whereToFind'), <VenueInfo key="i" venue={venue} />],
    ['svatky', t(lang, 'holidayHours'), special.length ? <Notices notices={special} /> : null],
    ['dnes', t(lang, 'todayMenu'), daily.length ? <MenuList menus={daily} full /> : <p className="meta">{t(lang, 'todayMenuSoon')}</p>],
    ['menu', t(lang, 'menu'), <MenuList key="m" menus={menus.filter((m) => m.fields.kind !== 'daily')} />],
    ['objednat', t(lang, 'delivery'), ordering ? <Ordering venue={venue} /> : null],
    ['rezervace', isSafeUrl(venue.fields.booking_url) ? t(lang, 'booking') : '', isSafeUrl(venue.fields.booking_url)
      ? <p><a className="button" href={venue.fields.booking_url} rel="noopener">{t(lang, 'bookOnline')}</a></p>
      : <Booking key="b" venue={venue} />],
    ['akce', t(lang, 'comingUp'), soon.length ? <Cards items={soon} /> : null],
    ['poukazy', t(lang, 'vouchers'), vouchers.length ? <Cards items={vouchers} /> : null],
    ['pronajem', t(lang, 'rental'), spaces.length ? <Cards items={spaces} /> : null],
    ['ubytovani', t(lang, 'stay'), apartments.length ? <Cards items={apartments} /> : null],
    ['dalsi', t(lang, 'otherVenues'), others.length ? <Cards items={others} /> : null],
  ];
  const ld = jsonLd(venue, section('podniky'), { url: (p) => absUrl(lang, p), siteName: siteConfig().name, lang, notices: special });
  return (
    <div className="wrap">
      <JsonLd data={ld} />
      <header className="page-head">
        <nav className="breadcrumb" aria-label={t(lang, 'breadcrumb')}><Link href={lp('/')}>{t(lang, 'home')}</Link> / <Link href={lp('/podniky')}>{t(lang, 'venuesShort')}</Link></nav>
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
