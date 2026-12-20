import { SECTIONS } from '../sections';
import { todayIn, validate } from '../request';
import type { Item, RequestInput, Section, Source, SubmitResult } from '../types';

function slugify(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function plusDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

type Seed = { title: string; summary: string; fields?: Record<string, string>; body?: string };

function seeds(today: string): Record<string, Seed[]> {
  const month = new Date(`${today}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
  return {
    locations: [
      { title: 'Harbor Kitchen', summary: 'Seasonal New American cooking from local farms, weekend brunch and a raw bar.', fields: { kind: 'Restaurant', tagline: 'Seasonal New American and weekend brunch', cuisine: 'New American, Seafood', price_range: '$$', address: '120 Water Street\nPortland, ME 04101', phone: '(207) 555-0142', email: 'hello@example.com', hours: 'Mon thru Thu 11am–10pm\nFri & Sat 11am–11pm\nSun 10am–9pm', accessibility: 'Step-free entrance on Water Street\nAccessible restroom\nLarge-print menus on request', map_url: 'https://maps.google.com/?q=120+Water+Street+Portland+ME', instagram: 'https://instagram.com/', order_online: 'https://example.com/order/harbor-kitchen', order_doordash: 'https://www.doordash.com/', order_ubereats: 'https://www.ubereats.com/', order_catering: 'https://www.ezcater.com/', pickup_hours: 'Daily 11am–9pm', curbside: '1', delivery_note: 'Delivery within 3 miles through our partners.', review_google: 'https://g.page/r/example/review', review_yelp: 'https://www.yelp.com/' } },
      { title: 'Pine Street Wine Bar', summary: 'Small plates, 30 wines by the glass and a cellar for private parties.', fields: { kind: 'Winery', tagline: 'Small plates and wine by the glass', cuisine: 'Small plates', price_range: '$$$', address: '44 Pine Street\nPortland, ME 04101', phone: '(207) 555-0187', hours: 'Tue thru Sat 4pm–midnight\nSun & Mon closed', booking_url: 'https://www.opentable.com/', review_tripadvisor: 'https://www.tripadvisor.com/' } },
      { title: 'Corner Coffee', summary: 'Espresso, pastries baked in house and breakfast all day.', fields: { kind: 'CafeOrCoffeeShop', tagline: 'Coffee, pastries, breakfast all day', price_range: '$', address: '2 Commercial Street\nPortland, ME 04101', hours: 'Weekdays 7am–3pm\nWeekends 8am–2pm', order_online: 'https://example.com/order/corner-coffee', waitlist_url: 'https://www.yelp.com/' } },
    ],
    menu: [
      { title: `Today's specials, ${month}`, summary: 'Soup of the day and two specials.', fields: { venue: 'locations-1', kind: 'daily', valid_from: today, valid_to: today }, body: '<ul><li>Clam chowder – $9</li><li>Pan-seared halibut, spring peas – $34</li><li>Mushroom risotto – $24</li></ul>' },
      { title: 'Dinner', summary: 'Our dinner menu.', fields: { venue: 'locations-1', kind: 'dinner', served: 'Daily from 5pm', file: '#' } },
      { title: 'Wine list', summary: 'Over 80 wines, 30 by the glass.', fields: { venue: 'locations-2', kind: 'drinks', file: '#' } },
      { title: 'Weekend brunch', summary: 'Eggs, pancakes and pastries from our bakery.', fields: { venue: 'locations-1', kind: 'brunch', served: 'Sat & Sun 10am–2pm' } },
      { title: 'Summer menu', summary: 'Ended.', fields: { venue: 'locations-1', kind: 'seasonal', valid_from: '2000-06-01', valid_to: '2000-08-31' } },
      { title: 'Happy hour', summary: '$6 drafts, $8 wines and half-price oysters.', fields: { venue: 'locations-2', kind: 'happy_hour', served: 'Tue thru Fri 4–6pm' } },
    ],
    'gift-cards': [
      { title: 'eGift card', summary: 'Any amount from $25, delivered by email and good at every location.', fields: { price: 'From $25', kind: 'egift', validity: 'Never expires', buy_url: 'https://example.com/gift-cards', balance_url: 'https://example.com/gift-cards/balance' } },
      { title: 'Dinner for two', summary: 'Three courses with a glass of wine each at Harbor Kitchen.', fields: { venue: 'locations-1', price: '$150', kind: 'voucher', validity: '12 months from purchase' } },
      { title: 'Wine tasting for two', summary: 'Six wines with our sommelier.', fields: { venue: 'locations-2', price: '$90', kind: 'voucher', validity: '12 months' } },
    ],
    catering: [
      { title: 'Lobster roll platter', summary: 'Mini lobster rolls, slaw and chips.', fields: { serves: '10–12 people', price: '$28 per person', minimum: '10 guests', lead_time: '48 hours', includes: 'Plates, napkins and utensils\nDelivery and setup', allergens: 'shellfish, wheat, egg, milk' } },
      { title: 'Breakfast box', summary: 'Pastries, fruit and coffee from Corner Coffee.', fields: { venue: 'locations-3', serves: '8–10 people', price: '$120 per box', lead_time: '24 hours', allergens: 'wheat, milk, egg, tree nuts', order_url: 'https://www.ezcater.com/' } },
    ],
    'private-events': [
      { title: 'The Loft', summary: 'Rehearsal dinners, company parties and showers.', fields: { venue: 'locations-1', capacity_seated: '60', capacity_standing: '100', area: '1800', amenities: 'Projector and screen\nSound system and microphone\nPrivate bar\nElevator access', price: '$2,500 food and beverage minimum on Fri and Sat' } },
      { title: 'The Cellar', summary: 'A brick wine cellar for tastings and birthdays.', fields: { venue: 'locations-2', capacity_seated: '40', capacity_standing: '60', amenities: 'Sommelier\nAir conditioning', price: 'From $1,200' } },
    ],
    dishes: [
      { title: 'Clam chowder', summary: 'Native clams, potatoes, smoked bacon.', fields: { menu: 'menu-2', section: 'Starters', price: '$9', portion: '8 oz', calories: '380', allergens: 'milk, shellfish, wheat', weight: '1' } },
      { title: 'Tuna tartare', summary: 'Avocado, sesame, crispy wonton.', fields: { menu: 'menu-2', section: 'Starters', price: '$18', calories: '420', allergens: 'fish, soy, sesame, wheat', raw: '1', weight: '2' } },
      { title: 'Roasted beet salad', summary: 'Goat cheese, candied walnuts.', fields: { menu: 'menu-2', section: 'Starters', price: '$14', calories: '310', allergens: 'milk, tree nuts', diet: 'vegetarian, gluten_free', weight: '3' } },
      { title: 'Pan-seared halibut', summary: 'Spring peas, brown butter.', fields: { menu: 'menu-2', section: 'Mains', price: '$34', calories: '640', allergens: 'fish, milk', diet: 'gluten_free', weight: '10' } },
      { title: 'Burger', summary: 'Grass-fed beef, aged cheddar, brioche bun, fries.', fields: { menu: 'menu-2', section: 'Mains', price: '$19', calories: '1150', allergens: 'milk, egg, wheat, sesame', raw: '1', weight: '11' } },
      { title: 'Wild mushroom risotto', summary: '', fields: { menu: 'menu-2', section: 'Mains', price: '$24', calories: '720', allergens: 'milk', diet: 'vegetarian, gluten_free', weight: '12' } },
      { title: 'Grilled vegetables with hummus', summary: '', fields: { menu: 'menu-2', section: 'Mains', price: '$21', calories: '540', allergens: 'sesame', diet: 'vegan, gluten_free, dairy_free', weight: '13', sodium: '620', fat: '28', sat_fat: '4', carbs: '52', sugars: '11', protein: '17' } },
      { title: 'Market greens', summary: 'Lemon vinaigrette.', fields: { menu: 'menu-2', section: 'Starters', price: '$10', calories: '150', allergens: 'none', diet: 'vegan, gluten_free, dairy_free', weight: '4' } },
      { title: 'Blueberry cobbler', summary: 'Maine blueberries, vanilla ice cream.', fields: { menu: 'menu-2', section: 'Desserts', price: '$11', calories: '590', allergens: 'milk, egg, wheat', diet: 'vegetarian', weight: '20' } },
    ],
    events: [
      { title: 'Oregon pinot noir dinner', summary: 'Four courses, four wines, with the winemaker.', fields: { venue: 'locations-2', start: `${plusDays(today, 5)}T19:00`, end: `${plusDays(today, 5)}T22:00`, price: '$95', booking_url: 'https://www.opentable.com/' } },
      { title: 'Live jazz brunch', summary: 'A trio plays every Sunday this month.', fields: { venue: 'locations-1', start: `${plusDays(today, 12)}T10:00`, price: 'No cover' } },
      { title: 'Trivia night', summary: 'Ended.', fields: { venue: 'locations-2', start: '2001-01-01T20:00' } },
    ],
    reviews: [
      { title: 'Best brunch in Portland', summary: 'The best brunch in Portland, and the staff remembered our names.', fields: { venue: 'locations-1', guest: 'Ana P.', source: 'Google', consent: '1' } },
      { title: 'Perfect rehearsal dinner', summary: 'The Loft was perfect for our rehearsal dinner. Thank you!', fields: { venue: 'locations-1', guest: 'Sam and Jordan', source: 'Email', consent: '1' } },
      { title: 'Not published', summary: 'Hidden: the guest has not agreed to publication.', fields: { venue: 'locations-1', guest: 'Hidden Guest' } },
    ],
    notices: [
      { title: 'Closed for staff training', summary: '', fields: { venue: 'locations-3', from: plusDays(today, 3), closed: '1' } },
      { title: "Open until 2 a.m. on New Year's Eve", summary: '', fields: { from: plusDays(today, 9), opens: '17:00', closes: '02:00' } },
    ],
    jobs: [
      { title: 'Line cook', summary: 'Four shifts a week, health insurance after 60 days.', fields: { venue: 'locations-1', employment: 'FULL_TIME', pay: '$20–$24 an hour', apply_email: 'jobs@example.com' } },
      { title: 'Server, weekends', summary: 'Friday and Saturday nights at the wine bar.', fields: { venue: 'locations-2', employment: 'PART_TIME', pay: '$15 an hour plus tips', apply_email: 'jobs@example.com' } },
    ],
    team: [
      { title: 'Alex Rivera', summary: 'Grew up cooking in San Antonio and has run the kitchen at Harbor Kitchen since 2019.', fields: { role: 'Executive Chef', venue: 'locations-1', awards: 'Best New Chef, Example City Magazine (2024)', weight: '1' } },
      { title: 'Jamie Chen', summary: 'Bakes everything sold at Corner Coffee, starting at 4 a.m.', fields: { role: 'Pastry Chef', venue: 'locations-3', weight: '2' } },
      { title: 'Morgan Ellis', summary: 'Picks the 80 wines on the list and pours at every wine dinner.', fields: { role: 'Wine Director', venue: 'locations-2', weight: '3' } },
    ],
    faq: [
      { title: 'Is there parking?', summary: 'Metered street parking on Water Street and a public garage on Pine Street, two minutes away.', fields: { topic: 'Parking', weight: '1' } },
      { title: 'Is there a dress code?', summary: 'No. Come as you are.', fields: { topic: 'Dress code', weight: '2' } },
      { title: 'Do you have a kids menu?', summary: 'Yes, at Harbor Kitchen, with high chairs and crayons.', fields: { topic: 'Kids', venue: 'locations-1', weight: '3' } },
      { title: 'Are dogs welcome?', summary: 'Dogs on a leash are welcome on the patio from May to October.', fields: { topic: 'Dogs and patio', weight: '4' } },
      { title: 'Can I bring my own wine?', summary: 'Yes, with a $25 corkage fee per bottle, waived when you also buy a bottle from our list.', fields: { topic: 'Wine and corkage', venue: 'locations-2', weight: '5' } },
      { title: 'Can you cook for food allergies?', summary: 'Tell your server. Our kitchen can adapt most dishes, but it handles all major allergens, so we cannot promise a dish is free of them.', fields: { topic: 'Allergies', weight: '6' } },
    ],
    press: [
      { title: 'Best brunch in town', summary: 'The blueberry cobbler alone is worth the wait.', fields: { kind: 'press', outlet: 'Example City Magazine', date: '2026-05-01' } },
      { title: 'Recommended restaurant', summary: '', fields: { kind: 'award', outlet: 'Example Dining Guide', date: '2025-11-15', venue: 'locations-1' } },
      { title: 'Award of Excellence', summary: '', fields: { kind: 'award', outlet: 'Example Wine Review', date: '2026-07-01', venue: 'locations-2' } },
    ],
    stay: [
      { title: 'Room above the kitchen', summary: 'A bright room with a harbor view.', fields: { venue: 'locations-1', guests: '2', beds: 'Queen bed', area: '320', amenities: 'Kitchenette\nWi-Fi\nAir conditioning', price: '$189' } },
    ],
  };
}

