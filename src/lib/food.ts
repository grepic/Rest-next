import type { Lang } from './i18n';

/** US major food allergens (FALCPA and the FASTER Act), written as words. Same keys as the CMS modules. */
export const US_ALLERGENS: Record<string, [string, string]> = {
  milk: ['Milk', 'Leche'],
  egg: ['Eggs', 'Huevo'],
  fish: ['Fish', 'Pescado'],
  shellfish: ['Crustacean shellfish', 'Mariscos'],
  tree_nuts: ['Tree nuts', 'Nueces'],
  peanuts: ['Peanuts', 'Cacahuates'],
  wheat: ['Wheat', 'Trigo'],
  soy: ['Soy', 'Soya'],
  sesame: ['Sesame', 'Ajonjolí'],
};

const US_ALIASES: Record<string, string> = {
  dairy: 'milk', eggs: 'egg', crustacean: 'shellfish', crustaceans: 'shellfish', nuts: 'tree_nuts', 'tree nuts': 'tree_nuts',
  'tree nut': 'tree_nuts', peanut: 'peanuts', gluten: 'wheat', soybean: 'soy', soybeans: 'soy', soya: 'soy',
};

/** The 14 EU allergens (regulation 1169/2011), same numbers as the CMS modules: [en, es, cs, de]. */
export const ALLERGENS: Record<number, [string, string, string, string]> = {
  1: ['Cereals containing gluten', 'Cereales con gluten', 'Obiloviny obsahující lepek', 'Glutenhaltiges Getreide'],
  2: ['Crustaceans', 'Crustáceos', 'Korýši', 'Krebstiere'],
  3: ['Eggs', 'Huevos', 'Vejce', 'Eier'],
  4: ['Fish', 'Pescado', 'Ryby', 'Fisch'],
  5: ['Peanuts', 'Cacahuates', 'Arašídy', 'Erdnüsse'],
  6: ['Soybeans', 'Soya', 'Sója', 'Soja'],
  7: ['Milk', 'Leche', 'Mléko', 'Milch'],
  8: ['Nuts', 'Frutos de cáscara', 'Skořápkové plody', 'Schalenfrüchte'],
  9: ['Celery', 'Apio', 'Celer', 'Sellerie'],
  10: ['Mustard', 'Mostaza', 'Hořčice', 'Senf'],
  11: ['Sesame', 'Sésamo', 'Sezam', 'Sesam'],
  12: ['Sulphites', 'Sulfitos', 'Oxid siřičitý a siřičitany', 'Sulfite'],
  13: ['Lupin', 'Altramuces', 'Vlčí bob', 'Lupinen'],
  14: ['Molluscs', 'Moluscos', 'Měkkýši', 'Weichtiere'],
};

export const DIETS: Record<string, { label: [string, string, string, string]; schema: string }> = {
  vegan: { label: ['Vegan', 'Vegano', 'Veganské', 'Vegan'], schema: 'https://schema.org/VeganDiet' },
  vegetarian: { label: ['Vegetarian', 'Vegetariano', 'Vegetariánské', 'Vegetarisch'], schema: 'https://schema.org/VegetarianDiet' },
  gluten_free: { label: ['Gluten free', 'Sin gluten', 'Bez lepku', 'Glutenfrei'], schema: 'https://schema.org/GlutenFreeDiet' },
  lactose_free: { label: ['Lactose free', 'Sin lactosa', 'Bez laktózy', 'Laktosefrei'], schema: 'https://schema.org/LowLactoseDiet' },
  dairy_free: { label: ['Dairy free', 'Sin lácteos', 'Bez mléčných výrobků', 'Milchfrei'], schema: '' },
  nut_free: { label: ['Nut free', 'Sin nueces', 'Bez ořechů', 'Nussfrei'], schema: '' },
  halal: { label: ['Halal', 'Halal', 'Halal', 'Halal'], schema: 'https://schema.org/HalalDiet' },
  kosher: { label: ['Kosher', 'Kosher', 'Košer', 'Koscher'], schema: 'https://schema.org/KosherDiet' },
  spicy: { label: ['Spicy', 'Picante', 'Pálivé', 'Scharf'], schema: '' },
};

const IDX: Record<Lang, number> = { en: 0, es: 1, cs: 2, de: 3 };

/** US allergen keys in the usual order from "Milk, eggs and tree nuts". */
export function parseUsAllergens(text?: string): string[] {
  const found = new Set<string>();
  for (const raw of (text ?? '').toLowerCase().split(/\s*[,;/]\s*|\s+and\s+/)) {
    const w = raw.trim().replace(/\.$/, '');
    const key = US_ALIASES[w] ?? w.replace(/ /g, '_');
    if (key in US_ALLERGENS) found.add(key);
  }
  return Object.keys(US_ALLERGENS).filter((k) => found.has(k));
}

export function usAllergenName(key: string, lang: Lang): string {
  return US_ALLERGENS[key]?.[lang === 'es' ? 1 : 0] ?? '';
}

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

/** "$18", "$1,290", "289 Kč", "12,50 €" -> "18.00", "1290.00", "289.00", "12.50" for structured data. */
export function priceNumber(text?: string): string {
  let p = (text ?? '').replace(/[^\d.,]/g, '');
  if (!p) return '';
  if (/,\d{2}$/.test(p) && !p.includes('.')) p = p.replace(',', '.');
  p = p.replace(/,/g, '');
  const n = Number(p);
  return p && Number.isFinite(n) ? n.toFixed(2) : '';
}

/** Currency of a price as written, or the market's. */
export function priceCurrency(text: string | undefined, fallback = 'USD'): string {
  if (/€|eur/i.test(text ?? '')) return 'EUR';
  if (/kč|czk/i.test(text ?? '')) return 'CZK';
  if (/\$|usd/i.test(text ?? '')) return 'USD';
  return fallback;
}

/**
 * Whether a dish suits a guest who avoids some US allergens and wants some diet labels.
 * A dish with no allergen information never passes an allergen filter: unknown is not safe.
 * Write "none" on a dish that was checked and has no major allergens. Same rules as Allergens::fits().
 */
export function fits(allergens: string | undefined, diet: string | undefined, avoid: string[], need: string[]): boolean {
  const a = avoid.filter((k) => k in US_ALLERGENS);
  if (a.length) {
    const text = (allergens ?? '').trim().toLowerCase();
    if (!text) return false;
    const has = parseUsAllergens(text);
    if (a.some((k) => has.includes(k))) return false;
  }
  const diets = parseDiets(diet);
  return need.filter((k) => k in DIETS).every((k) => diets.includes(k));
}

/** Nutrition facts of a dish: [key, value with unit]. */
export const NUTRITION: Array<[string, string]> = [['sodium', 'mg'], ['fat', 'g'], ['sat_fat', 'g'], ['carbs', 'g'], ['sugars', 'g'], ['protein', 'g']];
