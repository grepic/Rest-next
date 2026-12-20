import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Booking } from '@/components/Booking';
import { Cards, MenuList } from '@/components/Cards';
import { JsonLd, jsonLd } from '@/components/JsonLd';
import { Notices } from '@/components/Notices';
import { hasOrdering, Ordering } from '@/components/Ordering';
import { hasRewards, Rewards, Reviews } from '@/components/Extras';
import { reviewLinks } from '@/lib/reviews';
import { VenueInfo } from '@/components/VenueInfo';
import { Embed } from '@/components/Embed';
import { openLabel, OpenNow } from '@/components/OpenNow';
import { embedService } from '@/lib/embed';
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
  const v = await createSource().get(section('locations'), slug, await currentLang());
  return v ? pageMeta(`/locations/${v.slug}`, v.title, v.fields.tagline || v.summary, v.image) : {};
}

/** Every venue page has the same sections in the same order. */
export default async function VenuePage({ params }: Props) {
  const { lang, lp } = await i18n();
  const source = createSource();
  const venue = await source.get(section('locations'), (await params).slug, lang);
  if (!venue) notFound();
  const mine = async (p: string) => forVenue(await listOf(p, lang), venue);
  const [menus, vouchers, catering, spaces, apartments, events, notices, quotes, all, team, faq, press] = await Promise.all([
    currentMenus(venue, new Date(), lang), mine('gift-cards'), mine('catering'), mine('private-events'), mine('stay'), mine('events'), mine('notices'), mine('reviews'), venues(lang),
    mine('team').then((l) => l.filter((p) => p.fields.venue === venue.id)), mine('faq'), mine('press'),
  ]);
  const hasReviews = quotes.some((q) => q.fields.consent === '1') || reviewLinks(venue.fields).length > 0;
  const today = todayIn(TIME_ZONE);
  const special = noticesOn(notices, today, true);
  const soon = upcoming(events).slice(0, 4);
  const daily = menus.filter((m) => m.fields.kind === 'daily');
  const others = all.filter((v) => v.id !== venue.id);
  const ordering = hasOrdering(venue) || !!embedService(venue.fields.order_embed);
  const open = openLabel(venue, noticesOn(notices, today), new Date(), TIME_ZONE, lang, siteConfig().market === 'us');
  const bookingEmbed = embedService(venue.fields.booking_embed);
  const sections: Array<[string, string, React.ReactNode]> = [
    ['info', t(lang, 'whereToFind'), <VenueInfo key="i" venue={venue} />],
    ['holiday-hours', t(lang, 'holidayHours'), special.length ? <Notices notices={special} /> : null],
    ['today', t(lang, 'todayMenu'), daily.length ? <MenuList menus={daily} full /> : null],
    ['menu', t(lang, 'menu'), <MenuList key="m" menus={menus.filter((m) => m.fields.kind !== 'daily')} />],
    ['order', t(lang, 'delivery'), ordering ? <Ordering venue={venue} /> : null],
    ['reservations', bookingEmbed || isSafeUrl(venue.fields.booking_url) ? t(lang, 'booking') : '', bookingEmbed
      ? <Embed url={venue.fields.booking_embed} title={t(lang, 'booking')} lang={lang} />
      : isSafeUrl(venue.fields.booking_url)
        ? <p><a className="button" href={venue.fields.booking_url} rel="noopener">{t(lang, 'bookOnline')}</a></p>
        : <Booking key="b" venue={venue} />],
    ['events', t(lang, 'comingUp'), soon.length ? <Cards items={soon} /> : null],
    ['gift-cards', t(lang, 'vouchers'), vouchers.length ? <Cards items={vouchers} /> : null],
    ['catering', t(lang, 'section.catering'), catering.length ? <Cards items={catering} /> : null],
    ['private-events', t(lang, 'rental'), spaces.length ? <Cards items={spaces} /> : null],
    ['stay', t(lang, 'stay'), apartments.length ? <Cards items={apartments} /> : null],
    ['team', t(lang, 'meetTeam'), team.length ? <Cards items={team} /> : null],
    ['faq', t(lang, 'goodToKnow'), faq.length ? <div className="faq">{faq.map((q) => <details key={q.id}><summary>{q.title}</summary><div className="body-html" dangerouslySetInnerHTML={{ __html: q.bodyHtml || `<p>${q.summary.replace(/</g, '&lt;')}</p>` }} /></details>)}</div> : null],
    ['reviews', t(lang, 'reviews'), hasReviews ? <Reviews quotes={quotes} venue={venue} /> : null],
    ['rewards', siteConfig().loyalty.name || t(lang, 'rewards'), hasRewards() ? <Rewards /> : null],
    ['more', t(lang, 'otherVenues'), others.length ? <Cards items={others} /> : null],
  ];
  const ld = jsonLd(venue, section('locations'), { url: (p) => absUrl(lang, p), siteName: siteConfig().name, lang, notices: special, press });
  return (
    <div className="wrap">
      <JsonLd data={ld} />
      <header className="page-head">
        <nav className="breadcrumb" aria-label={t(lang, 'breadcrumb')}><Link href={lp('/')}>{t(lang, 'home')}</Link> / <Link href={lp('/locations')}>{t(lang, 'venuesShort')}</Link></nav>
        <h1>{venue.title}</h1>
        {venue.fields.tagline && <p className="lead">{venue.fields.tagline}</p>}
        <OpenNow label={open} />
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
