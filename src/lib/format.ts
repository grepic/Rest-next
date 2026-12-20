/** "2027-01-20" -> "20. 1. 2027" */
export function czDate(value?: string): string {
  const m = value?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${+m[3]}. ${+m[2]}. ${m[1]}` : value ?? '';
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
