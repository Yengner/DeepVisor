'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { SiGoogle } from 'react-icons/si';
import { createClient } from '@/lib/client/supabase/browser';
import classes from '../invite/Invite.module.css';

/**
 * Links Google to the signed-in client login (Supabase manual linking). After Google, the auth
 * callback returns here with `?google=linked`. Works even when the Google email differs.
 */
export default function AddGoogle({ linked }: { linked: boolean }) {
  const t = useTranslations('clientWelcome');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  if (linked) return <>
    <p className={classes.note} role="status">{t('linked')}</p>
    <Link href="/dashboard" className={classes.primary}>{t('continue')} <ArrowRight size={18} aria-hidden /></Link>
  </>;
  async function add() {
    setBusy(true); setFailed(false);
    const next = encodeURIComponent('/welcome?google=linked');
    const { error } = await createClient().auth.linkIdentity({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/api/auth/callback?auth_page=login&next=${next}`, queryParams: { prompt: 'select_account' } },
    });
    if (error) { setBusy(false); setFailed(true); }
  }
  return <>
    <div className={classes.google}>
      <strong>{t('googleTitle')}</strong>
      <p>{t('googleBody')}</p>
    </div>
    <button type="button" className={classes.primary} onClick={add} disabled={busy}>
      <SiGoogle aria-hidden /> {busy ? t('adding') : t('add')}
    </button>
    {failed && <p className={classes.problem} role="alert">{t('error')}</p>}
    <Link href="/dashboard" className={classes.secondary}>{t('skip')}</Link>
  </>;
}
