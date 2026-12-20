import { plainText } from '../html';
import type { Item, RequestInput, Section, Source, SubmitResult } from '../types';
import { getJson, postJson, type FetchFn, type SourceOptions } from './common';

interface Ref { type: string; id: string; meta?: { drupal_internal__target_id?: number } }
interface JsonApiResource {
  type: string;
  id: string;
  attributes: Record<string, unknown>;
  relationships?: Record<string, { data: Ref | Ref[] | null }>;
}
interface JsonApiDocument { data: JsonApiResource[]; included?: JsonApiResource[] }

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

  constructor(options: SourceOptions) {
    this.base = options.baseUrl.replace(/\/+$/, '');
    this.fetchFn = options.fetch ?? fetch;
    this.revalidate = options.revalidate ?? 300;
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

  private url(section: Section, query: Record<string, string>): string {
    const include = Object.entries(section.fields).filter(([, f]) => f.type === 'attachment').map(([k]) => drupalField(section.type, k));
    const qs = new URLSearchParams({ 'filter[status]': '1', sort: 'title', ...query });
    if (include.length) qs.set('include', include.join(','));
    return `${this.base}/jsonapi/node/${section.type}?${qs}`;
  }

  async list(section: Section): Promise<Item[]> {
    const doc = await getJson<JsonApiDocument>(this.fetchFn, this.url(section, { 'page[limit]': '50' }), this.revalidate);
    return (doc?.data ?? []).map((r) => this.normalize(r, section, doc?.included));
  }

  async get(section: Section, slug: string): Promise<Item | null> {
    if (!/^\d+$/.test(slug)) return null;
    const doc = await getJson<JsonApiDocument>(this.fetchFn, this.url(section, { 'filter[drupal_internal__nid]': slug }), this.revalidate);
    return doc?.data?.[0] ? this.normalize(doc.data[0], section, doc.included) : null;
  }

  /** The request endpoint loads nodes by numeric id. */
  requestRef(item: Item): string {
    return item.slug;
  }

  async submit(input: RequestInput): Promise<SubmitResult> {
    return postJson(this.fetchFn, `${this.base}/api/rest/requests?_format=json`, input);
  }
}
