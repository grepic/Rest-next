import Link from 'next/link';
import { siteConfig } from '@/lib/config';

export default function NotFound() {
  return (
    <div className="theme-root" data-theme={siteConfig().theme}>
      <main id="main" className="wrap" style={{ padding: '4rem 0' }}>
        <h1>Stránka nenalezena</h1>
        <p>Stránka se mohla přesunout. Pokračujte na <Link href="/">úvodní stránku</Link>.</p>
      </main>
    </div>
  );
}
