import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import SpiderMascot from '@/components/brand/SpiderMascot';
import { BrandLockup } from '@/components/brand/Brand';
import { getRequiredAppContext } from '@/lib/server/actions/app/context';
import { createAdminClient } from '@/lib/server/supabase/admin';
import { createServerClient } from '@/lib/server/supabase/server';
import AddGoogle from './AddGoogle';
import classes from '../invite/Invite.module.css';

export async function generateMetadata() {
  const t = await getTranslations('clientWelcome');
  return { title: t('metaTitle'), robots: { index: false, follow: false } };
}

/** First stop after a client sign-in link: offer Google so they can sign in without a new link. */
export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
  const { businessId } = await getRequiredAppContext();
  const { data: { user: authUser } } = await (await createServerClient()).auth.getUser();
  const hasGoogle = (authUser?.identities ?? []).some((identity) => identity.provider === 'google');
  const linked = (await searchParams).google === 'linked';
  if (hasGoogle && !linked) redirect('/dashboard');
  const t = await getTranslations('clientWelcome');
  const business = await createAdminClient().from('business_profiles').select('business_name').eq('id', businessId).maybeSingle();
  const name = business.data?.business_name;
  return (
    <main className={classes.page}>
      <div className={classes.brand}><BrandLockup inverse /></div>
      <section className={classes.card} aria-labelledby="welcome-heading">
        <SpiderMascot state="success" size={72} />
        <h1 id="welcome-heading">{name ? t('title', { business: name }) : t('titlePlain')}</h1>
        <AddGoogle linked={hasGoogle} />
      </section>
    </main>
  );
}
