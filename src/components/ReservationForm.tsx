'use client';

import { useActionState } from 'react';
import { sendRequest, type FormState } from '@/app/actions';
import { hasText, t, type Lang } from '@/lib/i18n';
import { TYPES } from '@/lib/request';

export interface VenueOption { ref: string; title: string }

export function ReservationForm({ lang = 'en', venues, venue = '', type = 'table', item = '', itemTitle = '', today, started, title }: {
  lang?: Lang; venues: VenueOption[]; venue?: string; type?: string; item?: string; itemTitle?: string; today: string; started: string; title?: string;
}) {
  title ??= t(lang, 'bookingTitle');
  const errText = (code: string) => (hasText(`err.${code}`) ? t(lang, `err.${code}`) : code);
  const [state, action, pending] = useActionState<FormState, FormData>(sendRequest, { status: 'idle', errors: {}, values: {} });
  const v = (k: string, d = '') => state.values[k] ?? d;
  const err = (k: string) => state.errors[k];
  const field = (name: string) => ({
    id: `rr-${name}`, name,
    'aria-invalid': err(name) ? true : undefined,
    'aria-describedby': err(name) ? `rr-${name}-err` : undefined,
  });
  const msg = (name: string) => err(name) && <span className="field-error" id={`rr-${name}-err`}>{errText(err(name))}</span>;

  if (state.status === 'sent') {
    return (
      <section className="request" id="reservations">
        <h2>{title}</h2>
        <p className="notice" role="status">{t(lang, 'thanks')}</p>
      </section>
    );
  }

  return (
    <section className="request" id="reservations">
      <h2>{title}</h2>
      {state.status === 'error' && (
        <div className="errors" role="alert">
          <p>{t(lang, 'check')}</p>
          <ul>{Object.entries(state.errors).map(([k, c]) => <li key={k}><a href={`#rr-${k}`}>{errText(c)}</a></li>)}</ul>
        </div>
      )}
      <form action={action} noValidate>
        <input type="hidden" name="started" value={started} />
        <input type="hidden" name="item" value={item} />
        <p className="hp" aria-hidden="true"><label>Web <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></p>
        <p className="field">
          <label htmlFor="rr-type">{t(lang, 'interest')}</label>
          <select {...field('type')} defaultValue={v('type', type)}>
            {TYPES.map((x) => <option key={x} value={x}>{t(lang, `type.${x}`)}</option>)}
          </select>
        </p>
        {itemTitle && <p className="meta">{t(lang, 'chosen')}: {itemTitle}</p>}
        {venues.length > 1 ? (
          <p className="field">
            <label htmlFor="rr-venue">{t(lang, 'venue')}</label>
            <select {...field('venue')} defaultValue={v('venue', venue || venues[0].ref)}>
              {venues.map((o) => <option key={o.ref} value={o.ref}>{o.title}</option>)}
            </select>
          </p>
        ) : <input type="hidden" name="venue" value={venues[0]?.ref ?? ''} />}
        <div className="row">
          <p className="field"><label htmlFor="rr-date">{t(lang, 'date')}</label>{msg('date')}<input {...field('date')} type="date" min={today} defaultValue={v('date')} /></p>
          <p className="field"><label htmlFor="rr-time">{t(lang, 'time')}</label>{msg('time')}<input {...field('time')} type="time" step={900} defaultValue={v('time', '19:00')} /></p>
          <p className="field"><label htmlFor="rr-people">{t(lang, 'people')}</label>{msg('people')}<input {...field('people')} type="number" inputMode="numeric" min={1} max={200} defaultValue={v('people', '2')} /></p>
        </div>
        <p className="field"><label htmlFor="rr-name">{t(lang, 'name')}</label>{msg('name')}<input {...field('name')} type="text" autoComplete="name" defaultValue={v('name')} /></p>
        <div className="row">
          <p className="field"><label htmlFor="rr-email">{t(lang, 'email')}</label>{msg('email')}<input {...field('email')} type="email" inputMode="email" autoComplete="email" defaultValue={v('email')} /></p>
          <p className="field"><label htmlFor="rr-phone">{t(lang, 'phone')}</label>{msg('phone')}<input {...field('phone')} type="tel" inputMode="tel" autoComplete="tel" defaultValue={v('phone')} /></p>
        </div>
        <p className="field"><label htmlFor="rr-message">{t(lang, 'message')}</label><textarea {...field('message')} rows={3} defaultValue={v('message')} /></p>
        <p className="field consent">{msg('consent')}<label><input {...field('consent')} type="checkbox" value="1" defaultChecked={v('consent') === '1'} /> {t(lang, 'consent')}</label></p>
        <p><button className="button" type="submit" disabled={pending}>{pending ? t(lang, 'sending') : t(lang, 'send')}</button></p>
      </form>
    </section>
  );
}
