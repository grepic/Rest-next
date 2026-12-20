/**
 * Turns opening hours written for people ("Po–Pá 11:00–23:00", "Mon-Fri 11-23",
 * "Denně 8:00–19:00") into schema.org OpeningHoursSpecification. Same rules as
 * OpeningHours.php in rest-wordpress and rest-drupal.
 */

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TOKENS: Record<string, number> = {
  po: 0, pondeli: 0, mo: 0, mon: 0, monday: 0, montag: 0,
  ut: 1, utery: 1, tu: 1, tue: 1, tuesday: 1, di: 1, dienstag: 1,
  st: 2, streda: 2, we: 2, wed: 2, wednesday: 2, mi: 2, mittwoch: 2,
  ct: 3, ctvrtek: 3, th: 3, thu: 3, thursday: 3, do: 3, donnerstag: 3,
  pa: 4, patek: 4, fr: 4, fri: 4, friday: 4, freitag: 4,
  so: 5, sobota: 5, sa: 5, sat: 5, saturday: 5, samstag: 5,
  ne: 6, nedele: 6, su: 6, sun: 6, sunday: 6, sonntag: 6,
};

export interface HoursSpec { dayOfWeek: string[]; opens: string; closes: string }

function fold(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[–—]/g, '-');
}

function time(t: string): string | null {
  const m = t.match(/^(\d{1,2})(?:[:.](\d{2}))?$/);
  if (!m) return null;
  const h = +m[1];
  const i = +(m[2] ?? 0);
  return h <= 24 && i < 60 ? `${String(h === 24 ? 0 : h).padStart(2, '0')}:${String(i).padStart(2, '0')}` : null;
}

export function parseHours(text?: string): HoursSpec[] {
  const out: HoursSpec[] = [];
  for (const raw of (text ?? '').split(/\r?\n/)) {
    const line = fold(raw).trim();
    if (!line || /zavreno|closed|geschlossen/.test(line)) continue;
    const tm = line.match(/(\d{1,2}(?:[:.]\d{2})?)\s*-\s*(\d{1,2}(?:[:.]\d{2})?)\s*$/);
    if (!tm || tm.index === undefined) continue;
    const opens = time(tm[1]);
    const closes = time(tm[2]);
    const days = line.slice(0, tm.index).replace(/^[\s:]+|[\s:]+$/g, '');
    if (!opens || !closes) continue;
    let idx: number[] = [];
    if (days === '' || /^(denne|daily|kazdy den|every day|taglich)$/.test(days)) {
      idx = [0, 1, 2, 3, 4, 5, 6];
    } else {
      let bad = false;
      for (const part of days.split(/\s*[,;]\s*|\s+a\s+|\s+and\s+|\s+und\s+/)) {
        const [x, y] = part.split('-').map((s) => s.trim().replace(/\.$/, ''));
        const a = TOKENS[x];
        const b = y === undefined ? a : TOKENS[y];
        if (a === undefined || b === undefined) { bad = true; break; }
        for (let i = a; ; i = (i + 1) % 7) {
          idx.push(i);
          if (i === b) break;
        }
      }
      if (bad) continue;
    }
    out.push({ dayOfWeek: [...new Set(idx)].map((i) => DAYS[i]), opens, closes });
  }
  return out;
}

export function hoursSchema(text?: string): Array<Record<string, unknown>> {
  return parseHours(text).map((s) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: s.dayOfWeek.map((d) => `https://schema.org/${d}`),
    opens: s.opens,
    closes: s.closes,
  }));
}
