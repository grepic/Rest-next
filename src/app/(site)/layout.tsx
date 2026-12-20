import { Frame } from '@/components/Frame';
import { siteConfig } from '@/lib/config';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const c = siteConfig();
  return <Frame theme={c.theme} name={c.name} sections={c.sections}>{children}</Frame>;
}
