import { Home } from '@/components/Home';
import { siteConfig } from '@/lib/config';

export const revalidate = 300;

export default function HomePage() {
  const c = siteConfig();
  return <Home name={c.name} tagline={c.tagline} sections={c.sections} />;
}
