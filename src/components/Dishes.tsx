import { siteConfig } from '@/lib/config';
import { groupDishes } from '@/lib/content';
import { allergenName, dietName, NUTRITION, parseAllergens, parseDiets, parseUsAllergens, US_ALLERGENS, usAllergenName } from '@/lib/food';
import { MenuFilter } from './MenuFilter';
import { t } from '@/lib/i18n';
import { currentLang } from '@/lib/lang';
import type { Item } from '@/lib/types';

/**
 * A menu's dishes by section with price, portion, calories, diet labels and allergens.
 * US market: "Contains: milk, wheat", the allergy notice, the raw-food advisory and the
 * calorie statement. EU market: allergen numbers and the 1–14 legend.
 */
export async function Dishes({ menu, dishes }: { menu: Item; dishes: Item[] }) {
  const lang = await currentLang();
  const us = siteConfig().market === 'us';
  const groups = groupDishes(dishes, menu);
  if (!groups.length) return null;
  const used = new Set<number>();
  let raw = false;
  let kcal = false;
  return (
    <div className="dishes">
      {us && (
        <MenuFilter
          allergens={Object.keys(US_ALLERGENS).map((k) => [k, usAllergenName(k, lang)])}
          diets={['vegan', 'vegetarian', 'gluten_free', 'dairy_free', 'halal', 'kosher'].map((k) => [k, dietName(k, lang)])}
          labels={{ avoid: t(lang, 'filterAvoid'), only: t(lang, 'filterOnly'), none: t(lang, 'filterNone'), note: t(lang, 'filterNote'), shown: t(lang, 'filterShown') }}
        />
      )}
      {groups.map(([name, list]) => (
        <section key={name || '-'} className="dish-group">
          {name && <h2>{name}</h2>}
          <ul className="dish-list">
            {list.map((d) => {
              const f = d.fields;
              const isRaw = f.raw === '1';
              raw ||= isRaw;
              kcal ||= !!f.calories;
              const diets = parseDiets(f.diet).map((k) => dietName(k, lang));
              const info = [f.portion, f.calories ? t(lang, 'cal', Number(f.calories).toLocaleString('en-US')) : '', diets.join(', ')].filter(Boolean).join(' · ');
              let allergens: React.ReactNode = null;
              if (us) {
                const keys = parseUsAllergens(f.allergens);
                if (keys.length) allergens = <span className="allergens">{t(lang, 'contains', keys.map((k) => usAllergenName(k, lang)).join(', '))}</span>;
              } else {
                const nums = parseAllergens(f.allergens);
                nums.forEach((n) => used.add(n));
                if (nums.length) allergens = <abbr title={nums.map((n) => allergenName(n, lang)).join(', ')} className="allergens">({nums.join(', ')})</abbr>;
              }
              return (
                <li key={d.id} data-dish="" data-allergens={f.allergens ?? ''} data-diet={f.diet ?? ''}>
                  <div className="dish-head"><span className="dish-name">{d.title}{isRaw ? '*' : ''}</span><span className="dish-price">{f.price}</span></div>
                  {d.summary && <p>{d.summary}</p>}
                  {(info || allergens) && <p className="meta">{info}{info && allergens ? ' ' : ''}{allergens}</p>}
                  {NUTRITION.some(([k]) => f[k]) && (
                    <details className="nutrition">
                      <summary>{t(lang, 'nutrition')}</summary>
                      <dl>{NUTRITION.filter(([k]) => f[k]).map(([k, unit]) => <div key={k}><dt>{t(lang, `nutrition.${k}`)}</dt><dd>{Number(f[k]).toLocaleString('en-US')} {unit}</dd></div>)}</dl>
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {us && <p className="meta allergy-notice">{t(lang, 'allergyNotice')}</p>}
      {!us && used.size > 0 && (
        <details className="allergen-legend">
          <summary>{t(lang, 'allergens')}</summary>
          <p className="meta">{t(lang, 'allergenNote')}</p>
          <ol>{Array.from({ length: 14 }, (_, i) => i + 1).map((n) => <li key={n} value={n}>{allergenName(n, lang)}</li>)}</ol>
        </details>
      )}
      {raw && <p className="meta">{t(lang, 'rawAdvisory')}</p>}
      {kcal && <p className="meta">{t(lang, 'calorieNote')}</p>}
    </div>
  );
}
