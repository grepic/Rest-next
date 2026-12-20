import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Cards, MenuList } from '@/components/Cards';
import { siteConfig } from '@/lib/config';
import { currentMenus } from '@/lib/content';
import { createSource } from '@/lib/source';

export const revalidate = 300;

type Props = { params: Promise<{ section: string }> };

const find = (p: string) => siteConfig().sections.find((s) => s.path === p);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = find((await params).section);
  return s ? { title: s.label, description: s.intro } : {};
}

export default async function SectionPage({ params }: Props) {
  const s = find((await params).section);
  if (!s) notFound();
  const items = s.path === 'menu' ? await currentMenus() : await createSource().list(s);
  return (
    <div className="wrap">
      <header className="page-head">
        <nav className="breadcrumb" aria-label="Drobečková navigace"><Link href="/">Úvod</Link></nav>
        <h1>{s.label}</h1>
        <p className="lead">{s.intro}</p>
      </header>
      <div className="block-tight">{items.length ? (s.path === 'menu' ? <MenuList menus={items} /> : <Cards items={items} />) : <p>Zatím tu nic není.</p>}</div>
    </div>
  );
}
