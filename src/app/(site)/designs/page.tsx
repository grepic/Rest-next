import type { Metadata } from 'next';
import Link from 'next/link';
import { THEMES, THEME_LABELS, THEME_NOTES } from '@/lib/config';

export const metadata: Metadata = { title: 'Designy' };

export default function DesignsPage() {
  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Designy</h1>
        <p className="lead">The same content in every design. Pick one with REST_THEME.</p>
      </header>
      <div className="design-grid">
        {THEMES.map((t) => (
          <article key={t} className="design-card">
            <iframe src={`/preview/${t}`} title={`Design preview: ${THEME_LABELS[t]}`} loading="lazy" />
            <div>
              <h2><Link href={`/preview/${t}`}>{THEME_LABELS[t]}</Link></h2>
              <p>{THEME_NOTES[t]}</p>
              <code>REST_THEME={t}</code>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
