import { plainText } from '../html';
import type { Item, RequestInput, Section, Source, SubmitResult } from '../types';
import { flagValue, getJson, postJson, type FetchFn, type SourceOptions } from './common';

interface Ref { type: string; id: string; meta?: { drupal_internal__target_id?: number } }
interface JsonApiResource {
  type: string;
  id: string;
  attributes: Record<string, unknown>;
  relationships?: Record<string, { data: Ref | Ref[] | null }>;
}
interface JsonApiDocument { data: JsonApiResource[]; included?: JsonApiResource[]; links?: { next?: { href?: string } } }

/** Field machine name used by rest_core's ModelManager. */
export function drupalField(type: string, key: string): string {
  return `field_${type.replace(/^rest_/, '')}_${key}`.slice(0, 32);
}

/** Reads rest-drupal through core JSON:API; venue references come back as UUIDs. */
export class DrupalSource implements Source {
  readonly name = 'drupal';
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

  normalize(res: JsonApiResource, section: Section, includedList: JsonApiResource[] = []): Item {
    const included = new Map(includedList.map((r) => [`${r.type}:${r.id}`, r]));
    const a = res.attributes;
    const fields: Record<string, string> = {};
    for (const [key, def] of Object.entries(section.fields)) {
      const name = drupalField(section.type, key);
      if (def.type === 'post' || def.type === 'attachment') {
        const data = res.relationships?.[name]?.data;
        const ref = Array.isArray(data) ? data[0] : data;
        if (!ref) continue;
        if (def.type === 'post') {
          fields[key] = ref.id;
        } else {
          const url = (included.get(`${ref.type}:${ref.id}`)?.attributes.uri as { url?: string } | undefined)?.url;
          if (url) fields[key] = url.startsWith('http') ? url : `${this.base}${url}`;
        }
        continue;
      }
      const raw = a[name];
      if (def.type === 'checkbox') {
        if (flagValue(raw)) fields[key] = '1';
        continue;
      }
      if (raw === null || raw === undefined || raw === '') continue;
      if (typeof raw === 'object') {
        const o = raw as Record<string, unknown>;
        const v = 'uri' in o ? o.uri : 'value' in o ? o.value : '';
        if (v) fields[key] = String(v);
      } else {
        fields[key] = String(raw);
      }
    }
    const body = a.field_rest_body as { processed?: string } | null | undefined;
    return {
      id: res.id,
      slug: String(a.drupal_internal__nid ?? res.id),
      section: section.path,
      title: String(a.title ?? ''),
      summary: plainText(String(a.field_rest_summary ?? '')),
      // Only the filtered (processed) HTML is used; raw values are never rendered.
      bodyHtml: body?.processed ?? '',
      published: String(a.created ?? ''),
      fields,
    };
  }

  private url(section: Section, query: Record<string, string>, lang?: string): string {
    const include = Object.entries(section.fields).filter(([, f]) => f.type === 'attachment').map(([k]) => drupalField(section.type, k));
    const qs = new URLSearchParams({ 'filter[status]': '1', sort: 'title', ...query });
    if (include.length) qs.set('include', include.join(','));
    // Drupal serves translations under the language prefix: /en/jsonapi/…
    const prefix = lang && lang !== this.defaultLang && /^[a-z]{2}$/.test(lang) ? `/${lang}` : '';
    return `${this.base}${prefix}/jsonapi/node/${section.type}?${qs}`;
  }

  async list(section: Section, lang?: string): Promise<Item[]> {
    // JSON:API pages by 50; a long menu of dishes takes a few pages.
    const out: Item[] = [];
    let url: string | undefined = this.url(section, { 'page[limit]': '50' }, lang);
    for (let page = 0; url && page < 10; page++) {
      const doc: JsonApiDocument | null = await getJson<JsonApiDocument>(this.fetchFn, url, this.revalidate);
      out.push(...(doc?.data ?? []).map((r) => this.normalize(r, section, doc?.included)));
      const next: string | undefined = doc?.links?.next?.href;
      url = next && next.startsWith(this.base) ? next : undefined;
    }
    return out;
  }

  async get(section: Section, slug: string, lang?: string): Promise<Item | null> {
    if (!/^\d+$/.test(slug)) return null;
    const doc = await getJson<JsonApiDocument>(this.fetchFn, this.url(section, { 'filter[drupal_internal__nid]': slug }, lang), this.revalidate);
    return doc?.data?.[0] ? this.normalize(doc.data[0], section, doc.included) : null;
  }

  /** The request endpoint loads nodes by numeric id. */
  requestRef(item: Item): string {
    return item.slug;
  }

  async submit(input: RequestInput): Promise<SubmitResult> {
    return postJson(this.fetchFn, `${this.base}/api/rest/requests?_format=json`, input);
  }

  async subscribe(email: string, lists: string[]): Promise<SubmitResult> {
    return postJson(this.fetchFn, `${this.base}/api/rest/subscribe?_format=json`, { email, lists, consent: '1' });
  }
}
