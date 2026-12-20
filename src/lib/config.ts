import { SECTIONS } from './sections';
import type { Section } from './types';

export const THEMES = ['calm', 'bistro', 'night', 'fresh'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_LABELS: Record<Theme, string> = { calm: 'Calm', bistro: 'Bistro', night: 'Night', fresh: 'Fresh' };
export const THEME_NOTES: Record<Theme, string> = {
  calm: 'Plenty of white space, serif headings, short texts. For a restaurant or a group of restaurants.',
  bistro: 'Warm colors, rounded cards and photos up front. For a bistro, café or fast casual spot.',
  night: 'Dark look with a gold accent. For a bar, wine bar or late-night spot.',
  fresh: 'Bright and quick: order and menu up front, big buttons. For fast casual, takeout and a food truck.',
};

export function isTheme(v: string | undefined): v is Theme {
  return !!v && (THEMES as readonly string[]).includes(v);
}

export interface SiteConfig {
  source: 'demo' | 'wordpress' | 'drupal';
  cmsUrl: string;
  theme: Theme;
  name: string;
  tagline: string;
  revalidate: number;
  sections: Section[];
  /** Newsletter sign-up in the footer (rest_newsletter / rest-newsletter in the CMS). */
  newsletter: boolean;
  /** us (default): USD, the 9 major allergens; eu or cz: the 14 EU allergens. */
  market: 'us' | 'eu' | 'cz';
  currency: string;
  /** Rewards program (rest_loyalty): name, what guests get, Join and terms links (https). */
  loyalty: { name: string; text: string; url: string; terms: string };
}

function https(v?: string): string {
  return v && /^https:\/\//i.test(v) ? v : '';
}

export function siteConfig(env: Record<string, string | undefined> = process.env): SiteConfig {
  const market = env.REST_MARKET === 'eu' || env.REST_MARKET === 'cz' ? env.REST_MARKET : 'us';
  const source = env.REST_SOURCE === 'wordpress' || env.REST_SOURCE === 'drupal' ? env.REST_SOURCE : 'demo';
  const wanted = (env.REST_SECTIONS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return {
    source,
    cmsUrl: (env.REST_CMS_URL ?? '').replace(/\/+$/, ''),
    theme: isTheme(env.REST_THEME) ? env.REST_THEME : 'calm',
    name: env.REST_SITE_NAME || 'Harbor & Pine Hospitality',
    tagline: env.REST_SITE_TAGLINE || 'Three neighborhood spots, one kitchen: come for brunch, dinner or a glass of wine.',
    revalidate: Number(env.REST_REVALIDATE) > 0 ? Number(env.REST_REVALIDATE) : 300,
    sections: wanted.length ? SECTIONS.filter((s) => s.path === 'locations' || wanted.includes(s.path)) : SECTIONS,
    newsletter: env.REST_NEWSLETTER ? env.REST_NEWSLETTER === '1' : source === 'demo',
    market,
    currency: { us: 'USD', eu: 'EUR', cz: 'CZK' }[market],
    loyalty: {
      name: env.REST_LOYALTY_NAME || 'Rewards',
      text: env.REST_LOYALTY_TEXT ?? (source === 'demo' ? 'Earn a point for every dollar and get $10 off at 100 points. Birthday dessert on us.' : ''),
      url: https(env.REST_LOYALTY_URL) || (source === 'demo' ? 'https://example.com/rewards' : ''),
      terms: https(env.REST_LOYALTY_TERMS_URL),
    },
  };
}
