import type { RequestInput, RequestType } from './types';

/** Same rules as Request::validate() in rest-wordpress and rest-drupal. */
export const TYPES: RequestType[] = ['table', 'voucher', 'rental', 'catering', 'apartment', 'other'];
export const TYPE_LABELS: Record<RequestType, string> = {
  table: 'Table reservation', voucher: 'Gift card', rental: 'Private event', catering: 'Catering', apartment: 'Accommodation', other: 'Other question',
};
export const ERROR_TEXT: Record<string, string> = {
  name_required: 'Please enter your name.',
  email_invalid: 'Please enter an email like name@example.com.',
  phone_invalid: 'Please enter the phone in digits, e.g. (555) 123-4567.',
  date_invalid: 'Please choose a date.',
  date_past: 'Please choose today or a later date.',
  time_invalid: 'Please choose a time.',
  people_invalid: 'Please enter the party size.',
  consent_required: 'Please tick the consent so we can reply.',
  too_many: 'Too many requests. Please try again in an hour or call us.',
  failed: 'The request could not be sent. Please try again or call us.',
};
export const MIN_SECONDS = 3;

export function fromForm(form: FormData): RequestInput {
  const g = (k: string) => String(form.get(k) ?? '');
  const type = TYPES.includes(g('type') as RequestType) ? (g('type') as RequestType) : 'table';
  return {
    type, name: g('name'), email: g('email'), phone: g('phone'), date: g('date'), time: g('time'), people: g('people'),
    venue: g('venue'), item: g('item'), message: g('message'), consent: g('consent'), website: g('website'), started: g('started'),
  };
}

export function validate(input: RequestInput, nowSeconds: number, today: string): { errors: Record<string, string>; spam: boolean } {
  const raw = (k: keyof RequestInput) => String(input[k] ?? '');
  const clean = (s: string, max = 200) => s.replace(/\s+/g, ' ').trim().slice(0, max);
  input = Object.fromEntries((['type', 'name', 'email', 'phone', 'date', 'time', 'people', 'venue', 'item', 'message', 'consent', 'website', 'started'] as const).map((k) => [k, raw(k)])) as unknown as RequestInput;
  const errors: Record<string, string> = {};
  if (!clean(input.name, 120)) errors.name = 'name_required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(input.email, 190))) errors.email = 'email_invalid';
  const phone = clean(input.phone, 40);
  if (phone && !/^\+?[\d\s().\/-]{6,}$/.test(phone)) errors.phone = 'phone_invalid';
  if (['table', 'rental', 'catering', 'apartment'].includes(input.type)) {
    const d = clean(input.date, 10);
    const m = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const real = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toISOString().slice(0, 10) === d;
    if (!real) errors.date = 'date_invalid';
    else if (d < today) errors.date = 'date_past';
  }
  if (input.type === 'table') {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(clean(input.time, 5))) errors.time = 'time_invalid';
    const p = parseInt(input.people, 10);
    if (!(p >= 1 && p <= 200)) errors.people = 'people_invalid';
  }
  if (input.consent !== '1') errors.consent = 'consent_required';
  const started = parseInt(input.started, 10) || 0;
  const spam = input.website.trim() !== '' || (started > 0 && nowSeconds - started < MIN_SECONDS);
  return { errors, spam };
}

/** Today as Y-m-d in a time zone. */
export function todayIn(timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Whether a menu is valid on a day. */
export function menuIsCurrent(from: string | undefined, to: string | undefined, day: string): boolean {
  return (!from || from <= day) && (!to || to >= day);
}
