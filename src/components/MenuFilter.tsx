'use client';

import { useEffect, useRef, useState } from 'react';
import { DIETS, fits, US_ALLERGENS } from '@/lib/food';

type Labels = { avoid: string; only: string; none: string; note: string; shown: string };

/**
 * "Leave out peanuts / show only vegan" above a US menu. The dishes are in the
 * page already; this hides those that do not fit, so the menu still works without JavaScript.
 */
export function MenuFilter({ allergens, diets, labels }: { allergens: Array<[string, string]>; diets: Array<[string, string]>; labels: Labels }) {
  const ref = useRef<HTMLFormElement>(null);
  const [avoid, setAvoid] = useState<string[]>([]);
  const [need, setNeed] = useState<string[]>([]);
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const root = ref.current?.closest('.dishes');
    if (!root) return;
    let count = 0;
    root.querySelectorAll<HTMLElement>('li[data-dish]').forEach((li) => {
      const ok = fits(li.dataset.allergens, li.dataset.diet, avoid, need);
      li.hidden = !ok;
      if (ok) count++;
    });
    root.querySelectorAll<HTMLElement>('.dish-group').forEach((g) => {
      g.hidden = !g.querySelector('li[data-dish]:not([hidden])');
    });
    setShown(avoid.length || need.length ? count : null);
  }, [avoid, need]);

  const toggle = (list: string[], set: (v: string[]) => void, key: string) => set(list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);
  return (
    <form ref={ref} className="dish-filter" onSubmit={(e) => e.preventDefault()}>
      <fieldset>
        <legend>{labels.avoid}</legend>
        {allergens.filter(([k]) => k in US_ALLERGENS).map(([k, name]) => (
          <label key={k}><input type="checkbox" name="avoid" value={k} checked={avoid.includes(k)} onChange={() => toggle(avoid, setAvoid, k)} /> {name}</label>
        ))}
      </fieldset>
      <fieldset>
        <legend>{labels.only}</legend>
        {diets.filter(([k]) => k in DIETS).map(([k, name]) => (
          <label key={k}><input type="checkbox" name="diet" value={k} checked={need.includes(k)} onChange={() => toggle(need, setNeed, k)} /> {name}</label>
        ))}
      </fieldset>
      <p className="meta" role="status" aria-live="polite">
        {shown === null ? '' : shown === 0 ? labels.none : labels.shown.replace('{x}', String(shown))}
        {avoid.length > 0 && <> {labels.note}</>}
      </p>
    </form>
  );
}
