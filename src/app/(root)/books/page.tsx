import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import DesignSurface from '@/components/design/DesignSurface';
import { EntryList, RecordEntryForm } from '@/components/books/Books';
import { getRequiredAppContext } from '@/lib/server/actions/app/context';
import { listUserBusinesses } from '@/lib/server/actions/business/context';
import { getOperator } from '@/lib/server/clients/operator';
import { expectedFees, listEntries } from '@/lib/server/books/store';
import { listCreatives } from '@/lib/server/creatives/store';
import { formatCents, monthRange, summarize } from '@/lib/shared/books/model';
import styles from '../clients/Clients.module.css';

export async function generateMetadata() {
  return { title: (await getTranslations('books'))('title') };
}

/**
 * The operator's books for one month: what came in, what went out, what was kept, and everything
 * still owed either way. Money is counted on the day it was paid.
 */
export default async function BooksPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const { user } = await getRequiredAppContext();
  const operator = await getOperator(user.id);
  if (!operator) redirect('/dashboard');
  const today = new Date().toISOString().slice(0, 10);
  const range = monthRange((await searchParams).month, today);
  const [t, locale, entries, fees, owned, creatives] = await Promise.all([
    getTranslations('books'), getLocale(), listEntries(operator.organizationId, range), expectedFees(operator.organizationId),
    listUserBusinesses(user.id), listCreatives(operator.organizationId),
  ]);
  const intl = locale === 'es' ? 'es-US' : 'en-US';
  const money = (cents: number) => formatCents(cents, intl);
  const summary = summarize(entries, range);
  const monthLabel = new Intl.DateTimeFormat(intl, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${range.from}T00:00:00Z`));
  const day = (iso: string) => new Intl.DateTimeFormat(intl, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
  const businesses = owned.filter((b) => b.role === 'owner').map((b) => ({ id: b.businessId, name: b.organizationName }));
  const tiles: Array<[string, number]> = [
    [t('received'), summary.receivedCents], [t('paidOut'), summary.paidOutCents], [t('kept'), summary.keptCents],
    [t('owedToYou'), summary.owedToYouCents], [t('youOwe'), summary.youOweCents],
  ];
  return (
    <DesignSurface label="DeepVisor · Books">
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{t('title')}</h1>
            <p className={styles.muted}>{t('lead')}</p>
          </div>
          <nav aria-label={t('month')} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href={`/books?month=${range.prev}`} aria-label={t('prev')}>←</Link>
            <strong style={{ textTransform: 'capitalize' }}>{monthLabel}</strong>
            <Link href={`/books?month=${range.next}`} aria-label={t('next')}>→</Link>
          </nav>
        </header>
        <section className={styles.card}>
          <dl className={styles.metrics}>
            {tiles.map(([label, cents]) => <div key={label}><dt>{label}</dt><dd>{money(cents)}</dd></div>)}
          </dl>
        </section>
        <section className={styles.card}>
          <h2 className={styles.name}>{t('expected')}</h2>
          {fees.length === 0 ? <p className={styles.muted}>{t('noFees')}</p> : (
            <ul className={styles.list} style={{ gap: 6 }}>
              {fees.map((fee) => (
                <li key={fee.businessId} className={styles.muted}>
                  <Link href={`/clients/${fee.businessId}`}>{t('expectedLine', { business: fee.businessName, amount: formatCents(fee.feeCents, intl, fee.currency) })}</Link>
                  {fee.paidThrough ? ` · ${t('paidThrough', { date: day(fee.paidThrough) })}` : ''}
                </li>
              ))}
            </ul>
          )}
        </section>
        <div style={{ display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', alignItems: 'start' }}>
          <section className={styles.card}>
            <h2 className={styles.name}>{t('record')}</h2>
            <RecordEntryForm businesses={businesses} creatives={creatives.filter((c) => c.active).map((c) => ({ id: c.id, name: c.name }))} />
          </section>
          <section className={styles.card}>
            <h2 className={styles.name}>{t('entries')}</h2>
            <EntryList entries={entries} empty={t('empty')} />
          </section>
        </div>
      </div>
    </DesignSurface>
  );
}
