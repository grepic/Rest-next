import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/config';
import { languages } from '@/lib/i18n';
import { absUrl } from '@/lib/seo';
import { createSource } from '@/lib/source';

export const revalidate = 3600;

/** Every public page in every language, each with its hreflang alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = siteConfig();
  const langs = languages();
  const source = createSource(c);
  const paths = ['/', '/reservations'];
  for (const s of c.sections.filter((x) => x.listed !== false)) {
    paths.push(`/${s.path}`);
    for (const i of await source.list(s)) paths.push(`/${s.path}/${i.slug}`);
  }
  return paths.flatMap((p) => langs.map((l) => ({
    url: absUrl(l, p),
    ...(langs.length > 1 ? { alternates: { languages: Object.fromEntries(langs.map((x) => [x, absUrl(x, p)])) } } : {}),
  })));
}
