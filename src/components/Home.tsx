import Link from 'next/link';
import { Booking } from './Booking';
import { Cards } from './Cards';
import { JsonLd, organization } from './JsonLd';
import { listOf, upcoming, venues } from '@/lib/content';
import { t } from '@/lib/i18n';
import { i18n } from '@/lib/lang';
import { absUrl } from '@/lib/seo';
import type { Section } from '@/lib/types';

export async function Home({ name, tagline }: { name: string; tagline: string; sections?: Section[] }) {
  const { lang, lp } = await i18n();
  const [list, vouchers, spaces, apartments, events] = await Promise.all([
    venues(lang), listOf('poukazy', lang), listOf('pronajem', lang), listOf('apartmany', lang), listOf('akce', lang),
  ]);
  const soon = upcoming(events).slice(0, 3);
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', ...organization({ url: (p) => absUrl(lang, p), siteName: name, lang, venues: list }) }} />
      <section className="hero">
        <div className="wrap">
          <h1>{name}</h1>
          <p>{tagline}</p>
          <p className="hero-actions">
            <Link className="button" href="#rezervace">{t(lang, 'bookTable')}</Link>
            {vouchers.length > 0 && <Link className="button button-alt" href="#poukazy">{t(lang, 'vouchers')}</Link>}
          </p>
        </div>
      </section>
      <section className="block"><div className="wrap"><h2>{t(lang, 'venues')}</h2><Cards items={list} /></div></section>
      {soon.length > 0 && <section className="block"><div className="wrap"><h2><Link href={lp('/akce')}>{t(lang, 'comingUp')}</Link></h2><Cards items={soon} /></div></section>}
      <section className="block">
        <div className="wrap side-by-side">
          <Booking />
          {vouchers.length > 0 && <div id="poukazy"><h2>{t(lang, 'vouchers')}</h2><Cards items={vouchers} /></div>}
        </div>
      </section>
      {spaces.length > 0 && <section className="block"><div className="wrap"><h2>{t(lang, 'rental')}</h2><Cards items={spaces} /></div></section>}
      {apartments.length > 0 && <section className="block"><div className="wrap"><h2>{t(lang, 'stay')}</h2><Cards items={apartments} /></div></section>}
    </>
  );
}
