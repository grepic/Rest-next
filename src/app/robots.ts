import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.REST_SITE_URL ?? '';
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/nahled/'] }], sitemap: base ? `${base}/sitemap.xml` : undefined };
}
