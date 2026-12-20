import Link from 'next/link';
import { Booking } from './Booking';
import { Cards } from './Cards';
import { JsonLd, organization } from './JsonLd';
import { hasRewards, Rewards } from './Extras';
import { siteConfig, type Theme } from '@/lib/config';
import { listOf, upcoming, venues } from '@/lib/content';
import { lines } from '@/lib/format';
import { t, type Lang } from '@/lib/i18n';
import { i18n } from '@/lib/lang';
import { absUrl } from '@/lib/seo';
import type { Item, Section } from '@/lib/types';

/** Calm and Fresh show the picture beside the text; Bistro and Night across the whole hero. */
const LAYOUT: Record<Theme, 'split' | 'full'> = { calm: 'split', bistro: 'full', night: 'full', fresh: 'split' };

function Head({ title, intro, href, more }: { title: string; intro?: string; href?: string; more?: string }) {
  return (
    <div className="k-head">
      <div><h2>{title}</h2>{intro && <p>{intro}</p>}</div>
      {href && more && <Link className="k-more" href={href}>{more}</Link>}
    </div>
  );
}

/** A few dishes with price, as cards that link to the menu. */
function Signature({ dishes, lang, lp }: { dishes: Item[]; lang: Lang; lp: (p: string) => string }) {
  if (!dishes.length) return null;
  return (
    <section className="k-section k-section-alt" aria-labelledby="h-signature">
      <div className="k-wrap">
        <div className="k-head">
          <div><h2 id="h-signature">{t(lang, 'k.signature')}</h2><p>{t(lang, 'k.signatureText')}</p></div>
          <Link className="k-more" href={lp('/menu')}>{t(lang, 'k.fullMenu')}</Link>
        </div>
        <ul className="k-cards">
          {dishes.map((d) => (
            <li key={d.id} className="k-card k-dish">
              <div className="k-media">
                {/* eslint-disable-next-line @next/next/no-img-element -- CMS images come from any host */}
                {d.image && <img src={d.image} alt="" loading="lazy" />}
              </div>
              <div className="k-card-body">
                <h3><Link href={lp('/menu')}>{d.title}</Link></h3>
                {d.summary && <p>{d.summary}</p>}
                {d.fields.price && <p className="k-meta k-price">{d.fields.price}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function Home({ theme = 'calm', name, tagline }: { theme?: Theme; name: string; tagline: string; sections?: Section[] }) {
  const { lang, lp } = await i18n();
  const [list, vouchers, catering, spaces, apartments, events, dishes, menus] = await Promise.all([
    venues(lang), listOf('gift-cards', lang), listOf('catering', lang), listOf('private-events', lang), listOf('stay', lang),
    listOf('events', lang), listOf('dishes', lang), listOf('menu', lang),
  ]);
  const order = list.find((v) => /^https:\/\//.test(v.fields.order_online ?? ''));
  const soon = upcoming(events).slice(0, 3);
  const first = list[0];
  const words = [...menus.map((m) => m.title), ...list.map((v) => v.title)].slice(0, 6);
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', ...organization({ url: (p) => absUrl(lang, p), siteName: name, lang, venues: list }) }} />
      <section className="k-hero hero" data-layout={LAYOUT[theme]}>
        <div className="k-hero-art" aria-hidden="true" />
        <div className="k-wrap k-hero-inner">
          <div className="k-hero-text">
            {first?.fields.tagline && <p className="k-eyebrow">{first.fields.tagline}</p>}
            <h1>{name}</h1>
            <p className="k-lead">{tagline}</p>
            <p className="k-actions hero-actions">
              <Link className="k-btn button" href={lp('/reservations')}>{t(lang, 'bookTable')}</Link>
              {order && <a className="k-btn k-btn-ghost button button-alt" href={order.fields.order_online} rel="noopener">{t(lang, 'orderOnline')}</a>}
              {!order && <Link className="k-btn k-btn-ghost button button-alt" href={lp('/menu')}>{t(lang, 'k.fullMenu')}</Link>}
            </p>
            {first && (
              <ul className="k-facts">
                {lines(first.fields.address).slice(0, 1).map((l) => <li key={l}>{l}</li>)}
                {first.fields.phone && <li><a href={`tel:${first.fields.phone.replace(/[^\d+]/g, '')}`}>{first.fields.phone}</a></li>}
              </ul>
            )}
          </div>
        </div>
      </section>
      {words.length > 1 && (
        <div className="k-marquee" aria-hidden="true">
          <span>{words.join('  ·  ')}  ·  </span><span>{words.join('  ·  ')}  ·  </span>
        </div>
      )}
      <Signature dishes={dishes.filter((d) => d.fields.price).slice(0, theme === 'fresh' ? 6 : 3)} lang={lang} lp={lp} />
      <section className="k-section"><div className="k-wrap"><Head title={t(lang, 'venues')} href={lp('/locations')} more={t(lang, 'section.locations')} /><Cards items={list} /></div></section>
      {soon.length > 0 && <section className="k-section k-section-alt"><div className="k-wrap"><Head title={t(lang, 'comingUp')} href={lp('/events')} more={t(lang, 'k.allEvents')} /><Cards items={soon} /></div></section>}
      {(catering.length > 0 || spaces.length > 0) && (
        <section className="k-section">
          <div className="k-wrap k-split">
            <div className="k-split-art" aria-hidden="true" />
            <div>
              <h2>{t(lang, 'k.privateTitle')}</h2>
              <p className="k-lead">{t(lang, 'k.privateText')}</p>
              <p className="k-actions">
                {spaces.length > 0 && <Link className="k-btn" href={lp('/private-events')}>{t(lang, 'k.plan')}</Link>}
                {catering.length > 0 && <Link className="k-btn k-btn-ghost" href={lp('/catering')}>{t(lang, 'section.catering')}</Link>}
              </p>
            </div>
          </div>
        </section>
      )}
      <section className="k-section k-section-alt" id="reservations">
        <div className="k-wrap side-by-side">
          <Booking />
          {vouchers.length > 0 && <div id="gift-cards"><h2>{t(lang, 'vouchers')}</h2><Cards items={vouchers} /></div>}
        </div>
      </section>
      {hasRewards() && <section className="k-section" id="rewards"><div className="k-wrap"><h2>{siteConfig().loyalty.name || t(lang, 'rewards')}</h2><Rewards /></div></section>}
      {apartments.length > 0 && <section className="k-section"><div className="k-wrap"><Head title={t(lang, 'stay')} /><Cards items={apartments} /></div></section>}
    </>
  );
}
