import { SECTIONS } from '../sections';
import { todayIn, validate } from '../request';
import type { Item, RequestInput, Section, Source, SubmitResult } from '../types';

function slugify(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

type Seed = { title: string; summary: string; fields?: Record<string, string>; body?: string };

function seeds(today: string): Record<string, Seed[]> {
  return {
    podniky: [
      { title: 'Lípa Bistro', summary: 'Česká kuchyně z lokálních surovin a denní menu.', fields: { kind: 'Restaurant', tagline: 'Česká kuchyně a denní menu', address: 'Lipová 12\n110 00 Praha 1', hours: 'Po–Pá 11:00–23:00\nSo–Ne 12:00–22:00', phone: '+420 222 000 111', email: 'bistro@example.cz' } },
      { title: 'Vinárna U Sudu', summary: 'Moravská a přírodní vína, malé talíře, sklep pro 60 hostů.', fields: { kind: 'Winery', tagline: 'Moravská vína a malé talíře', address: 'Sklepní 4\n110 00 Praha 1', hours: 'Út–So 16:00–24:00', phone: '+420 222 000 222' } },
      { title: 'Kavárna Na Rohu', summary: 'Výběrová káva, domácí dorty a snídaně celý den.', fields: { kind: 'CafeOrCoffeeShop', tagline: 'Káva, dorty, snídaně', address: 'Rohová 1\n110 00 Praha 1', hours: 'Denně 8:00–19:00' } },
    ],
    menu: [
      { title: `Denní menu ${today.split('-').reverse().join('. ')}`, summary: 'Polévka a dvě hlavní jídla.', fields: { venue: 'podniky-1', kind: 'daily', valid_from: today, valid_to: today }, body: '<ul><li>Hovězí vývar s nudlemi – 65 Kč</li><li>Svíčková na smetaně, houskový knedlík – 189 Kč</li><li>Rizoto s houbami a parmazánem – 175 Kč</li></ul>' },
      { title: 'Jídelní lístek', summary: 'Stálá nabídka bistra.', fields: { venue: 'podniky-1', kind: 'a_la_carte', file: '#' } },
      { title: 'Vinný lístek', summary: 'Přes 80 vín, z toho 20 rozléváme.', fields: { venue: 'podniky-2', kind: 'drinks', file: '#' } },
      { title: 'Snídaňové menu', summary: 'Vejce, kaše a pečivo z naší pekárny.', fields: { venue: 'podniky-3', kind: 'a_la_carte' } },
      { title: 'Letní menu', summary: 'Skončilo.', fields: { venue: 'podniky-1', kind: 'seasonal', valid_from: '2000-06-01', valid_to: '2000-08-31' } },
    ],
    poukazy: [
      { title: 'Večeře pro dva', summary: 'Tříchodová večeře s vínem v kterémkoli podniku.', fields: { price: '2 000 Kč', validity: '12 měsíců od zakoupení' } },
      { title: 'Poukaz na libovolnou částku', summary: 'Od 500 Kč, platí ve všech podnicích.', fields: { price: 'od 500 Kč', validity: '12 měsíců' } },
      { title: 'Degustace vín', summary: 'Šest vín s výkladem sommeliéra pro dva.', fields: { venue: 'podniky-2', price: '1 400 Kč', validity: '6 měsíců' } },
    ],
    pronajem: [
      { title: 'Velký sál', summary: 'Pro svatby, firemní večírky a konference.', fields: { venue: 'podniky-1', capacity_seated: '120', capacity_standing: '200', area: '220', amenities: 'Projektor a plátno\nOzvučení a mikrofony\nVlastní bar\nBezbariérový přístup', price: 'od 25 000 Kč' } },
      { title: 'Vinný sklep', summary: 'Klenutý sklep pro degustace a oslavy.', fields: { venue: 'podniky-2', capacity_seated: '40', capacity_standing: '60', amenities: 'Sommeliér\nKlimatizace', price: 'od 9 000 Kč' } },
    ],
    apartmany: [
      { title: 'Apartmán nad bistrem', summary: 'Světlý apartmán s výhledem na náměstí.', fields: { venue: 'podniky-1', guests: '3', beds: 'manželská postel a rozkládací gauč', area: '45', amenities: 'Kuchyňka\nWi-Fi\nSnídaně v bistru', price: '2 800 Kč' } },
      { title: 'Studio U Sudu', summary: 'Klidné studio ve dvoře vinárny.', fields: { venue: 'podniky-2', guests: '2', area: '28', price: '2 100 Kč' } },
    ],
  };
}

/** A fictional group of three venues, so the frontend runs and builds with no CMS. */
export class DemoSource implements Source {
  readonly name = 'demo';
  private readonly items = new Map<string, Item[]>();

  constructor(private readonly now: Date = new Date(), private readonly timeZone = 'Europe/Prague') {
    const today = todayIn(timeZone, now);
    for (const [path, list] of Object.entries(seeds(today))) {
      this.items.set(path, list.map((s, i) => ({
        id: `${path}-${i + 1}`,
        slug: slugify(s.title),
        section: path,
        title: s.title,
        summary: s.summary,
        bodyHtml: s.body ?? `<p>${s.summary}</p><p>Ukázkový obsah. Po napojení na WordPress nebo Drupal se zde zobrazí skutečné texty.</p>`,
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
}

export const DEMO_SECTIONS = SECTIONS;
