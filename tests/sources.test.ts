import { describe, expect, it } from 'vitest';
import { section } from '../src/lib/sections';
import { DemoSource } from '../src/lib/sources/demo';
import { DrupalSource, drupalField } from '../src/lib/sources/drupal';
import { WordPressSource } from '../src/lib/sources/wordpress';
import { currentMenus, forVenue } from '../src/lib/content';

function fake(routes: Record<string, { status?: number; body: unknown }>) {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const fn = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    const key = Object.keys(routes).find((k) => url.includes(k));
    return new Response(key ? JSON.stringify(routes[key].body) : '{}', { status: key ? routes[key].status ?? 200 : 404 });
  };
  return { fn, calls };
}

describe('WordPressSource', () => {
  it('reads rest_ meta and posts requests to rest-site/v1', async () => {
    const { fn, calls } = fake({
      '/wp/v2/rest_space': { body: [{ id: 5, slug: 'sal', date: '2027-01-01', title: { rendered: 'Velký sál' }, meta: { rest_capacity_seated: '120', rest_venue: '3' } }] },
      '/rest-site/v1/requests': { status: 422, body: { ok: false, errors: { name: 'name_required' } } },
    });
    const src = new WordPressSource({ baseUrl: 'https://cms.test', fetch: fn });
    const [space] = await src.list(section('private-events'));
    expect(space).toMatchObject({ id: '5', fields: { capacity_seated: '120', venue: '3' } });
    expect(src.requestRef(space)).toBe('5');
    const res = await src.submit({ type: 'table', name: '' } as never);
    expect(res).toEqual({ ok: false, errors: { name: 'name_required' } });
    expect(calls[1].init?.method).toBe('POST');
  });
});

describe('DrupalSource', () => {
  it('maps fields, venue references and request ids', async () => {
    const { fn, calls } = fake({
      '/jsonapi/node/rest_menu': { body: {
        data: [{ type: 'node--rest_menu', id: 'u-menu', attributes: { title: 'Denní menu', drupal_internal__nid: 9, field_menu_kind: 'daily', field_menu_valid_from: '2027-01-15', field_rest_body: { processed: '<p>Polévka</p>', value: '<script>x</script>' } },
          relationships: { field_menu_venue: { data: { type: 'node--rest_venue', id: 'u-venue' } }, field_menu_file: { data: { type: 'file--file', id: 'f1' } } } }],
        included: [{ type: 'file--file', id: 'f1', attributes: { uri: { url: '/sites/default/files/menu.pdf' } } }],
      } },
      '/api/rest/requests': { status: 201, body: { ok: true, errors: {} } },
    });
    const src = new DrupalSource({ baseUrl: 'https://d.test', fetch: fn });
    const [menu] = await src.list(section('menu'));
    expect(calls[0].url).toContain('include=field_menu_file');
    expect(menu).toMatchObject({ slug: '9', bodyHtml: '<p>Polévka</p>', fields: { kind: 'daily', venue: 'u-venue', file: 'https://d.test/sites/default/files/menu.pdf' } });
    expect(src.requestRef(menu)).toBe('9');
    expect((await src.submit({} as never)).ok).toBe(true);
    expect(calls[1].url).toBe('https://d.test/api/rest/requests?_format=json');
    expect(drupalField('rest_space', 'capacity_standing')).toBe('field_space_capacity_standing');
  });
});

describe('DemoSource', () => {
  it('has a full group and validates requests', async () => {
    const src = new DemoSource(new Date('2027-01-15T10:00:00Z'));
    const venues = await src.list(section('locations'));
    expect(venues).toHaveLength(3);
    const spaces = await src.list(section('private-events'));
    expect(forVenue(spaces, venues[0]).map((s) => s.title)).toEqual(['The Loft']);
    expect((await src.submit({ type: 'voucher', name: 'A', email: 'a@b.cz', consent: '1' } as never)).ok).toBe(true);
    expect((await src.submit({ type: 'table', name: '', email: '', consent: '' } as never)).ok).toBe(false);
  });
  it('lists only current menus', async () => {
    const menus = await currentMenus();
    expect(menus.some((m) => m.title === 'Summer menu')).toBe(false);
    expect(menus.some((m) => m.fields.kind === 'daily')).toBe(true);
  });
});
