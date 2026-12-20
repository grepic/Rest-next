import { describe, expect, it } from 'vitest';
import { jsonLd } from '../src/components/JsonLd';
import { groupDishes, instant, noticesOn, openJobs, upcoming } from '../src/lib/content';
import { allergenName, parseAllergens, parseDiets, priceNumber } from '../src/lib/food';
import { hoursSchema, parseHours } from '../src/lib/hours';
import { languages, localPath, stripLang, t } from '../src/lib/i18n';
import { section } from '../src/lib/sections';
import { DemoSource } from '../src/lib/sources/demo';
import { DrupalSource } from '../src/lib/sources/drupal';
import { WordPressSource } from '../src/lib/sources/wordpress';
import type { Item } from '../src/lib/types';

const item = (section: string, title: string, fields: Record<string, string>, id = title): Item => ({ id, slug: id, section, title, summary: '', bodyHtml: '', published: '2026-12-01T00:00:00Z', fields });

describe('languages', () => {
  it('reads REST_LANGUAGES with the first as default', () => {
    expect(languages({})).toEqual(['en']);
    expect(languages({ REST_LANGUAGES: 'en,es' })).toEqual(['en', 'es']);
    expect(languages({ REST_LANGUAGES: 'cs, en,de,xx' })).toEqual(['cs', 'en', 'de']);
  });
  it('strips and adds prefixes', () => {
    const langs = languages({ REST_LANGUAGES: 'cs,en,de' });
    expect(stripLang('/en/menu/5', langs)).toEqual({ lang: 'en', path: '/menu/5', redirect: false });
    expect(stripLang('/de', langs)).toEqual({ lang: 'de', path: '/', redirect: false });
    expect(stripLang('/cs/menu', langs)).toEqual({ lang: 'cs', path: '/menu', redirect: true });
    expect(stripLang('/menu', langs)).toEqual({ lang: 'cs', path: '/menu', redirect: false });
    expect(stripLang('/en/x', ['cs'])).toEqual({ lang: 'cs', path: '/en/x', redirect: false });
    expect(localPath('en', '/menu', langs)).toBe('/en/menu');
    expect(localPath('en', '/', langs)).toBe('/en');
    expect(localPath('cs', '/menu', langs)).toBe('/menu');
    expect(localPath('de', 'https://www.doordash.com/', langs)).toBe('https://www.doordash.com/');
  });
  it('translates texts and falls back to the key', () => {
    expect(t('de', 'orderOn', 'DoorDash')).toBe('Bestellen über DoorDash');
    expect(t('es', 'orderOn', 'DoorDash')).toBe('A domicilio con DoorDash');
    expect(t('en', 'orderOn', 'DoorDash')).toBe('Delivery with DoorDash');
    expect(t('en', 'section.events')).toBe('Events');
    expect(t('en', 'no.such.key')).toBe('no.such.key');
  });
});

describe('dishes and allergens', () => {
  it('parses allergen numbers and diets', () => {
    expect(parseAllergens('7, 1,3,7, 15, 1a')).toEqual([1, 3, 7]);
    expect(parseDiets('Vegan, gluten-free, unknown')).toEqual(['vegan', 'gluten_free']);
    expect(allergenName(9, 'de')).toBe('Sellerie');
    expect(priceNumber('1 290,50 Kč')).toBe('1290.50');
    expect(priceNumber('289,- Kč')).toBe('289.00');
    expect(priceNumber('$1,290')).toBe('1290.00');
    expect(priceNumber('Market price')).toBe('');
  });
  it('groups dishes of one menu by section in order', () => {
    const menu = item('menu', 'Lístek', {}, 'm1');
    const dishes = [
      item('dishes', 'Kachna', { menu: 'm1', section: 'Hlavní', weight: '11' }),
      item('dishes', 'Polévka', { menu: 'm1', section: 'Polévky', weight: '1' }),
      item('dishes', 'Svíčková', { menu: 'm1', section: 'Hlavní', weight: '10' }),
      item('dishes', 'Jinde', { menu: 'm2', section: 'Hlavní', weight: '0' }),
    ];
    expect(groupDishes(dishes, menu).map(([s, l]) => [s, l.map((d) => d.title)])).toEqual([['Polévky', ['Polévka']], ['Hlavní', ['Svíčková', 'Kachna']]]);
  });
});

