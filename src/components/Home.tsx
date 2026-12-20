import Link from 'next/link';
import { Booking } from './Booking';
import { Cards } from './Cards';
import { JsonLd, organization } from './JsonLd';
import { hasRewards, Rewards } from './Extras';
import { siteConfig } from '@/lib/config';
import { listOf, upcoming, venues } from '@/lib/content';
import { t } from '@/lib/i18n';
import { i18n } from '@/lib/lang';
import { absUrl } from '@/lib/seo';
import type { Section } from '@/lib/types';

export async function Home({ name, tagline }: { name: string; tagline: string; sections?: Section[] }) {
  const { lang, lp } = await i18n();
  const [list, vouchers, catering, spaces, apartments, events] = await Promise.all([
    venues(lang), listOf('gift-cards', lang), listOf('catering', lang), listOf('private-events', lang), listOf('stay', lang), listOf('events', lang),
  ]);
  const order = list.find((v) => /^https:\/\//.test(v.fields.order_online ?? ''));
  const soon = upcoming(events).slice(0, 3);
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', ...organization({ url: (p) => absUrl(lang, p), siteName: name, lang, venues: list }) }} />
      <section className="hero">
        <div className="wrap">
          <h1>{name}</h1>
          <p>{tagline}</p>
          <p className="hero-actions">
            {order && <a className="button" href={order.fields.order_online} rel="noopener">{t(lang, 'orderOnline')}</a>}
            <Link className={order ? 'button button-alt' : 'button'} href="#reservations">{t(lang, 'bookTable')}</Link>
            {vouchers.length > 0 && <Link className="button button-alt" href="#gift-cards">{t(lang, 'vouchers')}</Link>}
          </p>
        </div>
      </section>
      <section className="block"><div className="wrap"><h2>{t(lang, 'venues')}</h2><Cards items={list} /></div></section>
      {soon.length > 0 && <section className="block"><div className="wrap"><h2><Link href={lp('/events')}>{t(lang, 'comingUp')}</Link></h2><Cards items={soon} /></div></section>}
      <section className="block">
        <div className="wrap side-by-side">
          <Booking />
          {vouchers.length > 0 && <div id="gift-cards"><h2>{t(lang, 'vouchers')}</h2><Cards items={vouchers} /></div>}
        </div>
      </section>
      {catering.length > 0 && <section className="block" id="catering"><div className="wrap"><h2><Link href={lp('/catering')}>{t(lang, 'section.catering')}</Link></h2><Cards items={catering} /></div></section>}
      {spaces.length > 0 && <section className="block"><div className="wrap"><h2>{t(lang, 'rental')}</h2><Cards items={spaces} /></div></section>}
      {hasRewards() && <section className="block" id="rewards"><div className="wrap"><h2>{siteConfig().loyalty.name || t(lang, 'rewards')}</h2><Rewards /></div></section>}
      {apartments.length > 0 && <section className="block"><div className="wrap"><h2>{t(lang, 'stay')}</h2><Cards items={apartments} /></div></section>}
    </>
  );
}
