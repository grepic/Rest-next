import { groupDishes } from '@/lib/content';
import { allergenName, dietName, parseAllergens, parseDiets } from '@/lib/food';
import { t } from '@/lib/i18n';
import { currentLang } from '@/lib/lang';
import type { Item } from '@/lib/types';

/** A menu's dishes by section with price, portion, diet labels and allergens, then the legend. */
export async function Dishes({ menu, dishes }: { menu: Item; dishes: Item[] }) {
  const lang = await currentLang();
  const groups = groupDishes(dishes, menu);
  if (!groups.length) return null;
  const used = new Set<number>();
  return (
    <div className="dishes">
      {groups.map(([name, list]) => (
        <section key={name || '-'} className="dish-group">
          {name && <h2>{name}</h2>}
          <ul className="dish-list">
            {list.map((d) => {
              const allergens = parseAllergens(d.fields.allergens);
              allergens.forEach((n) => used.add(n));
              const diets = parseDiets(d.fields.diet).map((k) => dietName(k, lang));
              const info = [d.fields.portion, diets.join(', ')].filter(Boolean).join(' · ');
              return (
                <li key={d.id}>
                  <div className="dish-head"><span className="dish-name">{d.title}</span><span className="dish-price">{d.fields.price}</span></div>
                  {d.summary && <p>{d.summary}</p>}
                  {(info || allergens.length > 0) && (
                    <p className="meta">
                      {info}
                      {allergens.length > 0 && <> <abbr title={allergens.map((n) => allergenName(n, lang)).join(', ')} className="allergens">({allergens.join(', ')})</abbr></>}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {used.size > 0 && (
        <details className="allergen-legend">
          <summary>{t(lang, 'allergens')}</summary>
          <p className="meta">{t(lang, 'allergenNote')}</p>
          <ol>{Array.from({ length: 14 }, (_, i) => i + 1).map((n) => <li key={n} value={n}>{allergenName(n, lang)}</li>)}</ol>
        </details>
      )}
    </div>
  );
}