describe('opening hours', () => {
  it('reads Czech, English and German hours', () => {
    expect(parseHours('Po–Pá 11:00–23:00\nSo, Ne 12–22\nZavřeno ve svátky')).toEqual([
      { dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '11:00', closes: '23:00' },
      { dayOfWeek: ['Saturday', 'Sunday'], opens: '12:00', closes: '22:00' },
    ]);
    expect(parseHours('Denně 8.00 - 19.00')[0].dayOfWeek).toHaveLength(7);
    expect(parseHours('Fri-Mon 18-24')[0]).toEqual({ dayOfWeek: ['Friday', 'Saturday', 'Sunday', 'Monday'], opens: '18:00', closes: '00:00' });
    expect(parseHours('Di–Do 17–23')[0].dayOfWeek).toEqual(['Tuesday', 'Wednesday', 'Thursday']);
    expect(parseHours('jen na objednávku')).toEqual([]);
    expect(hoursSchema('Út 10-12')[0].dayOfWeek).toEqual(['https://schema.org/Tuesday']);
  });
});

describe('events, notices, jobs', () => {
  const now = new Date('2026-12-20T12:00:00Z');
  it('reads times with and without an offset', () => {
    expect(instant('2026-12-20T19:00:00+01:00')).toBe(Date.parse('2026-12-20T18:00:00Z'));
    expect(instant('2026-12-20T19:00', 'Europe/Prague')).toBe(Date.parse('2026-12-20T18:00:00Z'));
    expect(instant('2026-07-01T19:00', 'Europe/Prague')).toBe(Date.parse('2026-07-01T17:00:00Z'));
  });
  it('keeps upcoming events, soonest first', () => {
    const list = [
      item('events', 'Later', { start: '2026-12-30T19:00' }),
      item('events', 'Past', { start: '2026-12-01T19:00' }),
      item('events', 'Running', { start: '2026-12-20T11:00', end: '2026-12-20T23:00' }),
    ];
    expect(upcoming(list, now).map((e) => e.title)).toEqual(['Running', 'Later']);
  });
  it('finds notices for a day or from a day on', () => {
    const list = [
      item('notices', 'Today', { from: '2026-12-20' }),
      item('notices', 'Holidays', { from: '2026-12-24', to: '2026-12-26' }),
      item('notices', 'Old', { from: '2026-12-01', to: '2026-12-02' }),
    ];
    expect(noticesOn(list, '2026-12-20').map((n) => n.title)).toEqual(['Today']);
    expect(noticesOn(list, '2026-12-25').map((n) => n.title)).toEqual(['Holidays']);
    expect(noticesOn(list, '2026-12-20', true).map((n) => n.title)).toEqual(['Today', 'Holidays']);
    expect(openJobs([item('jobs', 'A', { valid_through: '2026-12-19' }), item('jobs', 'B', {})], '2026-12-20').map((j) => j.title)).toEqual(['B']);
  });
});

describe('sources in other languages', () => {
  it('asks Drupal under the language prefix and WordPress with ?lang=', async () => {
    const urls: string[] = [];
    const fetchFn = async (u: string) => { urls.push(u); return new Response(JSON.stringify({ data: [] }), { status: 200 }); };
    await new DrupalSource({ baseUrl: 'https://cms.test', fetch: fetchFn, defaultLang: 'cs' }).list(section('menu'), 'en');
    await new DrupalSource({ baseUrl: 'https://cms.test', fetch: fetchFn, defaultLang: 'cs' }).list(section('menu'), 'cs');
    const wpFetch = async (u: string) => { urls.push(u); return new Response('[]', { status: 200 }); };
    await new WordPressSource({ baseUrl: 'https://wp.test', fetch: wpFetch, defaultLang: 'cs' }).list(section('menu'), 'de');
    expect(urls[0]).toMatch(/^https:\/\/cms\.test\/en\/jsonapi\/node\/rest_menu\?/);
    expect(urls[1]).toMatch(/^https:\/\/cms\.test\/jsonapi\/node\/rest_menu\?/);
    expect(urls[2]).toContain('lang=de');
  });
  it('maps Drupal checkboxes and follows pages', async () => {
    const pages = [
      { data: [{ type: 'node--rest_notice', id: 'u1', attributes: { title: 'Zavřeno', drupal_internal__nid: 1, field_notice_closed: true, field_notice_banner: false, field_notice_from: '2026-12-24' } }], links: { next: { href: 'https://cms.test/jsonapi/node/rest_notice?page[offset]=50' } } },
      { data: [{ type: 'node--rest_notice', id: 'u2', attributes: { title: 'Otevřeno', drupal_internal__nid: 2, field_notice_closed: false, field_notice_from: '2026-12-31' } }] },
    ];
    let n = 0;
    const src = new DrupalSource({ baseUrl: 'https://cms.test', fetch: async () => new Response(JSON.stringify(pages[n++])) });
    const list = await src.list(section('notices'));
    expect(list.map((i) => [i.title, i.fields.closed ?? '', i.fields.banner ?? ''])).toEqual([['Zavřeno', '1', ''], ['Otevřeno', '', '']]);
  });
  it('posts newsletter sign-ups to the CMS', async () => {
    const calls: Array<[string, string]> = [];
    const fetchFn = async (u: string, init?: RequestInit) => { calls.push([u, String(init?.body)]); return new Response('{"ok":true}', { status: 200 }); };
    expect((await new WordPressSource({ baseUrl: 'https://wp.test', fetch: fetchFn }).subscribe('a@b.cz', ['news'])).ok).toBe(true);
    expect((await new DrupalSource({ baseUrl: 'https://cms.test', fetch: fetchFn }).subscribe('a@b.cz', ['menu'])).ok).toBe(true);
    expect(calls[0][0]).toBe('https://wp.test/wp-json/rest-site/v1/subscribe');
    expect(calls[1]).toEqual(['https://cms.test/api/rest/subscribe?_format=json', '{"email":"a@b.cz","lists":["menu"],"consent":"1"}']);
  });
});

