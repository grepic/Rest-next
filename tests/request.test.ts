import { describe, expect, it } from 'vitest';
import { menuIsCurrent, validate } from '../src/lib/request';
import type { RequestInput } from '../src/lib/types';

const NOW = 1800000000;
const base: RequestInput = {
  type: 'table', name: 'Jana', email: 'jana@example.cz', phone: '+420 777 123 456', date: '2027-01-20', time: '19:30',
  people: '4', venue: '1', item: '', message: '', consent: '1', website: '', started: String(NOW - 30),
};

describe('validate', () => {
  it('accepts a valid table reservation', () => {
    expect(validate(base, NOW, '2027-01-15')).toEqual({ errors: {}, spam: false });
  });
  it('uses the same error codes as the CMS', () => {
    const r = validate({ ...base, name: '', email: 'x', phone: 'call me', date: '2027-01-10', time: '25:00', people: '0', consent: '' }, NOW, '2027-01-15');
    expect(r.errors).toEqual({ name: 'name_required', email: 'email_invalid', phone: 'phone_invalid', date: 'date_past', time: 'time_invalid', people: 'people_invalid', consent: 'consent_required' });
    expect(validate({ ...base, date: '2027-02-30' }, NOW, '2027-01-15').errors.date).toBe('date_invalid');
  });
  it('needs no date for a voucher', () => {
    expect(validate({ ...base, type: 'voucher', date: '', time: '', people: '' }, NOW, '2027-01-15').errors).toEqual({});
  });
  it('catches bots', () => {
    expect(validate({ ...base, website: 'x' }, NOW, '2027-01-15').spam).toBe(true);
    expect(validate({ ...base, started: String(NOW - 1) }, NOW, '2027-01-15').spam).toBe(true);
  });
});

describe('menuIsCurrent', () => {
  it('handles open and closed ranges', () => {
    expect(menuIsCurrent(undefined, undefined, '2027-01-15')).toBe(true);
    expect(menuIsCurrent('2027-01-15', '2027-01-15', '2027-01-15')).toBe(true);
    expect(menuIsCurrent('2000-01-01', '2000-01-02', '2027-01-15')).toBe(false);
  });
});
