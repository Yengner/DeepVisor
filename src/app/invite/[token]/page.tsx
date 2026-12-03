import Link from 'next/link';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { isLocale } from '@/i18n/locales';
import SpiderMascot from '@/components/brand/SpiderMascot';
import { BrandLockup } from '@/components/brand/Brand';
import { previewInvite } from '@/lib/server/clients/invites';
import OpenPageButton from './OpenPageButton';
import classes from '../Invite.module.css';

/** The sender chooses the page's language (?l=en|es); otherwise it follows the visitor's browser. */
async function pageLocale(searchParams: Promise<{ l?: string | string[] }>) {
  const picked = (await searchParams).l;
  return isLocale(picked) ? picked : await getLocale();
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ l?: string | string[] }> }) {
  const t = await getTranslations({ locale: await pageLocale(searchParams), namespace: 'invite' });
  return { title: t('metaTitle'), robots: { index: false, follow: false } };
}

/** A client's sign-in link. Showing this page never uses the link; the button does. */
export default async function InvitePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ m?: string | string[]; l?: string | string[] }> }) {
  const { token } = await params;
  // The words the sender picked ride along as ?m=; anything unknown is the plain welcome.
  const locale = await pageLocale(searchParams);
  const picked = (await searchParams).m;
  const template = picked === 'renewed' || picked === 'report' ? picked : null;
  const [t, messages] = await Promise.all([getTranslations({ locale, namespace: 'invite' }), import(`../../../../messages/${locale}.json`).then((m) => m.default)]);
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
          <NextIntlClientProvider locale={locale} messages={{ invite: messages.invite }}><OpenPageButton token={token} locale={locale} /></NextIntlClientProvider>
        </> : <>
          <h1 id="invite-heading">{t(invite.status as Exclude<typeof invite.status, 'pending'>)}</h1>
          <p>{t('askNew')}</p>
        </>}
        <Link href="/login" className={classes.signIn}>{t('signIn')}</Link>
      </section>
    </main>
  );
}
