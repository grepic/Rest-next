export type FetchFn = (input: string, init?: RequestInit & { next?: { revalidate?: number } }) => Promise<Response>;

export interface SourceOptions {
  baseUrl: string;
  fetch?: FetchFn;
  revalidate?: number;
  /** The CMS's default language: content in it has no language prefix or parameter. */
  defaultLang?: string;
}

/** Checkbox values: WordPress stores "1", Drupal sends true. */
export function flagValue(v: unknown): string {
  return v === true || v === 1 || v === '1' || v === 'true' ? '1' : '';
}

export async function getJson<T>(fetchFn: FetchFn, url: string, revalidate: number): Promise<T | null> {
  try {
    const res = await fetchFn(url, { headers: { Accept: 'application/json' }, next: { revalidate } });
    if (!res.ok) {
      if (res.status !== 404) console.error(`[rest-next] ${res.status} from ${url}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.error(`[rest-next] request failed: ${url}`, err);
    return null;
  }
}

/** Posts a request to the CMS and maps its answer. */
export async function postJson(fetchFn: FetchFn, url: string, body: unknown): Promise<{ ok: boolean; errors: Record<string, string> }> {
  try {
    const res = await fetchFn(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: Record<string, string> };
    if (res.status === 429) return { ok: false, errors: { form: 'too_many' } };
    return { ok: !!data.ok && res.ok, errors: data.errors ?? (res.ok ? {} : { form: 'failed' }) };
  } catch {
    return { ok: false, errors: { form: 'failed' } };
  }
}
