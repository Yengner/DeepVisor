import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import DesignSurface from '@/components/design/DesignSurface';
import { CreativeBusinesses, CreativeForm, WorkLogList } from '@/components/creatives/CreativeForms';
import { getRequiredAppContext } from '@/lib/server/actions/app/context';
import { listUserBusinesses } from '@/lib/server/actions/business/context';
import { getOperator } from '@/lib/server/clients/operator';
import { getCreative } from '@/lib/server/creatives/store';
import { EntryList, RecordEntryForm } from '@/components/books/Books';
import { listEntries } from '@/lib/server/books/store';
import { formatCents } from '@/lib/shared/books/model';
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
  const [creative, owned, t, tBooks, locale, payments] = await Promise.all([
    getCreative(operator.organizationId, creativeId), listUserBusinesses(user.id), getTranslations('creatives'), getTranslations('books'), getLocale(),
    listEntries(operator.organizationId, { creativeId }).catch(() => []),
  ]);
  if (!creative) notFound();
  const businesses = owned.filter((business) => business.role === 'owner').map((business) => ({ id: business.businessId, name: business.organizationName }));
  const intl = locale === 'es' ? 'es-US' : 'en-US';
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
          <h2 className={styles.name}>{tBooks('creativeTitle')}</h2>
          <p className={styles.muted}>
            {tBooks('owedTotal', { amount: formatCents(payments.filter((p) => p.status === 'due').reduce((sum, p) => sum + p.amountCents, 0), intl) })}
            {' · '}
            {tBooks('paidTotal', { amount: formatCents(payments.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amountCents, 0), intl) })}
          </p>
          <RecordEntryForm businesses={businesses} creatives={[]} fixed={{ direction: 'out', creativeId: creative.id }} />
          <EntryList entries={payments} empty={tBooks('businessEmpty')} />
        </section>
        <section className={styles.card}>
          <h2 className={styles.name}>{t('contact')}</h2>
          <CreativeForm creative={creative} />
        </section>
      </div>
    </DesignSurface>
  );
}
