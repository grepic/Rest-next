import { dayDate, isSafeUrl } from '@/lib/format';
import { LOCALES, t, type Lang } from '@/lib/i18n';
import type { Item } from '@/lib/types';

/** Questions by topic, as disclosure widgets. */
export function FaqList({ items }: { items: Item[] }) {
  const topics = new Map<string, Item[]>();
  for (const q of [...items].sort((a, b) => Number(a.fields.weight ?? 0) - Number(b.fields.weight ?? 0) || a.title.localeCompare(b.title))) {
    const k = q.fields.topic ?? '';
    topics.set(k, [...(topics.get(k) ?? []), q]);
  }
  return (
    <div className="faq">
      {[...topics].map(([topic, list]) => (
        <section key={topic || '-'}>
          {topic && <h2>{topic}</h2>}
          {list.map((q) => (
            <details key={q.id}>
              <summary>{q.title}</summary>
              <div className="body-html" dangerouslySetInnerHTML={{ __html: q.bodyHtml || `<p>${q.summary.replace(/</g, '&lt;')}</p>` }} />
            </details>
          ))}
        </section>
      ))}
    </div>
  );
}

export function faqJsonLd(items: Item[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((q) => ({
      '@type': 'Question',
      name: q.title,
      acceptedAnswer: { '@type': 'Answer', text: (q.bodyHtml || q.summary).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() },
    })),
  };
}

/** Awards first, then press, each newest first. */
export function pressOrder(items: Item[]): Item[] {
  const rank = (i: Item) => (i.fields.kind === 'award' ? 0 : 1);
  return [...items].sort((a, b) => rank(a) - rank(b) || (b.fields.date ?? '').localeCompare(a.fields.date ?? ''));
}

export function PressList({ items, lang }: { items: Item[]; lang: Lang }) {
  return (
    <ul className="press">
      {items.map((p) => {
        const title = isSafeUrl(p.fields.url) && /^https:/.test(p.fields.url) ? <a href={p.fields.url} rel="noopener">{p.title}</a> : p.title;
        return (
          <li key={p.id} className={p.fields.kind === 'award' ? 'press-award' : 'press-mention'}>
            <strong>{p.fields.kind === 'award' && <span className="visually-hidden">{t(lang, 'award')}: </span>}{title}</strong>{' '}
            <span className="meta">{[p.fields.outlet, p.fields.date ? dayDate(p.fields.date, LOCALES[lang]) : ''].filter(Boolean).join(', ')}</span>
            {p.summary && <blockquote>{p.summary}</blockquote>}
          </li>
        );
      })}
    </ul>
  );
}
