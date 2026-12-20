import Link from 'next/link';
import { venues } from '@/lib/content';
import { lines } from '@/lib/format';
import { LANG_NAMES, languages, localPath, t } from '@/lib/i18n';
import { currentLang, currentPath } from '@/lib/lang';
import type { Section } from '@/lib/types';

export function Brand({ name, href }: { name: string; href: string }) {
  return (
    <Link className="k-brand brand" href={href}>
      <span className="k-emblem" aria-hidden="true">{name.replace(/^the\s+/i, '').charAt(0)}</span>
      <span><strong>{name}</strong></span>
    </Link>
  );
}

/** Address and phone of the first location, then brand, menu and the two buttons guests use most. */
export async function SiteHeader({ name, sections }: { name: string; sections: Section[] }) {
  const lang = await currentLang();
  const path = await currentPath();
  const langs = languages();
  const lp = (p: string) => localPath(lang, p, langs);
  const nav = sections.filter((s) => ['locations', 'menu', 'events', 'catering', 'private-events', 'stay'].includes(s.path));
  const has = (p: string) => sections.some((s) => s.path === p);
  const [first] = await venues(lang);
  const order = first?.fields.order_online && /^https:\/\//.test(first.fields.order_online) ? first.fields.order_online : '';
  return (
    <>
      <div className="k-util">
        <div className="k-wrap">
          <p>{first ? [lines(first.fields.address)[0], first.fields.phone].filter(Boolean).join(' · ') : name}</p>
          <ul>
            {has('gift-cards') && <li><Link href={lp('/gift-cards')}>{t(lang, 'vouchers')}</Link></li>}
            {has('jobs') && <li><Link href={lp('/jobs')}>{t(lang, 'jobs')}</Link></li>}
            {langs.length > 1 && langs.map((l) => (
              <li key={l}>
                {l === lang
                  ? <span aria-current="true" lang={l}>{l.toUpperCase()}</span>
                  : <a href={localPath(l, path, langs)} hrefLang={l} lang={l} title={LANG_NAMES[l]}>{l.toUpperCase()}</a>}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <header className="k-header site-header">
        <div className="k-wrap">
          <Brand name={name} href={lp('/')} />
          <nav className="k-nav" aria-label={t(lang, 'mainNav')}>
            <ul>{nav.map((s) => <li key={s.path}><Link href={lp(`/${s.path}`)} aria-current={path.startsWith(`/${s.path}`) ? 'page' : undefined}>{t(lang, `section.${s.path}`)}</Link></li>)}</ul>
          </nav>
          <div className="k-actions">
            <Link className={`k-btn${order ? ' k-btn-ghost' : ''}`} href={lp('/reservations')}>{t(lang, 'booking')}</Link>
            {order && <a className="k-btn" href={order} rel="noopener">{t(lang, 'k.order')}</a>}
          </div>
        </div>
      </header>
    </>
  );
}
