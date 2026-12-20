import type { Theme } from '@/lib/config';
import { noticesOn } from '@/lib/content';
import { listOf } from '@/lib/content';
import { t } from '@/lib/i18n';
import { currentLang } from '@/lib/lang';
import { todayIn } from '@/lib/request';
import { TIME_ZONE } from '@/lib/source';
import type { Section } from '@/lib/types';
import { OrderBar, SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export async function Frame({ theme, name, sections, children, before }: {
  theme: Theme; name: string; sections: Section[]; children: React.ReactNode; before?: React.ReactNode;
}) {
  const lang = await currentLang();
  const banners = noticesOn(await listOf('notices', lang), todayIn(TIME_ZONE)).filter((n) => n.fields.banner);
  return (
    <div className="theme-root k-root" data-theme={theme}>
      <a className="skip-link" href="#main">{t(lang, 'skip')}</a>
      {before}
      {banners.length > 0 && (
        <div className="site-banner" role="status"><div className="wrap">{banners.map((b) => <p key={b.id}>{b.title}</p>)}</div></div>
      )}
      <SiteHeader name={name} sections={sections} />
      <main id="main" tabIndex={-1}>{children}</main>
      <OrderBar />
      <SiteFooter name={name} />
    </div>
  );
}
