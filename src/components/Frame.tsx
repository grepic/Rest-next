import type { Theme } from '@/lib/config';
import type { Section } from '@/lib/types';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function Frame({ theme, name, sections, children, before }: {
  theme: Theme; name: string; sections: Section[]; children: React.ReactNode; before?: React.ReactNode;
}) {
  return (
    <div className="theme-root" data-theme={theme}>
      <a className="skip-link" href="#main">Přeskočit na obsah</a>
      {before}
      <SiteHeader name={name} sections={sections} />
      <main id="main" tabIndex={-1}>{children}</main>
      <SiteFooter name={name} />
    </div>
  );
}
