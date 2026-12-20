import { lines } from '@/lib/format';
import type { Item, Section } from '@/lib/types';

export function jsonLd(item: Item, section: Section, url: string): Record<string, unknown> {
  const f = item.fields;
  const data: Record<string, unknown> = { '@context': 'https://schema.org', '@type': section.schema, name: item.title, url };
  if (item.summary) data.description = item.summary;
  if (section.path === 'podniky') {
    data['@type'] = f.kind || 'Restaurant';
    Object.assign(data, {
      address: f.address, telephone: f.phone, email: f.email,
      openingHours: lines(f.hours), acceptsReservations: 'True',
      sameAs: [f.instagram, f.facebook].filter(Boolean),
    });
  }
  if (section.path === 'poukazy') data.price = f.price;
  if (section.path === 'pronajem') data.maximumAttendeeCapacity = Math.max(+f.capacity_seated || 0, +f.capacity_standing || 0) || undefined;
  return data;
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
