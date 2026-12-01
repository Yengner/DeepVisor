import { getLocale, getTranslations } from 'next-intl/server';
import DesignSurface from '@/components/design/DesignSurface';
import { Avatar, WorkLogList } from '@/components/creatives/CreativeForms';
import { getRequiredAppContext } from '@/lib/server/actions/app/context';
import { loadBusinessTeam } from '@/lib/server/creatives/store';
import styles from '../clients/Clients.module.css';

export async function generateMetadata() {
  return { title: (await getTranslations('creatives.owner'))('title') };
}

/**
 * The business owner's view of the people working for them: name, role and photo, and the work
 * marked as shared. Contact details, rates, private notes and private entries never load here.
 */
export default async function TeamPage() {
  const { businessId } = await getRequiredAppContext();
  const [t, tRoles, locale, data] = await Promise.all([
    getTranslations('creatives.owner'), getTranslations('creatives.roles'), getLocale(),
    loadBusinessTeam(businessId, { ownerView: true }).catch(() => null),
  ]);
  return (
    <DesignSurface label="DeepVisor · Your team">
      <div className={`${styles.page} ${styles.narrow}`}>
        <header>
          <h1 className={styles.title}>{t('title')}</h1>
          <p className={styles.muted}>{t('intro')}</p>
        </header>
        <section className={styles.card}>
          <h2 className={styles.name}>{t('people')}</h2>
          {!data || data.team.length === 0 ? <p className={styles.muted}>{t('noPeople')}</p> : (
            <ul className={styles.list}>
              {data.team.map((member) => (
                <li key={member.id} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <Avatar member={member} />
                  <div><strong>{member.name}</strong><p className={styles.muted}>{tRoles(member.role)}</p></div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={styles.card}>
          <h2 className={styles.name}>{t('work')}</h2>
          {!data || data.logs.length === 0 ? <p className={styles.muted}>{t('empty')}</p> : <WorkLogList logs={data.logs} locale={locale} />}
        </section>
      </div>
    </DesignSurface>
  );
}
