import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Button } from '@mantine/core';
import DesignSurface from '@/components/design/DesignSurface';
import { Avatar } from '@/components/creatives/CreativeForms';
import { getRequiredAppContext } from '@/lib/server/actions/app/context';
import { getOperator } from '@/lib/server/clients/operator';
import { listCreatives } from '@/lib/server/creatives/store';
import styles from '../clients/Clients.module.css';

export async function generateMetadata() {
  return { title: (await getTranslations('creatives'))('title') };
}

/** The operator's creative people: who they are, how to reach them, how many businesses each works on. */
export default async function CreativesPage() {
  const { user } = await getRequiredAppContext();
  const operator = await getOperator(user.id);
  if (!operator) redirect('/dashboard');
  const [t, creatives] = await Promise.all([getTranslations('creatives'), listCreatives(operator.organizationId)]);
  return (
    <DesignSurface label="DeepVisor · Creatives">
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{t('title')}</h1>
            <p className={styles.muted}>{t('lead')}</p>
          </div>
          <Button component="a" href="/creatives/new" size="md">{t('add')}</Button>
        </header>
        {creatives.length === 0 ? <p className={styles.note}>{t('empty')}</p> : (
          <ul className={styles.list}>
            {creatives.map((creative) => (
              <li key={creative.id} className={styles.card}>
                <div className={styles.cardHead}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 0 }}>
                    <Avatar member={creative} />
                    <div style={{ minWidth: 0 }}>
                      <h2 className={styles.name}><Link href={`/creatives/${creative.id}`}>{creative.name}</Link></h2>
                      <p className={styles.muted}>{t(`roles.${creative.role}`)}{creative.active ? '' : ` · ${t('inactive')}`}</p>
                    </div>
                  </div>
                  <p className={styles.muted}>{t('worksOn', { count: creative.businessIds.length })}</p>
                </div>
                {(creative.phone || creative.email) && (
                  <p className={styles.muted}>
                    {creative.phone && <a href={`tel:${creative.phone.replace(/[^\d+]/g, '')}`}>{creative.phone}</a>}
                    {creative.phone && creative.email && ' · '}
                    {creative.email && <a href={`mailto:${creative.email}`}>{creative.email}</a>}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </DesignSurface>
  );
}
