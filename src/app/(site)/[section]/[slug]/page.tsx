import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { action, meta } from '@/components/Cards';
import { Dishes } from '@/components/Dishes';
import { JsonLd, jsonLd } from '@/components/JsonLd';
import { siteConfig } from '@/lib/config';
import { listOf, venues } from '@/lib/content';
import { dayDate, isSafeUrl, lines } from '@/lib/format';
import { LOCALES, t } from '@/lib/i18n';
import { currentLang, i18n } from '@/lib/lang';
import { absUrl, breadcrumbLd, itemDescription, pageMeta } from '@/lib/seo';
import { createSource } from '@/lib/source';

export const revalidate = 300;

type Props = { params: Promise<{ section: string; slug: string }> };

async function load(params: Props['params']) {
  const { section: path, slug } = await params;
  const s = siteConfig().sections.find((x) => x.path === path && x.listed !== false);
  if (!s) return null;
  const item = await createSource().get(s, decodeURIComponent(slug), await currentLang());
  return item ? { s, item } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await load(params);
  if (!f) return {};
  const lang = await currentLang();
  return pageMeta(`/${f.s.path}/${f.item.slug}`, f.item.title, itemDescription(f.item.summary, f.item.bodyHtml), f.item.image, {
    label: t(lang, `section.${f.s.path}`),
  });
}

export default async function DetailPage({ params }: Props) {
  const found = await load(params);
  if (!found) notFound();
  const { lang, lp } = await i18n();
  const { s, item } = found;
  const f = item.fields;
  const [dishes, venueList] = await Promise.all([s.path === 'menu' ? listOf('dishes', lang) : [], ['events', 'jobs', 'team'].includes(s.path) ? venues(lang) : []]);
  const cta = action(item, lang, lp);
  const amenities = lines(f.amenities);
  const m = meta(item, lang);
  const ld = jsonLd(item, s, { url: (p) => absUrl(lang, p), siteName: siteConfig().name, lang, dishes, venues: venueList });
  return (
    <div className="wrap">
      <JsonLd data={ld} />
      <JsonLd data={breadcrumbLd([[t(lang, 'home'), absUrl(lang, '/')], [t(lang, `section.${s.path}`), absUrl(lang, `/${s.path}`)], [item.title, absUrl(lang, `/${s.path}/${item.slug}`)]])} />
      <header className="page-head">
        <nav className="breadcrumb" aria-label={t(lang, 'breadcrumb')}><Link href={lp('/')}>{t(lang, 'home')}</Link> / <Link href={lp(`/${s.path}`)}>{t(lang, `section.${s.path}`)}</Link></nav>
        <h1>{item.title}</h1>
        {m && <p className="lead">{m}</p>}
        {s.path === 'menu' && (f.valid_from || f.valid_to) && <p className="meta">{t(lang, 'valid')} {f.valid_from && `${t(lang, 'from')} ${dayDate(f.valid_from, LOCALES[lang])}`} {f.valid_to && `${t(lang, 'to')} ${dayDate(f.valid_to, LOCALES[lang])}`}</p>}
      </header>
      <div className="detail">
        <div>
          {s.path === 'menu' && <Dishes menu={item} dishes={dishes} />}
          {(item.bodyHtml || item.summary) && <div className="body-html" dangerouslySetInnerHTML={{ __html: item.bodyHtml || `<p>${item.summary.replace(/</g, '&lt;')}</p>` }} />}
          {amenities.length > 0 && <><h2>{t(lang, 'amenities')}</h2><ul className="amenities">{amenities.map((a) => <li key={a}>{a}</li>)}</ul></>}
          {isSafeUrl(f.file) && f.file !== '#' && <p><a className="pdf" href={f.file}>{t(lang, 'pdf')}</a></p>}
        </div>
        {cta && <aside><a className="button" href={cta.href}>{cta.label}</a></aside>}
      </div>
    </div>
  );
}
