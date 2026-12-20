import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Frame } from '@/components/Frame';
import { Home } from '@/components/Home';
import { THEMES, THEME_LABELS, isTheme, siteConfig } from '@/lib/config';

export const revalidate = 300;

export function generateStaticParams() {
  return THEMES.map((theme) => ({ theme }));
}

type Props = { params: Promise<{ theme: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { theme } = await params;
  return isTheme(theme) ? { title: `Design ${THEME_LABELS[theme]}`, robots: { index: false } } : {};
}

export default async function PreviewPage({ params }: Props) {
  const { theme } = await params;
  if (!isTheme(theme)) notFound();
  const c = siteConfig();
  const bar = <div className="preview-bar"><div className="wrap">Náhled designu: {THEME_LABELS[theme]} · <Link href="/designy" target="_top">Všechny designy</Link></div></div>;
  return (
    <Frame theme={theme} name={c.name} sections={c.sections} before={bar}>
      <Home name={c.name} tagline={c.tagline} sections={c.sections} />
    </Frame>
  );
}
