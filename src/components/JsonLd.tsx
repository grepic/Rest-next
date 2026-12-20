import { instant } from '@/lib/content';
import { parseDiets, DIETS, priceCurrency, priceNumber } from '@/lib/food';
import { hoursSchema } from '@/lib/hours';
import { isSafeUrl, lines } from '@/lib/format';
import { ORDER_SERVICES, reviewLinks } from '@/lib/reviews';
import { siteConfig } from '@/lib/config';
import type { Item, Section } from '@/lib/types';
import { TIME_ZONE } from '@/lib/source';

export interface LdContext {
  /** Absolute URL of a site path in the page's language. */
  url: (path: string) => string;
  siteName: string;
  lang: string;
  dishes?: Item[];
  notices?: Item[];
  venues?: Item[];
  press?: Item[];
}

function iso(value: string | undefined): string | undefined {
  const ms = instant(value, TIME_ZONE);
  return Number.isNaN(ms) ? undefined : new Date(ms).toISOString();
}

function clean<T extends Record<string, unknown>>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0))) as T;
}

export function organization(ctx: LdContext): Record<string, unknown> {
  return clean({
    '@type': 'Organization',
    name: ctx.siteName,
    url: ctx.url('/'),
    subOrganization: (ctx.venues ?? []).map((v) => ({ '@type': v.fields.kind || 'Restaurant', name: v.title, url: ctx.url(`/locations/${v.slug}`) })),
  });
}

const NUTRITION_LD: Array<[string, string, string]> = [['calories', 'calories', ' calories'], ['sodium', 'sodiumContent', ' mg'], ['fat', 'fatContent', ' g'], ['sat_fat', 'saturatedFatContent', ' g'], ['carbs', 'carbohydrateContent', ' g'], ['sugars', 'sugarContent', ' g'], ['protein', 'proteinContent', ' g']];

/** NutritionInformation for a dish, or undefined. */
export function nutritionLd(f: Record<string, string>): Record<string, string> | undefined {
  const out: Record<string, string> = {};
  for (const [k, prop, unit] of NUTRITION_LD) if (f[k]) out[prop] = `${f[k]}${unit}`;
  return Object.keys(out).length ? { '@type': 'NutritionInformation', ...out } : undefined;
}

