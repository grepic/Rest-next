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
  return {
    podniky: [
      { title: 'Lípa Bistro', summary: 'Česká kuchyně z lokálních surovin a denní menu.', fields: { kind: 'Restaurant', tagline: 'Česká kuchyně a denní menu', address: 'Lipová 12\n110 00 Praha 1', hours: 'Po–Pá 11:00–23:00\nSo–Ne 12:00–22:00', phone: '+420 222 000 111', email: 'bistro@example.cz', map_url: 'https://mapy.cz/', order_wolt: 'https://wolt.com/', order_bolt_food: 'https://food.bolt.eu/', pickup_hours: 'Po–Pá 11:00–21:00' } },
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
    jidla: [
      { title: 'Hovězí vývar s játrovými knedlíčky', summary: 'Poctivý vývar vařený 12 hodin.', fields: { menu: 'menu-2', section: 'Polévky', price: '75 Kč', portion: '0,3 l', allergens: '1, 3, 9', weight: '1' } },
      { title: 'Česnečka se sýrem a krutony', summary: '', fields: { menu: 'menu-2', section: 'Polévky', price: '69 Kč', portion: '0,3 l', allergens: '1, 7', diet: 'vegetarian', weight: '2' } },
      { title: 'Svíčková na smetaně, houskový knedlík', summary: 'Hovězí z farmy Lípa, brusinky.', fields: { menu: 'menu-2', section: 'Hlavní jídla', price: '289 Kč', portion: '150 g', allergens: '1, 3, 7, 9, 10', weight: '10' } },
      { title: 'Pečená kachna, červené zelí, bramborové knedlíky', summary: '', fields: { menu: 'menu-2', section: 'Hlavní jídla', price: '345 Kč', portion: '1/4', allergens: '1, 3', weight: '11' } },
      { title: 'Rizoto s lesními houbami', summary: '', fields: { menu: 'menu-2', section: 'Hlavní jídla', price: '235 Kč', allergens: '7, 9, 12', diet: 'vegetarian, gluten_free', weight: '12' } },
      { title: 'Grilovaná zelenina s hummusem', summary: '', fields: { menu: 'menu-2', section: 'Hlavní jídla', price: '215 Kč', allergens: '11', diet: 'vegan, gluten_free', weight: '13' } },
      { title: 'Ovocné knedlíky s tvarohem', summary: '', fields: { menu: 'menu-2', section: 'Dezerty', price: '129 Kč', portion: '3 ks', allergens: '1, 3, 7', diet: 'vegetarian', weight: '20' } },
    ],
    akce: [
      { title: 'Degustace moravských vín', summary: 'Šest vín z Pálavy s výkladem vinaře.', fields: { venue: 'podniky-2', start: `${plusDays(today, 5)}T19:00`, end: `${plusDays(today, 5)}T22:00`, price: '690 Kč' } },
      { title: 'Zabijačkové hody', summary: 'Tradiční menu po celý víkend.', fields: { venue: 'podniky-1', start: `${plusDays(today, 12)}T11:00`, price: 'à la carte' } },
      { title: 'Jazz ve sklepě', summary: 'Proběhlo.', fields: { venue: 'podniky-2', start: '2001-01-01T20:00' } },
    ],
    oznameni: [
      { title: 'Mimořádně zavřeno kvůli školení', summary: '', fields: { venue: 'podniky-3', from: plusDays(today, 3), closed: '1' } },
      { title: 'Na Silvestra otevřeno do 2:00', summary: '', fields: { from: plusDays(today, 9), opens: '12:00', closes: '02:00' } },
    ],
    prace: [
      { title: 'Kuchař/kuchařka', summary: 'Česká kuchyně, směny 4 dny v týdnu.', fields: { venue: 'podniky-1', employment: 'FULL_TIME', pay: '38 000–45 000 Kč', apply_email: 'prace@example.cz' } },
      { title: 'Číšník/servírka na brigádu', summary: 'Víkendy ve vinárně.', fields: { venue: 'podniky-2', employment: 'PART_TIME', pay: '190 Kč/h', apply_email: 'prace@example.cz' } },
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

  async subscribe(email: string): Promise<SubmitResult> {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { ok: true, errors: {} } : { ok: false, errors: { email: 'email' } };
  }
}

export const DEMO_SECTIONS = SECTIONS;
