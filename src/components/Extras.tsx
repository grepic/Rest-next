import { siteConfig } from '@/lib/config';
import { t } from '@/lib/i18n';
import { currentLang } from '@/lib/lang';
import { reviewLinks } from '@/lib/reviews';
import type { Item } from '@/lib/types';

/** Guest quotes (only with consent) and "Review us on …" links (rest_reviews). */
export async function Reviews({ quotes, venue }: { quotes: Item[]; venue?: Item }) {
  const lang = await currentLang();
  const shown = quotes.filter((q) => q.fields.consent === '1').slice(0, 6);
  const links = venue ? reviewLinks(venue.fields) : [];
  if (!shown.length && !links.length) return null;
  return (
    <div className="reviews">
      {shown.length > 0 && (
        <ul className="cards">
          {shown.map((q) => (
            <li key={q.id} className="card">
              <blockquote><p>{q.summary || q.title}</p><footer>{[q.fields.guest, q.fields.source].filter(Boolean).join(', ')}</footer></blockquote>
            </li>
          ))}
        </ul>
      )}
      {links.length > 0 && (
        <p className="actions-row">{links.map((l) => <a key={l.url} className="button button-alt" href={l.url} rel="noopener">{t(lang, 'reviewOn', l.name)}</a>)}</p>
      )}
    </div>
  );
}

export function hasRewards(): boolean {
  return !!siteConfig().loyalty.url;
}

/** Rewards program: what guests get and a Join link to the POS loyalty sign-up (rest_loyalty). */
export async function Rewards() {
  const lang = await currentLang();
  const l = siteConfig().loyalty;
  if (!l.url) return null;
  return (
    <div className="rewards">
      {l.text && <p>{l.text}</p>}
      <p className="actions-row">
        <a className="button" href={l.url} rel="noopener">{t(lang, 'joinRewards')}</a>
        {l.terms && <a href={l.terms} rel="noopener">{t(lang, 'rewardsTerms')}</a>}
      </p>
    </div>
  );
}
