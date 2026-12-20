import { embedService } from '@/lib/embed';
import { t, type Lang } from '@/lib/i18n';

/** A booking or ordering widget from an allowed service, framed and sandboxed; nothing for any other address. */
export function Embed({ url, title, lang }: { url?: string; title: string; lang: Lang }) {
  const service = embedService(url);
  if (!service || !url) return null;
  return (
    <div className="embed">
      <iframe src={url} title={`${title} (${service})`} loading="lazy" width="100%" height={640} style={{ border: 0 }} sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox" referrerPolicy="strict-origin-when-cross-origin" />
      <p className="meta"><a href={url} rel="noopener">{t(lang, 'openIn', service)}</a></p>
    </div>
  );
}
