import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import SpiderMascot from '@/components/brand/SpiderMascot';
import { BrandLockup } from '@/components/brand/Brand';
import { previewInvite } from '@/lib/server/clients/invites';
import OpenPageButton from './OpenPageButton';
import classes from '../Invite.module.css';

export async function generateMetadata() {
  const t = await getTranslations('invite');
  return { title: t('metaTitle'), robots: { index: false, follow: false } };
}

/** A client's sign-in link. Showing this page never uses the link; the button does. */
export default async function InvitePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ m?: string | string[] }> }) {
  const { token } = await params;
  // The words the sender picked ride along as ?m=; anything unknown is the plain welcome.
  const picked = (await searchParams).m;
  const template = picked === 'renewed' || picked === 'report' ? picked : null;
  const t = await getTranslations('invite');
  const invite = await previewInvite(token).catch(() => ({ status: 'missing' as const, businessName: null }));
  const ready = invite.status === 'pending';
  return (
    <main className={classes.page}>
      <div className={classes.brand}><BrandLockup inverse /></div>
      <section className={classes.card} aria-labelledby="invite-heading">
        <SpiderMascot state={ready ? 'wave' : 'thinking'} size={72} />
        {ready ? <>
          <h1 id="invite-heading">{!invite.businessName ? t('titlePlain') : template ? t(`${template}.title`, { business: invite.businessName }) : t('title', { business: invite.businessName })}</h1>
          <p>{template ? t(`${template}.body`) : t('body')}</p>
          <OpenPageButton token={token} />
        </> : <>
          <h1 id="invite-heading">{t(invite.status as Exclude<typeof invite.status, 'pending'>)}</h1>
          <p>{t('askNew')}</p>
        </>}
        <Link href="/login" className={classes.signIn}>{t('signIn')}</Link>
      </section>
    </main>
  );
}
