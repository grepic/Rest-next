import { SECTIONS } from './sections';
import type { Section } from './types';

export const THEMES = ['klid', 'bistro', 'noc'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_LABELS: Record<Theme, string> = { klid: 'Klid', bistro: 'Bistro', noc: 'Noc' };
export const THEME_NOTES: Record<Theme, string> = {
  klid: 'Hodně bílého místa, patkové nadpisy, stručné texty. Pro restauraci nebo skupinu podniků.',
  bistro: 'Teplé barvy, zaoblené karty a fotky vpředu. Pro bistro, kavárnu a denní menu.',
  noc: 'Tmavý vzhled se zlatým akcentem. Pro bar, vinárnu a večerní podniky.',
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
}

export function siteConfig(env: Record<string, string | undefined> = process.env): SiteConfig {
  const source = env.REST_SOURCE === 'wordpress' || env.REST_SOURCE === 'drupal' ? env.REST_SOURCE : 'demo';
  const wanted = (env.REST_SECTIONS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return {
    source,
    cmsUrl: (env.REST_CMS_URL ?? '').replace(/\/+$/, ''),
    theme: isTheme(env.REST_THEME) ? env.REST_THEME : 'klid',
    name: env.REST_SITE_NAME || 'Skupina Lípa',
    tagline: env.REST_SITE_TAGLINE || 'Tři podniky, jedna kuchyně: přijďte na oběd, večeři nebo sklenku vína.',
    revalidate: Number(env.REST_REVALIDATE) > 0 ? Number(env.REST_REVALIDATE) : 300,
    sections: wanted.length ? SECTIONS.filter((s) => s.path === 'podniky' || wanted.includes(s.path)) : SECTIONS,
    newsletter: env.REST_NEWSLETTER ? env.REST_NEWSLETTER === '1' : source === 'demo',
  };
}
