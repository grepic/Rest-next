import { siteConfig, type SiteConfig } from './config';
import { DemoSource } from './sources/demo';
import { DrupalSource } from './sources/drupal';
import { WordPressSource } from './sources/wordpress';
import { languages } from './i18n';
import type { Source } from './types';

export const TIME_ZONE = process.env.REST_TIMEZONE || 'America/Chicago';

export function createSource(config: SiteConfig = siteConfig()): Source {
  const options = { baseUrl: config.cmsUrl, revalidate: config.revalidate, defaultLang: languages()[0] };
  if (config.source === 'wordpress') return new WordPressSource(options);
  if (config.source === 'drupal') return new DrupalSource(options);
  return new DemoSource(new Date(), TIME_ZONE);
}
