import { plainText } from '../html';
import type { Item, RequestInput, Section, Source, SubmitResult } from '../types';
import { flagValue, getJson, postJson, type FetchFn, type SourceOptions } from './common';

interface WpPost {
  id: number;
  slug: string;
  date: string;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  content?: { rendered?: string };
  meta?: Record<string, unknown>;
  _embedded?: { 'wp:featuredmedia'?: Array<{ source_url?: string }> };
}

/** Reads rest-wordpress through the core REST API. */
export class WordPressSource implements Source {
  readonly name = 'wordpress';
  private readonly base: string;
  private readonly fetchFn: FetchFn;
  private readonly revalidate: number;
  private readonly defaultLang: string;

  constructor(options: SourceOptions) {
    this.base = options.baseUrl.replace(/\/+$/, '');
    this.fetchFn = options.fetch ?? fetch;
    this.revalidate = options.revalidate ?? 300;
    this.defaultLang = options.defaultLang ?? 'en';
  }

  normalize(post: WpPost, section: Section): Item {
    const fields: Record<string, string> = {};
    for (const [key, def] of Object.entries(section.fields)) {
      const v = post.meta?.[`rest_${key}`];
      if (def.type === 'checkbox') {
        if (flagValue(v)) fields[key] = '1';
      } else if (v !== undefined && v !== null && v !== '') {
        fields[key] = String(v);
      }
    }
    return {
      id: String(post.id),
      slug: post.slug,
      section: section.path,
      title: plainText(post.title?.rendered),
      summary: plainText(post.excerpt?.rendered),
      bodyHtml: post.content?.rendered ?? '',
      image: post._embedded?.['wp:featuredmedia']?.[0]?.source_url,
      published: post.date,
      fields,
    };
  }

  private url(type: string, query: Record<string, string>, lang?: string): string {
    // Polylang and WPML both filter the REST API by ?lang=.
    const l: Record<string, string> = lang && lang !== this.defaultLang && /^[a-z]{2}$/.test(lang) ? { lang } : {};
    return `${this.base}/wp-json/wp/v2/${type}?${new URLSearchParams({ _embed: 'wp:featuredmedia', orderby: 'menu_order', order: 'asc', ...query, ...l })}`;
  }

  async list(section: Section, lang?: string): Promise<Item[]> {
    const posts = await getJson<WpPost[]>(this.fetchFn, this.url(section.type, { per_page: '100' }, lang), this.revalidate);
    return (posts ?? []).map((p) => this.normalize(p, section));
  }

  async get(section: Section, slug: string, lang?: string): Promise<Item | null> {
    const posts = await getJson<WpPost[]>(this.fetchFn, this.url(section.type, { slug }, lang), this.revalidate);
    return posts?.[0] ? this.normalize(posts[0], section) : null;
  }

  requestRef(item: Item): string {
    return item.id;
  }

  async submit(input: RequestInput): Promise<SubmitResult> {
    return postJson(this.fetchFn, `${this.base}/wp-json/rest-site/v1/requests`, input);
  }

  async subscribe(email: string, lists: string[]): Promise<SubmitResult> {
    return postJson(this.fetchFn, `${this.base}/wp-json/rest-site/v1/subscribe`, { email, lists, consent: '1' });
  }
}
