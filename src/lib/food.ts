import type { Lang } from './i18n';

/** The 14 EU allergens (regulation 1169/2011), same numbers as the CMS modules. */
export const ALLERGENS: Record<number, [string, string, string]> = {
  1: ['Obiloviny obsahující lepek', 'Cereals containing gluten', 'Glutenhaltiges Getreide'],
  2: ['Korýši', 'Crustaceans', 'Krebstiere'],
  3: ['Vejce', 'Eggs', 'Eier'],
  4: ['Ryby', 'Fish', 'Fisch'],
  5: ['Arašídy', 'Peanuts', 'Erdnüsse'],
  6: ['Sója', 'Soybeans', 'Soja'],
  7: ['Mléko', 'Milk', 'Milch'],
  8: ['Skořápkové plody', 'Nuts', 'Schalenfrüchte'],
  9: ['Celer', 'Celery', 'Sellerie'],
  10: ['Hořčice', 'Mustard', 'Senf'],
  11: ['Sezam', 'Sesame', 'Sesam'],
  12: ['Oxid siřičitý a siřičitany', 'Sulphites', 'Sulfite'],
  13: ['Vlčí bob', 'Lupin', 'Lupinen'],
  14: ['Měkkýši', 'Molluscs', 'Weichtiere'],
};

export const DIETS: Record<string, { label: [string, string, string]; schema: string }> = {
  vegan: { label: ['Veganské', 'Vegan', 'Vegan'], schema: 'https://schema.org/VeganDiet' },
  vegetarian: { label: ['Vegetariánské', 'Vegetarian', 'Vegetarisch'], schema: 'https://schema.org/VegetarianDiet' },
  gluten_free: { label: ['Bez lepku', 'Gluten free', 'Glutenfrei'], schema: 'https://schema.org/GlutenFreeDiet' },
  lactose_free: { label: ['Bez laktózy', 'Lactose free', 'Laktosefrei'], schema: 'https://schema.org/LowLactoseDiet' },
  spicy: { label: ['Pálivé', 'Spicy', 'Scharf'], schema: '' },
};

const IDX: Record<Lang, number> = { cs: 0, en: 1, de: 2 };

/** Allergen numbers from "1, 3,7" or "1a,7", sorted, unknown numbers dropped. */
export function parseAllergens(text?: string): number[] {
  const nums = (text ?? '').match(/\d+/g)?.map(Number).filter((n) => n in ALLERGENS) ?? [];
  return [...new Set(nums)].sort((a, b) => a - b);
}

export function parseDiets(text?: string): string[] {
  const keys = (text ?? '').split(',').map((k) => k.trim().toLowerCase().replace(/[- ]/g, '_'));
  return Object.keys(DIETS).filter((k) => keys.includes(k));
}

export function allergenName(n: number, lang: Lang): string {
  return ALLERGENS[n]?.[IDX[lang]] ?? '';
}

export function dietName(key: string, lang: Lang): string {
  return DIETS[key]?.label[IDX[lang]] ?? key;
}

/** "289 Kč", "1 290,- Kč", "€12.50" -> "289", "1290", "12.50" for structured data. */
export function priceNumber(text?: string): string {
  const m = (text ?? '').replace(/\s/g, '').match(/\d+(?:[.,]\d{1,2})?/);
  return m ? m[0].replace(',', '.') : '';
}

export function priceCurrency(text?: string): string {
  if (/€|eur/i.test(text ?? '')) return 'EUR';
  return 'CZK';
}
