/**
 * Languages and interface texts. Czech is the default; English and German
 * are the languages tourists in Czech restaurants read most. Content comes
 * translated from the CMS (Drupal content translation, Polylang or WPML).
 */

export const KNOWN = ['cs', 'en', 'de'] as const;
export type Lang = (typeof KNOWN)[number];

export const LANG_NAMES: Record<Lang, string> = { cs: 'Česky', en: 'English', de: 'Deutsch' };
export const LOCALES: Record<Lang, string> = { cs: 'cs-CZ', en: 'en-GB', de: 'de-DE' };

export function isLang(v: unknown): v is Lang {
  return typeof v === 'string' && (KNOWN as readonly string[]).includes(v);
}

/** Languages the site offers, from REST_LANGUAGES ("cs,en,de"); the first is the default. */
export function languages(env: Record<string, string | undefined> = process.env): Lang[] {
  const list = (env.REST_LANGUAGES ?? 'cs').split(',').map((s) => s.trim()).filter(isLang);
  return list.length ? [...new Set(list)] : ['cs'];
}

/** Splits "/en/menu" into the language and the path the app routes. */
export function stripLang(pathname: string, langs: Lang[]): { lang: Lang; path: string; redirect: boolean } {
  const m = pathname.match(/^\/([a-z]{2})(?=\/|$)(.*)$/);
  if (m && isLang(m[1]) && langs.includes(m[1])) {
    const path = m[2] || '/';
    // The default language has no prefix: /cs/menu goes to /menu.
    return { lang: m[1], path, redirect: m[1] === langs[0] };
  }
  return { lang: langs[0], path: pathname, redirect: false };
}

