import { dayDate } from '@/lib/format';
import { LOCALES, t } from '@/lib/i18n';
import { currentLang } from '@/lib/lang';
import type { Item } from '@/lib/types';

function day(value: string, locale: string): string {
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'numeric' }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))) : dayDate(value, locale);
}

/** Holiday hours and closures (rest_notices in the CMS). */
export async function Notices({ notices }: { notices: Item[] }) {
  const lang = await currentLang();
  const locale = LOCALES[lang];
  return (
    <ul className="special-hours">
      {notices.map((n) => {
        const f = n.fields;
        const dates = f.to && f.to !== f.from ? `${day(f.from, locale)} – ${day(f.to, locale)}` : day(f.from, locale);
        const hours = f.closed ? t(lang, 'closed') : [f.opens, f.closes].filter(Boolean).join('–');
        return <li key={n.id}><strong>{dates}</strong>{hours && ` ${hours}`}: {n.title}</li>;
      })}
    </ul>
  );
}
