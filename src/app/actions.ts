'use server';

import { fromForm, todayIn, validate } from '@/lib/request';
import { createSource, TIME_ZONE } from '@/lib/source';

export interface FormState {
  status: 'idle' | 'sent' | 'error';
  errors: Record<string, string>;
  values: Record<string, string>;
}

/** Checks the request here first, then lets the CMS validate and store it. */
export async function sendRequest(_prev: FormState, form: FormData): Promise<FormState> {
  const input = fromForm(form);
  const values = { ...input, website: '', started: '' } as unknown as Record<string, string>;
  const local = validate(input, Math.floor(Date.now() / 1000), todayIn(TIME_ZONE));
  if (local.spam) return { status: 'sent', errors: {}, values: {} };
  if (Object.keys(local.errors).length) return { status: 'error', errors: local.errors, values };
  const result = await createSource().submit(input);
  return result.ok ? { status: 'sent', errors: {}, values: {} } : { status: 'error', errors: result.errors, values };
}

export interface SignupState { status: 'idle' | 'sent' | 'error'; error: string }

/** Newsletter sign-up: the CMS stores it and sends the confirmation email (double opt-in). */
export async function subscribe(_prev: SignupState, form: FormData): Promise<SignupState> {
  const email = String(form.get('email') ?? '').trim().slice(0, 190);
  if (String(form.get('website') ?? '') !== '') return { status: 'sent', error: '' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: 'error', error: 'email' };
  if (form.get('consent') !== '1') return { status: 'error', error: 'consent_required' };
  const lists = form.getAll('lists').map(String).filter((l) => /^[a-z0-9_-]{1,40}$/.test(l));
  const result = await createSource().subscribe(email, lists.length ? lists : ['news']);
  if (result.ok) return { status: 'sent', error: '' };
  return { status: 'error', error: Object.values(result.errors)[0] ?? 'failed' };
}
