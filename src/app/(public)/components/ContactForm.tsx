'use client';
import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { CircleCheck, Send } from 'lucide-react';
import { submitContactRequest, type ContactResult } from '@/lib/server/contact/actions';
import classes from './ContactForm.module.css';

/** "Talk to us": saved privately and shown to the DeepVisor team, who reply by text or email. */
export default function ContactForm() {
  const t = useTranslations('public.contact');
  const [state, setState] = useState<'idle' | 'sending' | ContactResult>('idle');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('sending');
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try { setState(await submitContactRequest(form)); } catch { setState('error'); }
  }

  if (state === 'sent') {
    return <p className={classes.sent} role="status"><CircleCheck size={22} aria-hidden /> {t('sent')}</p>;
  }
  const problem = state === 'invalid' ? t('invalid') : state === 'tooMany' ? t('tooMany') : state === 'error' ? t('error') : null;
  return (
    <form className={classes.form} onSubmit={onSubmit} noValidate>
      <label>{t('name')}<input name="name" autoComplete="name" maxLength={100} required /></label>
      <label>{t('contact')}<input name="contact" autoComplete="tel" inputMode="email" maxLength={200} required /></label>
      <label className={classes.wide}>{t('business')}<input name="business" autoComplete="organization" maxLength={150} /></label>
      <label className={classes.wide}>{t('message')}<textarea name="message" rows={3} maxLength={1000} /></label>
      {/* Hidden from people; bots that fill it in are ignored. */}
      <label className={classes.trap} aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className={classes.foot}>
        <button type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? t('sending') : t('send')} <Send size={16} aria-hidden />
        </button>
        <p className={classes.note}>{t('privacy')}</p>
      </div>
      {problem && <p className={classes.problem} role="alert">{problem}</p>}
    </form>
  );
}
