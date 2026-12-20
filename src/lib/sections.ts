import type { Section } from './types';

/** Content model shared with rest-wordpress (meta rest_<key>) and rest-drupal (field_<type>_<key>). */
export const SECTIONS: Section[] = [
  {
    path: 'podniky', type: 'rest_venue', label: 'Naše podniky', singular: 'Podnik', schema: 'Restaurant',
    intro: 'Restaurace, bary a kavárny naší skupiny.',
    fields: {
      kind: { label: 'Druh', type: 'select', options: { Restaurant: 'Restaurace', BarOrPub: 'Bar', CafeOrCoffeeShop: 'Kavárna', Winery: 'Vinárna' } },
      tagline: { label: 'Popis', type: 'text' },
      address: { label: 'Adresa', type: 'textarea' },
      hours: { label: 'Otevírací doba', type: 'textarea' },
      phone: { label: 'Telefon', type: 'tel' },
      email: { label: 'E-mail', type: 'email' },
      map_url: { label: 'Mapa', type: 'url' },
      video_url: { label: 'Video', type: 'url' },
      instagram: { label: 'Instagram', type: 'url' },
      facebook: { label: 'Facebook', type: 'url' },
      // rest_ordering
      order_wolt: { label: 'Wolt', type: 'url' },
      order_foodora: { label: 'Foodora', type: 'url' },
      order_bolt_food: { label: 'Bolt Food', type: 'url' },
      order_eshop: { label: 'Objednávka online', type: 'url' },
      pickup_hours: { label: 'Výdej s sebou', type: 'textarea' },
      booking_url: { label: 'Rezervační systém', type: 'url' },
    },
  },
  {
    path: 'menu', type: 'rest_menu', label: 'Menu', singular: 'Menu', schema: 'Menu',
    intro: 'Aktuální jídelní a nápojové lístky.',
    fields: {
      venue: { label: 'Podnik', type: 'post' },
      kind: { label: 'Druh', type: 'select', options: { a_la_carte: 'Stálý jídelní lístek', daily: 'Denní menu', drinks: 'Nápojový lístek', seasonal: 'Sezónní menu', group: 'Menu pro skupiny' } },
      file: { label: 'PDF', type: 'attachment' },
      valid_from: { label: 'Platí od', type: 'date' },
      valid_to: { label: 'Platí do', type: 'date' },
    },
  },
  {
    path: 'poukazy', type: 'rest_voucher', label: 'Dárkové poukazy', singular: 'Poukaz', schema: 'Offer',
    intro: 'Darujte večer u nás.',
    fields: {
      venue: { label: 'Podnik', type: 'post' },
      price: { label: 'Cena', type: 'text' },
      validity: { label: 'Platnost', type: 'text' },
      buy_url: { label: 'Koupit online', type: 'url' },
    },
  },
  {
    path: 'pronajem', type: 'rest_space', label: 'Pronájem prostor', singular: 'Prostor', schema: 'EventVenue',
    intro: 'Firemní akce, oslavy a svatby až pro 200 hostů.',
    fields: {
      venue: { label: 'Podnik', type: 'post' },
      capacity_seated: { label: 'Míst k sezení', type: 'number' },
      capacity_standing: { label: 'Míst ve stoje', type: 'number' },
      area: { label: 'Velikost (m²)', type: 'number' },
      amenities: { label: 'Vybavení', type: 'textarea' },
      price: { label: 'Cena', type: 'text' },
      floorplan: { label: 'Půdorys', type: 'attachment' },
    },
  },
  {
    path: 'apartmany', type: 'rest_apartment', label: 'Ubytování', singular: 'Apartmán', schema: 'Apartment',
    intro: 'Přespěte u nás.',
    fields: {
      venue: { label: 'Podnik', type: 'post' },
      guests: { label: 'Počet osob', type: 'number' },
      beds: { label: 'Lůžka', type: 'text' },
      area: { label: 'Velikost (m²)', type: 'number' },
      amenities: { label: 'Vybavení', type: 'textarea' },
      price: { label: 'Cena za noc', type: 'text' },
      booking_url: { label: 'Rezervovat', type: 'url' },
    },
  },
  {
    path: 'jidla', type: 'rest_dish', label: 'Jídla', singular: 'Jídlo', schema: 'MenuItem', listed: false,
    intro: '',
    fields: {
      menu: { label: 'Menu', type: 'post' },
      section: { label: 'Oddíl', type: 'text' },
      price: { label: 'Cena', type: 'text' },
      portion: { label: 'Porce', type: 'text' },
      allergens: { label: 'Alergeny', type: 'text' },
      diet: { label: 'Dieta', type: 'text' },
      weight: { label: 'Pořadí', type: 'number' },
    },
  },
  {
    path: 'akce', type: 'rest_event', label: 'Akce', singular: 'Akce', schema: 'Event',
    intro: 'Degustace, živá hudba a speciální večeře.',
    fields: {
      venue: { label: 'Podnik', type: 'post' },
      start: { label: 'Začátek', type: 'datetime' },
      end: { label: 'Konec', type: 'datetime' },
      price: { label: 'Cena', type: 'text' },
      booking_url: { label: 'Vstupenky', type: 'url' },
    },
  },
  {
    path: 'oznameni', type: 'rest_notice', label: 'Oznámení', singular: 'Oznámení', schema: 'OpeningHoursSpecification', listed: false,
    intro: '',
    fields: {
      venue: { label: 'Podnik', type: 'post' },
      from: { label: 'Od', type: 'date' },
      to: { label: 'Do', type: 'date' },
      closed: { label: 'Zavřeno', type: 'checkbox' },
      opens: { label: 'Otevírá', type: 'text' },
      closes: { label: 'Zavírá', type: 'text' },
      banner: { label: 'Pruh nahoře', type: 'checkbox' },
    },
  },
  {
    path: 'prace', type: 'rest_job', label: 'Práce u nás', singular: 'Pozice', schema: 'JobPosting',
    intro: 'Hledáme kuchaře, číšníky a další kolegy.',
    fields: {
      venue: { label: 'Podnik', type: 'post' },
      employment: { label: 'Úvazek', type: 'select', options: { FULL_TIME: 'Plný úvazek', PART_TIME: 'Částečný úvazek', TEMPORARY: 'Sezónní nebo brigáda' } },
      pay: { label: 'Mzda', type: 'text' },
      apply_email: { label: 'Životopis na', type: 'email' },
      valid_through: { label: 'Do', type: 'date' },
    },
  },
];

export function section(path: string): Section {
  const s = SECTIONS.find((x) => x.path === path);
  if (!s) throw new Error(`Unknown section ${path}`);
  return s;
}

export function sectionByPath(path: string): Section | undefined {
  return SECTIONS.find((x) => x.path === path);
}
