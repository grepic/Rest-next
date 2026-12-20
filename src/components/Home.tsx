import Link from 'next/link';
import { Booking } from './Booking';
import { Cards } from './Cards';
import { venues } from '@/lib/content';
import { sectionByPath } from '@/lib/sections';
import { createSource } from '@/lib/source';
import type { Section } from '@/lib/types';

export async function Home({ name, tagline, sections }: { name: string; tagline: string; sections: Section[] }) {
  const source = createSource();
  const on = (p: string) => sections.some((s) => s.path === p);
  const [list, vouchers, spaces, apartments] = await Promise.all([
    venues(),
    on('poukazy') ? source.list(sectionByPath('poukazy')!) : [],
    on('pronajem') ? source.list(sectionByPath('pronajem')!) : [],
    on('apartmany') ? source.list(sectionByPath('apartmany')!) : [],
  ]);
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>{name}</h1>
          <p>{tagline}</p>
          <p className="hero-actions">
            <Link className="button" href="#rezervace">Rezervovat stůl</Link>
            {vouchers.length > 0 && <Link className="button button-alt" href="#poukazy">Dárkové poukazy</Link>}
          </p>
        </div>
      </section>
      <section className="block"><div className="wrap"><h2>Naše podniky</h2><Cards items={list} /></div></section>
      <section className="block">
        <div className="wrap side-by-side">
          <Booking />
          {vouchers.length > 0 && <div id="poukazy"><h2>Dárkové poukazy</h2><Cards items={vouchers} /></div>}
        </div>
      </section>
      {spaces.length > 0 && <section className="block"><div className="wrap"><h2>Pronájem prostor</h2><Cards items={spaces} /></div></section>}
      {apartments.length > 0 && <section className="block"><div className="wrap"><h2>Ubytování</h2><Cards items={apartments} /></div></section>}
    </>
  );
}