/** A site path in a language: /menu, /en/menu. */
export function localPath(lang: Lang, path: string, langs: Lang[] = languages()): string {
  if (!/^\//.test(path) || lang === langs[0]) return path;
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

type Entry = readonly [string, string, string];

const T = {
  home: ['Úvod', 'Home', 'Start'],
  skip: ['Přeskočit na obsah', 'Skip to content', 'Zum Inhalt springen'],
  mainNav: ['Hlavní menu', 'Main menu', 'Hauptmenü'],
  quickLinks: ['Rychlé odkazy', 'Quick links', 'Schnellzugriff'],
  language: ['Jazyk', 'Language', 'Sprache'],
  booking: ['Rezervace', 'Book a table', 'Tisch reservieren'],
  bookTable: ['Rezervovat stůl', 'Book a table', 'Tisch reservieren'],
  bookOnline: ['Rezervovat online', 'Book online', 'Online reservieren'],
  vouchers: ['Dárkové poukazy', 'Gift vouchers', 'Gutscheine'],
  venues: ['Naše podniky', 'Our venues', 'Unsere Lokale'],
  venuesShort: ['Podniky', 'Venues', 'Lokale'],
  whereToFind: ['Kde nás najdete', 'Find us', 'So finden Sie uns'],
  todayMenu: ['Dnešní menu', "Today's menu", 'Tagesmenü'],
  todayMenuSoon: ['Dnešní menu tu bude brzy.', "Today's menu will be here soon.", 'Das Tagesmenü folgt in Kürze.'],
  menu: ['Menu', 'Menu', 'Speisekarte'],
  rental: ['Pronájem prostor', 'Private events', 'Räume mieten'],
  stay: ['Ubytování', 'Stay with us', 'Übernachten'],
  otherVenues: ['Objevte i naše další podniky', 'Discover our other venues', 'Entdecken Sie unsere anderen Lokale'],
  holidayHours: ['Mimořádná otevírací doba', 'Holiday opening hours', 'Geänderte Öffnungszeiten'],
  closed: ['zavřeno', 'closed', 'geschlossen'],
  delivery: ['Rozvoz a s sebou', 'Delivery and takeaway', 'Lieferung und Abholung'],
  orderOn: ['Objednat přes {x}', 'Order on {x}', 'Bestellen über {x}'],
  orderOnline: ['Objednat online', 'Order online', 'Online bestellen'],
  pickup: ['Výdej s sebou', 'Takeaway pickup', 'Abholung'],
  comingUp: ['Připravujeme', 'Coming up', 'Demnächst'],
  events: ['Akce', 'Events', 'Veranstaltungen'],
  tickets: ['Vstupenky a rezervace', 'Tickets and booking', 'Tickets und Reservierung'],
  jobs: ['Práce u nás', 'Work with us', 'Jobs bei uns'],
  apply: ['Poslat životopis', 'Apply', 'Bewerben'],
  address: ['Adresa', 'Address', 'Adresse'],
  hours: ['Otevírací doba', 'Opening hours', 'Öffnungszeiten'],
  phone: ['Telefon', 'Phone', 'Telefon'],
  email: ['E-mail', 'Email', 'E-Mail'],
  map: ['Mapa', 'Map', 'Karte'],
  showMap: ['Zobrazit na mapě', 'Show on map', 'Auf der Karte zeigen'],
  video: ['Video', 'Video', 'Video'],
  playVideo: ['Pustit video', 'Play video', 'Video abspielen'],
  pdf: ['Stáhnout PDF', 'Download PDF', 'PDF herunterladen'],
  allergens: ['Alergeny', 'Allergens', 'Allergene'],
  allergenNote: ['Čísla u jídel označují alergeny podle nařízení EU 1169/2011.', 'Numbers next to dishes are allergens under EU regulation 1169/2011.', 'Die Zahlen bei den Gerichten bezeichnen Allergene nach EU-Verordnung 1169/2011.'],
  valid: ['Platí', 'Valid', 'Gültig'],
  from: ['od', 'from', 'ab'],
  to: ['do', 'until', 'bis'],
  amenities: ['Vybavení', 'Amenities', 'Ausstattung'],
  nothingYet: ['Zatím tu nic není.', 'Nothing here yet.', 'Hier ist noch nichts.'],
  buyVoucher: ['Koupit poukaz', 'Buy a voucher', 'Gutschein kaufen'],
  orderVoucher: ['Objednat poukaz', 'Order a voucher', 'Gutschein bestellen'],
  askDate: ['Zeptat se na termín', 'Ask about a date', 'Termin anfragen'],
  book: ['Rezervovat', 'Book', 'Buchen'],
  checkDate: ['Ověřit volný termín', 'Check availability', 'Verfügbarkeit prüfen'],
  seated: ['míst k sezení', 'seated', 'Sitzplätze'],
  standing: ['míst ve stoje', 'standing', 'Stehplätze'],
  upToGuests: ['až {x} hostů', 'up to {x} guests', 'bis {x} Gäste'],
  perNight: ['{x} za noc', '{x} per night', '{x} pro Nacht'],
  designs: ['Designy', 'Designs', 'Designs'],
  newsletter: ['Novinky e-mailem', 'News by email', 'Neuigkeiten per E-Mail'],
  newsletterIntro: ['Denní menu, akce a nabídky. Odhlásit se můžete jedním kliknutím.', 'Daily menu, events and offers. Unsubscribe with one click.', 'Tagesmenü, Veranstaltungen und Angebote. Abmelden mit einem Klick.'],
  newsletterConsent: ['Souhlasím se zasíláním novinek na tento e-mail.', 'I agree to receive news at this email.', 'Ich möchte Neuigkeiten an diese E-Mail erhalten.'],
  subscribe: ['Přihlásit', 'Subscribe', 'Anmelden'],
  subscribed: ['Děkujeme. Poslali jsme vám e-mail, potvrďte v něm přihlášení.', 'Thank you. We sent you an email; please confirm there.', 'Danke. Wir haben Ihnen eine E-Mail geschickt, bitte bestätigen Sie dort.'],
  notFound: ['Stránka nenalezena', 'Page not found', 'Seite nicht gefunden'],
  notFoundText: ['Tuhle stránku tu nemáme. Zkuste úvod nebo menu.', 'We do not have this page. Try the home page or the menu.', 'Diese Seite gibt es nicht. Versuchen Sie die Startseite oder die Speisekarte.'],
  requestsTitle: ['Rezervace a poptávky', 'Bookings and inquiries', 'Reservierungen und Anfragen'],
  requestsLead: ['Stůl, dárkový poukaz, pronájem prostor nebo ubytování: vše jedním formulářem. Ozveme se co nejdřív.', 'A table, a gift voucher, a private event or a room: one form for all. We will reply as soon as we can.', 'Tisch, Gutschein, Raummiete oder Übernachtung: alles mit einem Formular. Wir melden uns so bald wie möglich.'],
  yourRequest: ['Vaše žádost', 'Your request', 'Ihre Anfrage'],
  breadcrumb: ['Drobečková navigace', 'Breadcrumb', 'Brotkrumen'],
  // Reservation form.
  bookingTitle: ['Rezervace stolu', 'Book a table', 'Tisch reservieren'],
  interest: ['Mám zájem o', 'I am interested in', 'Ich interessiere mich für'],
  chosen: ['Vybráno', 'Selected', 'Ausgewählt'],
  venue: ['Podnik', 'Venue', 'Lokal'],
  date: ['Datum', 'Date', 'Datum'],
  time: ['Čas', 'Time', 'Uhrzeit'],
  people: ['Počet osob', 'Number of guests', 'Personen'],
  name: ['Jméno', 'Name', 'Name'],
  message: ['Zpráva (nepovinné)', 'Message (optional)', 'Nachricht (optional)'],
  consent: ['Souhlasím s uložením údajů kvůli vyřízení této žádosti.', 'I agree that my details are stored to handle this request.', 'Ich bin einverstanden, dass meine Angaben zur Bearbeitung dieser Anfrage gespeichert werden.'],
  send: ['Odeslat', 'Send', 'Senden'],
  sending: ['Odesílám…', 'Sending…', 'Wird gesendet…'],
  check: ['Zkontrolujte prosím:', 'Please check:', 'Bitte prüfen Sie:'],
  thanks: ['Děkujeme, žádost máme. Potvrdíme ji e-mailem nebo telefonem. Platí až po našem potvrzení.', 'Thank you, we have your request. We will confirm it by email or phone; it is valid once we confirm.', 'Danke, Ihre Anfrage ist da. Wir bestätigen sie per E-Mail oder Telefon; sie gilt erst nach unserer Bestätigung.'],
  'type.table': ['Rezervace stolu', 'Table booking', 'Tischreservierung'],
  'type.voucher': ['Dárkový poukaz', 'Gift voucher', 'Gutschein'],
  'type.rental': ['Pronájem prostor', 'Private event', 'Raummiete'],
  'type.apartment': ['Ubytování', 'Accommodation', 'Übernachtung'],
  'type.other': ['Jiný dotaz', 'Other question', 'Andere Frage'],
  'err.name_required': ['Vyplňte jméno.', 'Please enter your name.', 'Bitte geben Sie Ihren Namen ein.'],
  'err.email_invalid': ['Zadejte e-mail ve tvaru jmeno@example.cz.', 'Please enter an email like name@example.com.', 'Bitte geben Sie eine E-Mail wie name@example.de ein.'],
  'err.phone_invalid': ['Zadejte telefon jen číslicemi, např. +420 777 123 456.', 'Please enter the phone in digits, e.g. +420 777 123 456.', 'Bitte Telefonnummer nur in Ziffern, z. B. +420 777 123 456.'],
  'err.date_invalid': ['Vyberte datum.', 'Please choose a date.', 'Bitte wählen Sie ein Datum.'],
  'err.date_past': ['Vyberte dnešek nebo pozdější datum.', 'Please choose today or a later date.', 'Bitte wählen Sie heute oder ein späteres Datum.'],
  'err.time_invalid': ['Vyberte čas.', 'Please choose a time.', 'Bitte wählen Sie eine Uhrzeit.'],
  'err.people_invalid': ['Zadejte počet osob.', 'Please enter the number of guests.', 'Bitte geben Sie die Personenzahl ein.'],
  'err.consent_required': ['Potvrďte prosím souhlas, abychom vám mohli odpovědět.', 'Please tick the consent so we can reply.', 'Bitte bestätigen Sie die Einwilligung, damit wir antworten können.'],
  'err.too_many': ['Odeslali jste příliš mnoho žádostí. Zkuste to prosím za hodinu nebo zavolejte.', 'Too many requests. Please try again in an hour or call us.', 'Zu viele Anfragen. Bitte versuchen Sie es in einer Stunde erneut oder rufen Sie an.'],
  'err.failed': ['Žádost se nepodařilo odeslat. Zkuste to znovu nebo nám zavolejte.', 'The request could not be sent. Please try again or call us.', 'Die Anfrage konnte nicht gesendet werden. Bitte erneut versuchen oder anrufen.'],
  'err.email': ['Zadejte platný e-mail.', 'Please enter a valid email.', 'Bitte geben Sie eine gültige E-Mail ein.'],
  'err.lists': ['Vyberte, co chcete dostávat.', 'Please choose what you want to receive.', 'Bitte wählen Sie, was Sie erhalten möchten.'],
  // Section names.
  'section.podniky': ['Naše podniky', 'Our venues', 'Unsere Lokale'],
  'section.menu': ['Menu', 'Menu', 'Speisekarte'],
  'section.poukazy': ['Dárkové poukazy', 'Gift vouchers', 'Gutscheine'],
  'section.pronajem': ['Pronájem prostor', 'Private events', 'Räume mieten'],
  'section.apartmany': ['Ubytování', 'Stay with us', 'Übernachten'],
  'section.akce': ['Akce', 'Events', 'Veranstaltungen'],
  'section.prace': ['Práce u nás', 'Work with us', 'Jobs bei uns'],
  'intro.podniky': ['Restaurace, bary a kavárny naší skupiny.', 'The restaurants, bars and cafés of our group.', 'Die Restaurants, Bars und Cafés unserer Gruppe.'],
  'intro.menu': ['Aktuální jídelní a nápojové lístky.', 'Current food and drinks menus.', 'Aktuelle Speise- und Getränkekarten.'],
  'intro.poukazy': ['Darujte večer u nás.', 'Give an evening with us.', 'Schenken Sie einen Abend bei uns.'],
  'intro.pronajem': ['Firemní akce, oslavy a svatby až pro 200 hostů.', 'Company events, parties and weddings for up to 200 guests.', 'Firmenfeiern, Feste und Hochzeiten für bis zu 200 Gäste.'],
  'intro.apartmany': ['Přespěte u nás.', 'Spend the night with us.', 'Übernachten Sie bei uns.'],
  'intro.akce': ['Degustace, živá hudba a speciální večeře.', 'Tastings, live music and special dinners.', 'Verkostungen, Live-Musik und besondere Abendessen.'],
  'intro.prace': ['Hledáme kuchaře, číšníky a další kolegy.', 'We are looking for cooks, waiters and more.', 'Wir suchen Köche, Kellner und weitere Kollegen.'],
} satisfies Record<string, Entry>;

export type TextKey = keyof typeof T;

/** An interface text in a language; {x} is replaced by the value. */
export function t(lang: Lang, key: TextKey | string, x?: string | number): string {
  const entry = (T as Record<string, Entry>)[key];
  const text = entry ? entry[KNOWN.indexOf(lang)] || entry[0] : key;
  return x === undefined ? text : text.replace('{x}', String(x));
}

export function hasText(key: string): boolean {
  return key in T;
}
