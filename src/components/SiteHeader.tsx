import Link from 'next/link';
import { LANG_NAMES, languages, localPath, t } from '@/lib/i18n';
import { currentLang, currentPath } from '@/lib/lang';
import type { Section } from '@/lib/types';

export async function SiteHeader({ name, sections }: { name: string; sections: Section[] }) {
  const lang = await currentLang();
  const path = await currentPath();
  const langs = languages();
  const lp = (p: string) => localPath(lang, p, langs);
  const nav = sections.filter((s) => ['locations', 'menu', 'events', 'catering', 'private-events', 'stay'].includes(s.path));
  const has = (p: string) => sections.some((s) => s.path === p);
  return (
    <header className="site-header">
      <div className="wrap">
        <Link className="brand" href={lp('/')}>{name}</Link>
        <nav aria-label={t(lang, 'mainNav')}>
          <ul>{nav.map((s) => <li key={s.path}><Link href={lp(`/${s.path}`)}>{t(lang, `section.${s.path}`)}</Link></li>)}</ul>
        </nav>
        <nav className="actions" aria-label={t(lang, 'quickLinks')}>
          <Link className="button" href={lp('/reservations')}>{t(lang, 'booking')}</Link>
          {has('gift-cards') && <Link className="button button-alt" href={lp('/gift-cards')}>{t(lang, 'vouchers')}</Link>}
        </nav>
        {langs.length > 1 && (
          <nav className="lang-switch" aria-label={t(lang, 'language')}>
            <ul>
              {langs.map((l) => (
                <li key={l}>
                  {l === lang
                    ? <span aria-current="true" lang={l}>{l.toUpperCase()}</span>
                    : <a href={localPath(l, path, langs)} hrefLang={l} lang={l} title={LANG_NAMES[l]}>{l.toUpperCase()}</a>}
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
