/** "2027-01-20" -> "Jan 20, 2027" (en-US), "20. 1. 2027" (cs-CZ). */
export function dayDate(value: string | undefined, locale = 'en-US'): string {
  const m = value?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))) : value ?? '';
}

export function lines(text?: string): string[] {
  return (text ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
}

export function isSafeUrl(value?: string): value is string {
  return !!value && /^(https?:|mailto:|tel:|\/|#)/i.test(value);
}

/** "3" -> "3 osoby", Czech plural forms. */
export function plural(n: number, one: string, few: string, many: string): string {
  return `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
}

/** A date or date and time for people, in a language and time zone. */
export function humanDate(value: string | undefined, locale: string, timeZone: string, ms: number): string {
  if (!value || Number.isNaN(ms)) return value ?? '';
  const withTime = /T\d{2}:\d{2}/.test(value);
  return new Intl.DateTimeFormat(locale, {
    timeZone, weekday: 'short', day: 'numeric', month: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(new Date(ms));
}
