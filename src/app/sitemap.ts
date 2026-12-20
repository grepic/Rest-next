import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/config';
import { createSource } from '@/lib/source';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = siteConfig();
  const base = process.env.REST_SITE_URL ?? '';
  const source = createSource(c);
  const out: MetadataRoute.Sitemap = [{ url: `${base}/` }, { url: `${base}/rezervace` }];
  for (const s of c.sections) {
    out.push({ url: `${base}/${s.path}` });
    for (const i of await source.list(s)) out.push({ url: `${base}/${s.path}/${i.slug}` });
  }
  return out;
}
