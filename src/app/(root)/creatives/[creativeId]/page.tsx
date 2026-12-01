import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import DesignSurface from '@/components/design/DesignSurface';
import { CreativeBusinesses, CreativeForm, WorkLogList } from '@/components/creatives/CreativeForms';
import { getRequiredAppContext } from '@/lib/server/actions/app/context';
import { listUserBusinesses } from '@/lib/server/actions/business/context';
import { getOperator } from '@/lib/server/clients/operator';
import { getCreative } from '@/lib/server/creatives/store';
import styles from '../../clients/Clients.module.css';

export async function generateMetadata() {
  return { title: (await getTranslations('creatives'))('title') };
}

/** One creative: profile and contact, the businesses they work on, and everything they've done. */
export default async function CreativePage({ params }: { params: Promise<{ creativeId: string }> }) {
  const [{ creativeId }, { user }] = await Promise.all([params, getRequiredAppContext()]);
  const operator = await getOperator(user.id);
  if (!operator) redirect('/dashboard');
  if (!/^[0-9a-f-]{36}$/i.test(creativeId)) notFound();
  const [creative, owned, t, locale] = await Promise.all([
    getCreative(operator.organizationId, creativeId), listUserBusinesses(user.id), getTranslations('creatives'), getLocale(),
  ]);
  if (!creative) notFound();
  const businesses = owned.filter((business) => business.role === 'owner').map((business) => ({ id: business.businessId, name: business.organizationName }));
  const names = Object.fromEntries(businesses.map((business) => [business.id, business.name]));
  return (
    <DesignSurface label="DeepVisor · Creative">
      <div className={`${styles.page} ${styles.narrow}`}>
        <Link href="/creatives">← {t('back')}</Link>
        <h1 className={styles.title}>{creative.name}</h1>
        <section className={styles.card}>
          <h2 className={styles.name}>{t('businesses')}</h2>
          <CreativeBusinesses creativeId={creative.id}
            assigned={businesses.filter((business) => creative.businessIds.includes(business.id))}
            available={businesses.filter((business) => !creative.businessIds.includes(business.id))} />
        </section>
        <section className={styles.card}>
          <h2 className={styles.name}>{t('logTitle')}</h2>
          <WorkLogList logs={creative.logs} locale={locale} manage showBusiness={names} />
        </section>
        <section className={styles.card}>
          <h2 className={styles.name}>{t('contact')}</h2>
          <CreativeForm creative={creative} />
        </section>
      </div>
    </DesignSurface>
  );
}