export function jsonLd(item: Item, section: Section, ctx: LdContext): Record<string, unknown> {
  const f = item.fields;
  const url = ctx.url(`/${section.path}/${item.slug}`);
  const base = { '@context': 'https://schema.org', '@type': section.schema, name: item.title, url, inLanguage: ctx.lang, description: item.summary || undefined };
  const org = { '@type': 'Organization', name: ctx.siteName, url: ctx.url('/') };
  switch (section.path) {
    case 'locations': {
      const spec = hoursSchema(f.hours);
      return clean({
        ...base,
        '@type': f.kind || 'Restaurant',
        description: f.tagline || item.summary || undefined,
        image: item.image,
        address: f.address ? { '@type': 'PostalAddress', streetAddress: lines(f.address).join(', ') } : undefined,
        telephone: f.phone, email: f.email, hasMap: f.map_url,
        openingHoursSpecification: spec,
        openingHours: spec.length ? undefined : lines(f.hours),
        specialOpeningHoursSpecification: (ctx.notices ?? []).map((n) => ({
          '@type': 'OpeningHoursSpecification',
          validFrom: n.fields.from,
          validThrough: n.fields.to || n.fields.from,
          opens: n.fields.closed ? '00:00' : n.fields.opens,
          closes: n.fields.closed ? '00:00' : n.fields.closes,
        })),
        acceptsReservations: f.booking_url || 'True',
        hasMenu: ctx.url('/menu'),
        servesCuisine: f.cuisine ? f.cuisine.split(',').map((c) => c.trim()).filter(Boolean) : undefined,
        priceRange: f.price_range || undefined,
        potentialAction: ORDER_SERVICES.some(([k]) => isSafeUrl(f[k])) ? { '@type': 'OrderAction', target: ORDER_SERVICES.map(([k]) => f[k]).filter((u) => isSafeUrl(u)) } : undefined,
        sameAs: [f.instagram, f.facebook, ...reviewLinks(f).map((l) => l.url)].filter(Boolean),
        award: (ctx.press ?? []).filter((p) => p.fields.kind === 'award' && (!p.fields.venue || p.fields.venue === item.id)).map((p) => `${p.title} (${p.fields.outlet})`),
        parentOrganization: org,
      });
    }
    case 'menu': {
      const sections = new Map<string, Item[]>();
      for (const d of (ctx.dishes ?? []).filter((d) => d.fields.menu === item.id)) {
        sections.set(d.fields.section ?? '', [...(sections.get(d.fields.section ?? '') ?? []), d]);
      }
      return clean({
        ...base,
        hasMenuSection: [...sections.entries()].map(([name, list]) => ({
          '@type': 'MenuSection',
          name: name || item.title,
          hasMenuItem: list.map((d) => clean({
            '@type': 'MenuItem',
            name: d.title,
            description: d.summary || undefined,
            suitableForDiet: parseDiets(d.fields.diet).map((k) => DIETS[k].schema).filter(Boolean),
            offers: priceNumber(d.fields.price) ? { '@type': 'Offer', price: priceNumber(d.fields.price), priceCurrency: priceCurrency(d.fields.price, siteConfig().currency) } : undefined,
            nutrition: nutritionLd(d.fields),
          })),
        })),
      });
    }
    case 'events': {
      const venue = (ctx.venues ?? []).find((v) => v.id === f.venue);
      return clean({
        ...base,
        startDate: iso(f.start),
        endDate: iso(f.end),
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: venue ? clean({ '@type': 'Place', name: venue.title, address: lines(venue.fields.address).join(', ') || undefined }) : undefined,
        offers: priceNumber(f.price) ? { '@type': 'Offer', price: priceNumber(f.price), priceCurrency: priceCurrency(f.price, siteConfig().currency), url: f.booking_url || url } : undefined,
        organizer: org,
      });
    }
    case 'jobs': {
      const venue = (ctx.venues ?? []).find((v) => v.id === f.venue);
      return clean({
        '@context': 'https://schema.org', '@type': 'JobPosting',
        title: item.title,
        description: item.bodyHtml || item.summary,
        datePosted: (item.published || new Date().toISOString()).slice(0, 10),
        validThrough: f.valid_through,
        employmentType: f.employment,
        hiringOrganization: org,
        jobLocation: venue ? { '@type': 'Place', address: { '@type': 'PostalAddress', streetAddress: lines(venue.fields.address).join(', '), addressCountry: { us: 'US', eu: undefined, cz: 'CZ' }[siteConfig().market] } } : undefined,
      });
    }
    case 'gift-cards':
    case 'catering':
      return clean({ ...base, '@type': 'Offer', category: section.path === 'catering' ? 'Catering' : 'Gift card', price: priceNumber(f.price) || undefined, priceCurrency: priceNumber(f.price) ? priceCurrency(f.price, siteConfig().currency) : undefined });
    case 'team': {
      const venue = (ctx.venues ?? []).find((v) => v.id === f.venue);
      return clean({
        ...base,
        '@type': 'Person',
        jobTitle: f.role,
        image: item.image,
        worksFor: venue ? { '@type': 'Restaurant', name: venue.title } : undefined,
        award: lines(f.awards),
        sameAs: /^https:\/\/(www\.)?instagram\.com\//.test(f.instagram ?? '') ? [f.instagram] : undefined,
      });
    }
    case 'private-events':
      return clean({ ...base, maximumAttendeeCapacity: Math.max(+f.capacity_seated || 0, +f.capacity_standing || 0) || undefined });
    default:
      return clean(base);
  }
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
