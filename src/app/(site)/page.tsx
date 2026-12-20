import type { Metadata } from 'next';
import { Home } from '@/components/Home';
import { siteConfig } from '@/lib/config';
import { pageMeta } from '@/lib/seo';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('/', undefined, siteConfig().tagline);
}

export default function HomePage() {
  const c = siteConfig();
  return <Home theme={c.theme} name={c.name} tagline={c.tagline} />;
}
