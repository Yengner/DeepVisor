import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import DesignSurface from '@/components/design/DesignSurface';
import OpenBusinessButton from '@/components/clients/OpenBusinessButton';
import { EngagementForm, LinkedAccounts, RemoveClient } from '@/components/clients/ClientForms';
import { ClientAccess, type AccessCopy } from '@/components/clients/ClientAccess';
import { loadClientAccess } from '@/lib/server/clients/invites';
import { TeamPanel, WorkLogList } from '@/components/creatives/CreativeForms';
import { listCreatives, loadBusinessTeam } from '@/lib/server/creatives/store';
import { getOperator } from '@/lib/server/clients/operator';
import { EntryList, RecordEntryForm } from '@/components/books/Books';
import { listEntries } from '@/lib/server/books/store';
import { getRequiredAppContext } from '@/lib/server/actions/app/context';
import { loadPortfolio } from '@/lib/server/clients/load';
import { adsManagerLink } from '@/lib/shared/insights/health';
import { accountNumber } from '@/lib/shared/clients/model';
import styles from '../Clients.module.css';

export async function generateMetadata() {
  return { title: (await getTranslations('clients'))('details') };
}

/** Linking or "Sync now" starts the first sync, which runs after the response. */
export const maxDuration = 300;

/** One client's records: service, fee and which ad accounts are theirs. Also its home while unsynced. */
export default async function ClientPage({ params }: { params: Promise<{ businessId: string }> }) {
  const [{ businessId }, { user, businessId: activeId }] = await Promise.all([params, getRequiredAppContext()]);
  const portfolio = await loadPortfolio(user.id);
  if (!portfolio) redirect('/dashboard');
  const business = portfolio.businesses.find((item) => item.businessId === businessId);
  // A client, or your own business (which has no fee or payments, but can have view-only links and a team).
  if (!business || !(business.engagement || business.isOwn)) notFound();
  const operator = await getOperator(user.id);
  const [t, tAccess, tCreatives, tBooks, locale, access, team, creatives, payments] = await Promise.all([
    getTranslations('clients'), getTranslations('clients.access'), getTranslations('creatives'), getTranslations('books'), getLocale(),
    loadClientAccess(business.businessId).catch(() => null),
    loadBusinessTeam(business.businessId, { ownerView: false }).catch(() => null),
    operator ? listCreatives(operator.organizationId).catch(() => null) : null,
    operator && business.engagement ? listEntries(operator.organizationId, { businessId: business.businessId }).catch(() => null) : null,
  ]);
  // The link's words in both languages, so a page in one language can be sent in the other.
  const copy = Object.fromEntries(await Promise.all((['en', 'es'] as const).map(async (lng) => {
    const [a, i] = await Promise.all([getTranslations({ locale: lng, namespace: 'clients.access' }), getTranslations({ locale: lng, namespace: 'invite' })]);
    const b = { business: business.name };
    return [lng, {
      presets: { welcome: a('templates.welcome.text', b), renewed: a('templates.renewed.text', b), report: a('templates.report.text', b) },
      greetings: {
        welcome: { title: i('title', b), body: i('body') },
        renewed: { title: i('renewed.title', b), body: i('renewed.body') },
        report: { title: i('report.title', b), body: i('report.body') },
      },
    }];
  }))) as AccessCopy;
  const synced = business.synced;
  const sync = synced ? {
    accountNumber: accountNumber(synced.externalAccountId) ?? '',
    lastSynced: synced.lastSynced
      ? new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: synced.timezone }).format(new Date(synced.lastSynced))
      : null,
    needsReconnect: synced.needsReconnect,
  } : null;
  return (
    <DesignSurface label="DeepVisor · Business details">
      <div className={`${styles.page} ${styles.narrow}`}>
        <Link href="/clients">← {t('title')}</Link>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{business.name}</h1>
            {business.location && <p className={styles.muted}>{business.location}</p>}
          </div>
          {activeId !== business.businessId && <OpenBusinessButton businessId={business.businessId} path={`/clients/${business.businessId}`}>{t('open')}</OpenBusinessButton>}
        </header>
        {!synced && <p className={styles.note}>{t('syncOff')}</p>}
        <section className={styles.card}>
          <h2 className={styles.name}>{t('accounts.title')}</h2>
          <p className={styles.muted}>{t('accounts.hint')}</p>
          <LinkedAccounts businessId={business.businessId} links={business.links.map((link) => ({ ...link, href: adsManagerLink(link.externalAccountId) }))} available={portfolio.unlinked} sync={sync} />
        </section>
        {team && creatives && (
          <section className={styles.card}>
            <h2 className={styles.name}>{tCreatives('teamTitle')}</h2>
            <p className={styles.muted}>{tCreatives('teamIntro')}</p>
            <TeamPanel businessId={business.businessId} team={team.team} creatives={creatives.map(({ id, name, active }) => ({ id, name, active }))} />
            <h3 className={styles.name}>{tCreatives('logTitle')}</h3>
            <WorkLogList logs={team.logs} locale={locale} manage />
          </section>
        )}
        {access && (
          <section className={styles.card}>
            <h2 className={styles.name}>{tAccess('title')}</h2>
            <p className={styles.muted}>{tAccess('intro')}</p>
            <ClientAccess businessId={business.businessId} businessName={business.name} access={access} copy={copy} />
          </section>
        )}
        {payments && (
          <section className={styles.card}>
            <h2 className={styles.name}>{tBooks('businessTitle')}</h2>
            <p className={styles.muted}>{tBooks('businessIntro')}</p>
            <RecordEntryForm businesses={[]} creatives={[]} fixed={{ direction: 'in', businessId: business.businessId }} />
            <EntryList entries={payments} empty={tBooks('businessEmpty')} />
          </section>
        )}
        {business.engagement && (
          <section className={styles.card}>
            <h2 className={styles.name}>{t('feeTitle')}</h2>
            <p className={styles.muted}>{t('feeHint')}</p>
            <EngagementForm businessId={business.businessId} engagement={business.engagement} />
          </section>
        )}
        {business.engagement && !business.isOwn && (
          <section className={styles.card}>
            <h2 className={styles.name}>{t('remove.title')}</h2>
            <RemoveClient businessId={business.businessId} name={business.name} />
          </section>
        )}
      </div>
    </DesignSurface>
  );
}
