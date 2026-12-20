import { describe, expect, it } from 'vitest';
import { faqJsonLd, pressOrder } from '../src/components/Guests';
import { jsonLd, nutritionLd } from '../src/components/JsonLd';
import { openLabel } from '../src/components/OpenNow';
import { embedService } from '../src/lib/embed';
import { fits } from '../src/lib/food';
import { clock, openStatus, wallClock } from '../src/lib/hours';
import { section } from '../src/lib/sections';
import { DemoSource } from '../src/lib/sources/demo';
import type { Item } from '../src/lib/types';

const item = (path: string, title: string, fields: Record<string, string>, id = title): Item => ({ id, slug: title.toLowerCase(), section: path, title, summary: '', bodyHtml: '', published: '2026-12-01T10:00:00Z', fields });
const hours = 'Mon thru Thu 11am–10pm\nFri & Sat 11 AM - 1 AM';

describe('open now', () => {
  it('works like the CMS', () => {
    expect(openStatus(hours, 0, 12 * 60)).toEqual({ known: true, open: true, until: '22:00', next: '', inDays: 0 });
    expect(openStatus(hours, 0, 9 * 60 + 30)).toMatchObject({ open: false, next: '11:00', inDays: 0 });
    expect(openStatus(hours, 0, 22 * 60 + 30)).toMatchObject({ open: false, next: '11:00', inDays: 1 });
    expect(openStatus(hours, 5, 30)).toMatchObject({ open: true, until: '01:00' });
    expect(openStatus(hours, 0, 12 * 60, { closed: true })).toMatchObject({ open: false, inDays: 1 });
    expect(openStatus('Call us', 0, 600).known).toBe(false);
    expect(clock('22:00')).toBe('10 PM');
    expect(clock('09:30')).toBe('9:30 AM');
    expect(clock('22:00', false)).toBe('22:00');
  });

  it('reads the clock in the venue time zone', () => {
    // 2027-01-04 18:00 UTC is a Monday, 12:00 in Chicago.
    expect(wallClock(new Date('2027-01-04T18:00:00Z'), 'America/Chicago')).toEqual({ dow: 0, min: 720 });
    const v = item('locations', 'Bistro', { hours });
    expect(openLabel(v, [], new Date('2027-01-04T18:00:00Z'), 'America/Chicago', 'en')?.text).toBe('Open now · closes 10 PM');
    expect(openLabel(v, [], new Date('2027-01-05T04:30:00Z'), 'America/Chicago', 'en')?.text).toBe('Closed · opens 11 AM tomorrow');
    const holiday = item('notices', 'Closed today', { from: '2027-01-04', closed: '1' });
    expect(openLabel(v, [holiday], new Date('2027-01-04T18:00:00Z'), 'America/Chicago', 'es')?.open).toBe(false);
  });
});

describe('menu filter and nutrition', () => {
  it('leaves out unknown and matching dishes', () => {
    expect(fits('milk, wheat', 'vegetarian', ['peanuts'], ['vegetarian'])).toBe(true);
    expect(fits('Dairy', '', ['milk'], [])).toBe(false);
    expect(fits('', 'vegan', ['peanuts'], [])).toBe(false);
    expect(fits('none', 'vegan, gluten-free', ['peanuts', 'wheat'], ['vegan', 'gluten_free'])).toBe(true);
    expect(fits('none', 'vegan', [], ['gluten_free'])).toBe(false);
    expect(fits('', '', ['bogus'], ['nonsense'])).toBe(true);
  });

  it('adds nutrition to structured data', () => {
    expect(nutritionLd({ calories: '540', sodium: '620', protein: '17' })).toEqual({ '@type': 'NutritionInformation', calories: '540 calories', sodiumContent: '620 mg', proteinContent: '17 g' });
    expect(nutritionLd({})).toBeUndefined();
  });
});

describe('widgets', () => {
  it('frames only the booking and ordering services', () => {
    expect(embedService('https://www.opentable.com/widget/reservation/loader?rid=1')).toBe('OpenTable');
    expect(embedService('https://widgets.resy.com/#/venues/1')).toBe('Resy');
    for (const bad of ['http://resy.com/', 'https://evil.com/?resy.com', 'https://resy.com.evil.com/', 'https://user@resy.com/', 'https://resy.com:8443/', 'javascript:alert(1)', 'https://a b.resy.com', '']) {
      expect(embedService(bad)).toBe('');
    }
  });
});

describe('team, FAQ and press', () => {
  it('builds Person, FAQPage and awards', async () => {
    const demo = new DemoSource(new Date('2027-01-04T18:00:00Z'));
    const team = await demo.list(section('team'));
    const venues = await demo.list(section('locations'));
    const person = jsonLd(team[0], section('team'), { url: (p) => `https://x.test${p}`, siteName: 'X', lang: 'en', venues });
    expect(person).toMatchObject({ '@type': 'Person', jobTitle: 'Executive Chef', worksFor: { name: 'Harbor Kitchen' } });
    const faq = faqJsonLd(await demo.list(section('faq')));
    expect(faq['@type']).toBe('FAQPage');
    const press = await demo.list(section('press'));
    expect(pressOrder(press).map((p) => p.title)).toEqual(['Award of Excellence', 'Recommended restaurant', 'Best brunch in town']);
    const venue = jsonLd(venues[0], section('locations'), { url: (p) => `https://x.test${p}`, siteName: 'X', lang: 'en', press });
    expect(venue.award).toEqual(['Recommended restaurant (Example Dining Guide)']);
  });
});
