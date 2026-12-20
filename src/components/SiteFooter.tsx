import Link from 'next/link';
import { siteConfig } from '@/lib/config';
import { venues } from '@/lib/content';
import { lines } from '@/lib/format';
import { t } from '@/lib/i18n';
import { i18n } from '@/lib/lang';
import { Newsletter } from './Newsletter';

export async function SiteFooter({ name }: { name: string }) {
  const { lang, lp } = await i18n();
  const list = await venues(lang);
  const c = siteConfig();
  const jobs = c.sections.some((s) => s.path === 'jobs');
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        {list.map((v) => (
          <div key={v.id}>
            <strong><Link href={lp(`/locations/${v.slug}`)}>{v.title}</Link></strong>
            {lines(v.fields.address).map((l) => <p key={l}>{l}</p>)}
            {v.fields.phone && <p><a href={`tel:${v.fields.phone.replace(/[^\d+]/g, '')}`}>{v.fields.phone}</a></p>}
          </div>
        ))}
        <div>
          <strong>{name}</strong>
          {jobs && <p><Link href={lp('/jobs')}>{t(lang, 'jobs')}</Link></p>}
          <p><Link href="/designs">{t(lang, 'designs')}</Link></p>
        </div>
        {c.newsletter && <Newsletter lang={lang} />}
      </div>
    </footer>
  );
}
