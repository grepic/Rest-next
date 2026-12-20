import Link from 'next/link';
import { siteConfig } from '@/lib/config';
import { venues } from '@/lib/content';
import { lines } from '@/lib/format';
import { t } from '@/lib/i18n';
import { i18n } from '@/lib/lang';
import { Newsletter } from './Newsletter';
import { Brand } from './SiteHeader';

export async function SiteFooter({ name }: { name: string }) {
  const { lang, lp } = await i18n();
  const list = await venues(lang);
  const c = siteConfig();
  const jobs = c.sections.some((s) => s.path === 'jobs');
  const order = list.find((v) => /^https:\/\//.test(v.fields.order_online ?? ''))?.fields.order_online;
  const explore = c.sections.filter((s) => ['menu', 'events', 'catering', 'private-events', 'gift-cards', 'stay'].includes(s.path));
  return (
    <footer className="k-footer site-footer">
      <div className="k-wrap k-footer-grid footer-grid">
        <div>
          <Brand name={name} href={lp('/')} />
          {list.slice(0, 2).map((v) => (
            <address key={v.id}>
              <strong><Link href={lp(`/locations/${v.slug}`)}>{v.title}</Link></strong><br />
              {lines(v.fields.address).map((l) => <span key={l}>{l}<br /></span>)}
              {v.fields.phone && <a href={`tel:${v.fields.phone.replace(/[^\d+]/g, '')}`}>{v.fields.phone}</a>}
            </address>
          ))}
        </div>
        <nav aria-labelledby="f-explore">
          <h2 id="f-explore">{t(lang, 'k.visit')}</h2>
          <ul>
            {explore.map((s) => <li key={s.path}><Link href={lp(`/${s.path}`)}>{t(lang, `section.${s.path}`)}</Link></li>)}
            <li><Link href={lp('/reservations')}>{t(lang, 'booking')}</Link></li>
          </ul>
        </nav>
        <nav aria-labelledby="f-more">
          <h2 id="f-more">{name}</h2>
          <ul>
            {list.length > 2 && list.slice(2).map((v) => <li key={v.id}><Link href={lp(`/locations/${v.slug}`)}>{v.title}</Link></li>)}
            {jobs && <li><Link href={lp('/jobs')}>{t(lang, 'jobs')}</Link></li>}
            <li><Link href="/designs">{t(lang, 'designs')}</Link></li>
          </ul>
        </nav>
        <div>{c.newsletter && <Newsletter lang={lang} />}</div>
      </div>
      <div className="k-footer-bottom"><div className="k-wrap"><p>© {new Date().getFullYear()} {name}</p></div></div>
    </footer>
  );
}

/** Book and order buttons that stay at the bottom of the screen on phones. */
export async function OrderBar() {
  const { lang, lp } = await i18n();
  const order = (await venues(lang)).find((v) => /^https:\/\//.test(v.fields.order_online ?? ''))?.fields.order_online;
  return (
    <div className="k-order-bar">
      <Link className={`k-btn${order ? ' k-btn-ghost' : ''}`} href={lp('/reservations')}>{t(lang, 'booking')}</Link>
      {order && <a className="k-btn" href={order} rel="noopener">{t(lang, 'k.order')}</a>}
    </div>
  );
}
