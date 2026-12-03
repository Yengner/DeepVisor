'use client';
import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { acceptInviteAction } from '@/lib/server/clients/inviteActions';
import classes from '../Invite.module.css';

export default function OpenPageButton({ token, locale }: { token: string; locale: string }) {
  const t = useTranslations('invite');
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return <>
    <button type="button" className={classes.primary} disabled={pending}
      onClick={() => start(async () => {
        setError(null);
        // On success the action redirects; it only returns on failure.
        const result = await acceptInviteAction(token, locale);
        if (result?.error) setError(result.error);
      })}>
      {pending ? t('opening') : t('open')} <ArrowRight size={18} aria-hidden />
    </button>
    {error && <p className={classes.problem} role="alert">{error === 'hasWorkspace' || error === 'failed' ? t(error) : `${t(error as 'used' | 'revoked' | 'expired' | 'missing')} ${t('askNew')}`}</p>}
  </>;
}
