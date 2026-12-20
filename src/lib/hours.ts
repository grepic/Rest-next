/**
 * Turns opening hours written for people ("Mon thru Thu 11am–10pm",
 * "Weekends 10:30 AM - 3 PM", "Po–Pá 11:00–23:00") into schema.org
 * OpeningHoursSpecification. Same rules as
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
  tues: 1, thur: 3, thurs: 3,
};
const GROUPS: Record<string, number[]> = { weekdays: [0, 1, 2, 3, 4], weekends: [5, 6], weekend: [5, 6] };
const T = '(?:\\d{1,2}(?:[:.]\\d{2})?\\s*(?:a\\.?m\\.?|p\\.?m\\.?|a|p)?|noon|midnight)';
const RANGE = new RegExp(`(${T})\\s*(?:-|to|until)\\s*(${T})\\s*$`);

export interface HoursSpec { dayOfWeek: string[]; opens: string; closes: string }

function fold(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[–—]/g, '-');
}

function time(raw: string): string | null {
  const t = raw.trim();
  if (t === 'noon') return '12:00';
  if (t === 'midnight') return '00:00';
  const m = t.match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?m\.?|p\.?m\.?|a|p)?$/);
  if (!m) return null;
  let h = +m[1];
  const i = +(m[2] ?? 0);
  if (m[3]) {
    if (h < 1 || h > 12) return null;
    h = (h === 12 ? 0 : h) + (m[3][0] === 'p' ? 12 : 0);
  }
  return h <= 24 && i < 60 ? `${String(h === 24 ? 0 : h).padStart(2, '0')}:${String(i).padStart(2, '0')}` : null;
}

export function parseHours(text?: string): HoursSpec[] {
  const out: HoursSpec[] = [];
  for (const raw of (text ?? '').split(/\r?\n/)) {
    const line = fold(raw).trim();
    if (!line || /zavreno|closed|geschlossen/.test(line)) continue;
    const tm = line.match(RANGE);
    if (!tm || tm.index === undefined) continue;
    const opens = time(tm[1]);
    const closes = time(tm[2]);
    const days = line.slice(0, tm.index).replace(/^[\s:]+|[\s:]+$/g, '').replace(/\s+(thru|through|to)\s+/g, '-');
    if (!opens || !closes) continue;
    let idx: number[] = [];
    if (days === '' || /^(denne|daily|kazdy den|every ?day|7 days( a week)?|open daily|taglich)$/.test(days)) {
      idx = [0, 1, 2, 3, 4, 5, 6];
    } else {
      let bad = false;
      for (const part of days.split(/\s*[,;&]\s*|\s+a\s+|\s+and\s+|\s+und\s+/)) {
        if (GROUPS[part]) { idx.push(...GROUPS[part]); continue; }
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
