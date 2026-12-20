import Link from 'next/link';
import type { Section } from '@/lib/types';

export function SiteHeader({ name, sections }: { name: string; sections: Section[] }) {
  const nav = sections.filter((s) => ['podniky', 'menu', 'pronajem', 'apartmany'].includes(s.path));
  const has = (p: string) => sections.some((s) => s.path === p);
  return (
    <header className="site-header">
      <div className="wrap">
        <Link className="brand" href="/">{name}</Link>
        <nav aria-label="Hlavní menu">
          <ul>{nav.map((s) => <li key={s.path}><Link href={`/${s.path}`}>{s.label}</Link></li>)}</ul>
        </nav>
        <nav className="actions" aria-label="Rychlé odkazy">
          <Link className="button" href="/rezervace">Rezervace</Link>
          {has('poukazy') && <Link className="button button-alt" href="/poukazy">Dárkové poukazy</Link>}
        </nav>
      </div>
    </header>
  );
}