/** A fictional group of three restaurants, so the frontend runs and builds with no CMS. */
export class DemoSource implements Source {
  readonly name = 'demo';
  private readonly items = new Map<string, Item[]>();

  constructor(private readonly now: Date = new Date(), private readonly timeZone = 'America/Chicago') {
    const today = todayIn(timeZone, now);
    for (const [path, list] of Object.entries(seeds(today))) {
      this.items.set(path, list.map((s, i) => ({
        id: `${path}-${i + 1}`,
        slug: slugify(s.title),
        section: path,
        title: s.title,
        summary: s.summary,
        bodyHtml: s.body ?? `<p>${s.summary}</p><p>Sample content. Connect WordPress or Drupal to show your own pages.</p>`,
        published: now.toISOString(),
        fields: s.fields ?? {},
      })));
    }
  }

  async list(section: Section): Promise<Item[]> {
    return this.items.get(section.path) ?? [];
  }

  async get(section: Section, slug: string): Promise<Item | null> {
    return (this.items.get(section.path) ?? []).find((i) => i.slug === slug) ?? null;
  }

  requestRef(item: Item): string {
    return item.id;
  }

  /** Validates like the CMS would, and keeps nothing. */
  async submit(input: RequestInput): Promise<SubmitResult> {
    const { errors } = validate(input, Math.floor(this.now.getTime() / 1000) + 60, todayIn(this.timeZone, this.now));
    return { ok: Object.keys(errors).length === 0, errors };
  }

  async subscribe(email: string): Promise<SubmitResult> {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { ok: true, errors: {} } : { ok: false, errors: { email: 'email' } };
  }
}

export const DEMO_SECTIONS = SECTIONS;
