import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Cards, MenuList } from '@/components/Cards';
import { FaqList, faqJsonLd, PressList, pressOrder } from '@/components/Guests';
import { JsonLd } from '@/components/JsonLd';
import { siteConfig } from '@/lib/config';
import { currentMenus, openJobs, upcoming } from '@/lib/content';
import { t } from '@/lib/i18n';
import { currentLang, i18n } from '@/lib/lang';
import { todayIn } from '@/lib/request';
import { pageMeta } from '@/lib/seo';
import { createSource, TIME_ZONE } from '@/lib/source';

export const revalidate = 300;

type Props = { params: Promise<{ section: string }> };

const find = (p: string) => siteConfig().sections.find((s) => s.path === p && s.listed !== false);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = find((await params).section);
  const lang = await currentLang();
  return s ? pageMeta(`/${s.path}`, t(lang, `section.${s.path}`), t(lang, `intro.${s.path}`)) : {};
}

export default async function SectionPage({ params }: Props) {
  const s = find((await params).section);
  if (!s) notFound();
  const { lang, lp } = await i18n();
  const raw = s.path === 'menu' ? await currentMenus(undefined, new Date(), lang) : await createSource().list(s, lang);
  const items = s.path === 'events' ? upcoming(raw) : s.path === 'jobs' ? openJobs(raw, todayIn(TIME_ZONE)) : raw;
  return (
    <div className="wrap">
      <header className="page-head">
        <nav className="breadcrumb" aria-label={t(lang, 'breadcrumb')}><Link href={lp('/')}>{t(lang, 'home')}</Link></nav>
        <h1>{t(lang, `section.${s.path}`)}</h1>
        <p className="lead">{t(lang, `intro.${s.path}`)}</p>
      </header>
      {s.path === 'faq' && items.length > 0 && <JsonLd data={faqJsonLd(items)} />}
      <div className="block-tight">{!items.length ? <p>{t(lang, 'nothingYet')}</p>
        : s.path === 'menu' ? <MenuList menus={items} />
          : s.path === 'faq' ? <FaqList items={items} />
            : s.path === 'press' ? <PressList items={pressOrder(items)} lang={lang} />
              : <Cards items={items} />}</div>
    </div>
  );
}
