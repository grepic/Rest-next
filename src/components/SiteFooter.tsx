import Link from 'next/link';
import { venues } from '@/lib/content';
import { lines } from '@/lib/format';

export async function SiteFooter({ name }: { name: string }) {
  const list = await venues();
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        {list.map((v) => (
          <div key={v.id}>
            <strong><Link href={`/podniky/${v.slug}`}>{v.title}</Link></strong>
            {lines(v.fields.address).map((l) => <p key={l}>{l}</p>)}
            {v.fields.phone && <p><a href={`tel:${v.fields.phone.replace(/[^\d+]/g, '')}`}>{v.fields.phone}</a></p>}
          </div>
        ))}
        <div>
          <strong>{name}</strong>
          <p><Link href="/designy">Designy</Link></p>
        </div>
      </div>
    </footer>
  );
}
