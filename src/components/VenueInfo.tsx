import { isSafeUrl, lines } from '@/lib/format';
import type { Item } from '@/lib/types';

export function VenueInfo({ venue }: { venue: Item }) {
  const f = venue.fields;
  return (
    <dl className="venue-info">
      {f.address && <div><dt>Adresa</dt><dd>{lines(f.address).map((l) => <span key={l}>{l}<br /></span>)}</dd></div>}
      {f.hours && <div><dt>Otevírací doba</dt><dd>{lines(f.hours).map((l) => <span key={l}>{l}<br /></span>)}</dd></div>}
      {f.phone && <div><dt>Telefon</dt><dd><a href={`tel:${f.phone.replace(/[^\d+]/g, '')}`}>{f.phone}</a></dd></div>}
      {f.email && <div><dt>E-mail</dt><dd><a href={`mailto:${f.email}`}>{f.email}</a></dd></div>}
      {isSafeUrl(f.map_url) && <div><dt>Mapa</dt><dd><a href={f.map_url}>Zobrazit na mapě</a></dd></div>}
      {isSafeUrl(f.video_url) && <div><dt>Video</dt><dd><a href={f.video_url}>Pustit video</a></dd></div>}
    </dl>
  );
}
