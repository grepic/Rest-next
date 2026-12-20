import { describe, expect, it } from 'vitest';
import { jsonLd } from '../src/components/JsonLd';
import { meta } from '../src/components/Cards';
import { siteConfig } from '../src/lib/config';
import { parseDiets, parseUsAllergens, priceCurrency, usAllergenName } from '../src/lib/food';
import { parseHours } from '../src/lib/hours';
import { ORDER_SERVICES, reviewLinks } from '../src/lib/reviews';
import { validate } from '../src/lib/request';
import { section } from '../src/lib/sections';
import { DemoSource } from '../src/lib/sources/demo';
import type { Item, RequestInput } from '../src/lib/types';

const item = (path: string, title: string, fields: Record<string, string>, id = title): Item => ({ id, slug: title.toLowerCase(), section: path, title, summary: '', bodyHtml: '', published: '2026-12-01T10:00:00Z', fields });
const ctx = { url: (p: string) => `https://harbor.test${p}`, siteName: 'Harbor & Pine', lang: 'en' };

describe('US allergens and diets', () => {
  it('reads the nine major allergens as words, in the usual order', () => {
    expect(parseUsAllergens('Wheat, dairy; eggs and tree nuts / sesame, celery')).toEqual(['milk', 'egg', 'tree_nuts', 'wheat', 'sesame']);
    expect(parseUsAllergens('Crustaceans, soybeans')).toEqual(['shellfish', 'soy']);
    expect(usAllergenName('shellfish', 'en')).toBe('Crustacean shellfish');
    expect(usAllergenName('sesame', 'es')).toBe('Ajonjolí');
    expect(parseDiets('Kosher, halal, nut-free, dairy free')).toEqual(['dairy_free', 'nut_free', 'halal', 'kosher']);
    expect(priceCurrency('18')).toBe('USD');
    expect(priceCurrency('$18', 'CZK')).toBe('USD');
  });
});

describe('US opening hours', () => {
  it('reads am/pm, thru, weekends, noon and midnight', () => {
    const s = parseHours('Mon thru Thu 11am–10pm\nFri & Sat 11 AM - midnight\nWeekends 10:30 a.m. to 3 p.m.\nSun closed\nDaily 7a-noon');
    expect(s).toHaveLength(4);
    expect(s[0]).toEqual({ dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '11:00', closes: '22:00' });
    expect(s[1]).toEqual({ dayOfWeek: ['Friday', 'Saturday'], opens: '11:00', closes: '00:00' });
    expect(s[2]).toEqual({ dayOfWeek: ['Saturday', 'Sunday'], opens: '10:30', closes: '15:00' });
    expect(s[3].opens).toBe('07:00');
    expect(s[3].closes).toBe('12:00');
    expect(parseHours('Mon 13pm-2pm')).toEqual([]);
  });
});

describe('ordering, reviews and rewards', () => {
  it('puts own ordering first and has no European apps', () => {
    expect(ORDER_SERVICES.map(([k]) => k)).toEqual(['order_online', 'order_doordash', 'order_ubereats', 'order_grubhub', 'order_catering']);
    expect(section('locations').fields.order_wolt).toBeUndefined();
  });
  it('keeps review links only on the real platforms', () => {
    expect(reviewLinks({ review_google: 'https://g.page/r/abc/review', review_yelp: 'https://phish.example/yelp.com', review_opentable: 'http://www.opentable.com/r/x', review_tripadvisor: 'https://www.tripadvisor.com/x' }).map((l) => l.name)).toEqual(['Google', 'Tripadvisor']);
  });
  it('reads the market and rewards settings', () => {
    expect(siteConfig({})).toMatchObject({ market: 'us', currency: 'USD' });
    expect(siteConfig({ REST_MARKET: 'cz' }).currency).toBe('CZK');
    expect(siteConfig({ REST_SOURCE: 'drupal', REST_LOYALTY_URL: 'http://insecure.example' }).loyalty.url).toBe('');
    expect(siteConfig({ REST_SOURCE: 'drupal', REST_LOYALTY_URL: 'https://bistro.toasttab.com/rewards' }).loyalty.url).toBe('https://bistro.toasttab.com/rewards');
  });
  it('shows catering facts on cards', () => {
    expect(meta(item('catering', 'Tray', { serves: '10–12 people', price: '$18 per person', lead_time: '48 hours' }))).toBe('Serves 10–12 people · $18 per person · Order 48 hours ahead');
  });
  it('validates a catering inquiry with a date', () => {
    const input = { type: 'catering', name: 'Ana', email: 'ana@example.com', phone: '(555) 123-4567', date: '', consent: '1' } as unknown as RequestInput;
    expect(validate(input, 1_000_000, '2026-12-20').errors).toEqual({ date: 'date_invalid' });
  });
});

describe('US structured data', () => {
  it('describes a restaurant with ordering, cuisine, price range and review pages', () => {
    const venue = item('locations', 'Harbor', { hours: 'Mon thru Fri 11am–10pm', cuisine: 'New American, Seafood', price_range: '$$', order_online: 'https://order.example/harbor', order_doordash: 'https://www.doordash.com/x', review_yelp: 'https://www.yelp.com/biz/harbor' });
    const ld = jsonLd(venue, section('locations'), ctx) as Record<string, any>;
    expect(ld.potentialAction).toEqual({ '@type': 'OrderAction', target: ['https://order.example/harbor', 'https://www.doordash.com/x'] });
    expect(ld.servesCuisine).toEqual(['New American', 'Seafood']);
    expect(ld.priceRange).toBe('$$');
    expect(ld.sameAs).toContain('https://www.yelp.com/biz/harbor');
    expect(ld.openingHoursSpecification[0].closes).toBe('22:00');
  });
  it('describes menu items in USD with calories', () => {
    const menu = item('menu', 'Dinner', {}, 'm1');
    const dish = item('dishes', 'Burger', { menu: 'm1', section: 'Mains', price: '19', calories: '1150' });
    const ld = jsonLd(menu, section('menu'), { ...ctx, dishes: [dish] }) as Record<string, any>;
    expect(ld.hasMenuSection[0].hasMenuItem[0]).toMatchObject({ offers: { price: '19.00', priceCurrency: 'USD' }, nutrition: { calories: '1150 calories' } });
  });
});

describe('US demo content', () => {
  it('is in English with USD, catering and consented quotes', async () => {
    const src = new DemoSource(new Date('2026-12-20T15:00:00Z'), 'America/Chicago');
    const venues = await src.list(section('locations'));
    expect(venues.map((v) => v.title)).toEqual(['Harbor Kitchen', 'Pine Street Wine Bar', 'Corner Coffee']);
    expect((await src.list(section('catering'))).length).toBe(2);
    expect((await src.list(section('reviews'))).filter((q) => q.fields.consent === '1')).toHaveLength(2);
    const dishes = await src.list(section('dishes'));
    expect(dishes.every((d) => d.fields.price.startsWith('$'))).toBe(true);
  });
});
