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