describe('structured data', () => {
  const ctx = { url: (p: string) => `https://lipa.test${p}`, siteName: 'Skupina Lípa', lang: 'cs' };
  it('describes a venue with opening and holiday hours', () => {
    const venue = item('locations', 'Bistro', { hours: 'Po–Pá 11:00–23:00', address: 'Lipová 12\nPraha' }, 'v1');
    const notice = item('notices', 'Zavřeno', { from: '2026-12-24', closed: '1' });
    const ld = jsonLd(venue, section('locations'), { ...ctx, notices: [notice] }) as Record<string, any>;
    expect(ld['@type']).toBe('Restaurant');
    expect(ld.openingHoursSpecification).toHaveLength(1);
    expect(ld.openingHours).toBeUndefined();
    expect(ld.specialOpeningHoursSpecification[0]).toMatchObject({ validFrom: '2026-12-24', opens: '00:00', closes: '00:00' });
    expect(ld.address.streetAddress).toBe('Lipová 12, Praha');
  });
  it('describes a menu with sections, prices and diets', () => {
    const menu = item('menu', 'Lístek', {}, 'm1');
    const dishes = [item('dishes', 'Rizoto', { menu: 'm1', section: 'Hlavní', price: '235 Kč', diet: 'vegetarian' })];
    const ld = jsonLd(menu, section('menu'), { ...ctx, dishes }) as Record<string, any>;
    expect(ld.hasMenuSection[0].hasMenuItem[0]).toEqual({ '@type': 'MenuItem', name: 'Rizoto', suitableForDiet: ['https://schema.org/VegetarianDiet'], offers: { '@type': 'Offer', price: '235.00', priceCurrency: 'CZK' } });
  });
  it('describes events and jobs', () => {
    const venue = item('locations', 'Vinárna', { address: 'Sklepní 4' }, 'v2');
    const ev = jsonLd(item('events', 'Degustace', { venue: 'v2', start: '2026-12-27T19:00', price: '690 Kč' }), section('events'), { ...ctx, venues: [venue] }) as Record<string, any>;
    expect(ev.startDate).toBe('2026-12-28T01:00:00.000Z');
    expect(ev.location.name).toBe('Vinárna');
    const job = jsonLd(item('jobs', 'Kuchař', { venue: 'v2', employment: 'FULL_TIME' }), section('jobs'), { ...ctx, venues: [venue] }) as Record<string, any>;
    expect(job['@type']).toBe('JobPosting');
    expect(job.datePosted).toBe('2026-12-01');
  });
});

describe('demo content', () => {
  it('has dishes, events, notices and jobs', async () => {
    const src = new DemoSource(new Date('2026-12-20T10:00:00Z'));
    expect((await src.list(section('dishes'))).length).toBeGreaterThan(5);
    expect(upcoming(await src.list(section('events')), new Date('2026-12-20T10:00:00Z')).map((e) => e.title)).toEqual(['Oregon pinot noir dinner', 'Live jazz brunch']);
    expect((await src.list(section('notices'))).length).toBe(2);
    expect((await src.subscribe('x')).ok).toBe(false);
  });
});
