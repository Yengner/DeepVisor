import Link from 'next/link';
import { IconDownload } from '@tabler/icons-react';
import { getLocale, getTranslations } from 'next-intl/server';
import type { RecapView } from '@/lib/server/reports/recap/model';
import { formatMoney } from './format';
import AdThumb from './AdThumb';
import DayBars, { type Bar } from './DayBars';
import PeriodSwitch from './PeriodSwitch';
import styles from './Recap.module.css';

const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('');

/** The client-facing recap of one finished week or month. Server-rendered; only the bars and switch are interactive. */
export default async function Recap({ view, demo }: { view: RecapView; demo: boolean }) {
  const [t, locale] = await Promise.all([getTranslations('recap'), getLocale()]);
  const intl = locale === 'es' ? 'es-US' : 'en-US';
  const { period, totals, comparison } = view;
  const kind = period.kind;
  const money = (value: number | null) => formatMoney(value, view.currency, intl);
  const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
  const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(intl, { ...options, timeZone: 'UTC' });
  const rangeLabel = kind === 'week'
    ? fmt({ month: 'short', day: 'numeric', year: 'numeric' }).formatRange(utc(period.from), utc(period.to))
    : fmt({ month: 'long', year: 'numeric' }).format(utc(period.from));
  const href = (key: string) => `/reports?view=${kind}&period=${key}${demo ? '&demo=1' : ''}`;
  const pdfHref = `/api/reports/recap?view=${kind}&period=${period.key}${demo ? '&demo=1' : ''}`;
  const detailsHref = `/reports/details?date_from=${period.from}&date_to=${period.to}&compare=previous_period${demo ? '&demo=1' : ''}`;
  const dayName = (iso: string) => kind === 'week' ? fmt({ weekday: 'long' }).format(utc(iso)) : fmt({ month: 'short', day: 'numeric' }).format(utc(iso));

  // Plain-words changes against the previous period; measured as differences in the figures printed above.
  const lines: Array<{ tone: 'good' | 'bad' | 'flat'; text: string }> = [];
  if (comparison && totals.results !== null && comparison.results.previous !== null) {
    const diff = totals.results - comparison.results.previous;
    lines.push(diff === 0
      ? { tone: 'flat', text: t('same', { kind }) }
      : { tone: diff > 0 ? 'good' : 'bad', text: t(diff > 0 ? 'more' : 'fewer', { count: Math.abs(diff), kind }) });
  }
  if (comparison && totals.costPerResult !== null && comparison.costPerResult.previous !== null) {
    const diff = totals.costPerResult - comparison.costPerResult.previous;
    if (Math.abs(diff) >= 0.01) lines.push({ tone: diff < 0 ? 'good' : 'bad', text: t(diff < 0 ? 'costLess' : 'costMore', { amount: money(Math.abs(diff)), kind }) });
  }
  const parts = [
    totals.messages ? t('messages', { count: totals.messages }) : null,
    totals.calls ? t('calls', { count: totals.calls }) : null,
    totals.leads ? t('leads', { count: totals.leads }) : null,
  ].filter((part): part is string => part !== null);
  const split = parts.length > 0 ? new Intl.ListFormat(intl, { type: 'conjunction' }).format(parts) : null;

  const bars: Bar[] = view.days.map((day) => {
    const axis = kind === 'week'
      ? fmt({ weekday: 'narrow' }).format(utc(day.day))
      : ['01', '08', '15', '22', '29'].includes(day.day.slice(8)) ? String(Number(day.day.slice(8))) : '';
    const name = kind === 'week' ? fmt({ weekday: 'long' }).format(utc(day.day)) : fmt({ month: 'short', day: 'numeric' }).format(utc(day.day));
    return { key: day.day, value: day.results, axis, label: day.results === null ? t('dayNone', { day: name }) : t('dayValue', { day: name, count: day.results }) };
  });
  const bestDay = view.days.reduce<RecapView['days'][number] | null>((top, day) => ((day.results ?? 0) > (top?.results ?? 0) ? day : top), null);
  const bestSentence = bestDay && (bestDay.results ?? 0) > 0 ? t('bestDay', { day: dayName(bestDay.day), count: bestDay.results ?? 0 }) : '';
  const showCharts = !view.empty && totals.results !== null && view.days.some((day) => day.results !== null);

  const downloadLabel = t('download');
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.title}>{t('title')}</h1>
        <a className={`${styles.btn} ${styles.iconBtn} ${styles.iconOnly}`} href={pdfHref} aria-label={downloadLabel}><IconDownload size={20} aria-hidden /></a>
        <a className={`${styles.btn} ${styles.btnQuiet} ${styles.wide}`} href={pdfHref}><IconDownload size={18} aria-hidden />{downloadLabel}</a>
      </header>

      <div className={styles.switch}>
        <PeriodSwitch kind={kind} demo={demo} groupLabel={t('viewSwitch')} labels={{ week: t('weekly'), month: t('monthly') }} />
        <nav className={styles.nav} aria-label={t('navLabel')}>
          <Link className={styles.arrow} href={href(view.prevKey)} aria-label={t('prev')}>‹</Link>
          <span className={styles.range}>{rangeLabel}</span>
          {view.nextKey ? <Link className={styles.arrow} href={href(view.nextKey)} aria-label={t('next')}>›</Link> : <span className={`${styles.arrow} ${styles.arrowOff}`} aria-hidden />}
        </nav>
      </div>

      <section className={styles.band} aria-label={rangeLabel}>
        {view.empty ? (
          <p className={styles.noAds}>{t('noAds', { kind })}</p>
        ) : (
          <>
            <div>
              <div className={styles.bigNumber}>{totals.results === null ? '—' : totals.results.toLocaleString(intl)}</div>
              <div className={styles.bigLabel}>{t('results', { count: totals.results ?? 0 })}</div>
              {split && <div className={styles.split}>{split}</div>}
              {totals.results === 0 && <div className={styles.split}>{t('noResults')}</div>}
            </div>
            <div className={styles.bandSide}>
              <div className={styles.figures}>
                <div><strong>{money(totals.costPerResult)}</strong><span>{t('perResult')}</span></div>
                <div><strong>{money(totals.spend)}</strong><span>{t('spentLabel')}</span></div>
              </div>
              {lines.length > 0 && <div className={styles.changes}>{lines.map((line) => <span key={line.text} data-tone={line.tone}>{line.text}</span>)}</div>}
            </div>
          </>
        )}
      </section>

      {!view.empty && (
        <div className={`${styles.grid} ${view.topAds.length === 0 || !showCharts ? styles.gridSingle : ''}`}>
          {showCharts && (
            <section className={styles.panel}>
              <h2>{t('dayByDay')}</h2>
              <DayBars bars={bars} groupLabel={t('chartLabel', { total: totals.results ?? 0 })} defaultSentence={bestSentence} />
            </section>
          )}
          {view.topAds.length > 0 && (
            <section className={styles.panel}>
              <h2>{t('adsWorked')}</h2>
              <ul className={styles.ads}>
                {view.topAds.slice(0, 3).map((ad) => (
                  <li key={ad.id}>
                    <Link className={styles.ad} href={`/reports/details?${ad.hrefQuery}${demo ? '&demo=1' : ''}`}>
                      <AdThumb preview={ad.preview} alt={t('preview', { name: ad.name })} empty={t('noPreview')} />
                      <span>
                        <span className={styles.adName}>{ad.name}</span>
                        <span className={styles.adMeta} style={{ display: 'block' }}>
                          {ad.results ? t('adLine', { count: ad.results, cost: money(ad.costPerResult) }) : t('adSpend', { amount: money(ad.spend) })}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {view.work.length > 0 && (
        <section className={styles.panel}>
          <h2>{t('whatWeDid')}</h2>
          <ul className={styles.work}>
            {view.work.map((entry, index) => (
              <li key={`${entry.day}:${index}`} className={styles.entry}>
                <span className={styles.avatar} aria-hidden>
                  {entry.photoUrl
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={entry.photoUrl} alt="" referrerPolicy="no-referrer" />
                    : initials(entry.who ?? t('team'))}
                </span>
                <div>
                  <p className={styles.entryText}>{entry.summary}</p>
                  <p className={styles.entryMeta}>
                    {entry.who ?? t('team')}, {fmt({ month: 'short', day: 'numeric' }).format(utc(entry.day))}
                    {entry.linkUrl && <a href={entry.linkUrl} target="_blank" rel="noopener noreferrer">{t('open')}</a>}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className={`${styles.actions} ${styles.actionsBottom}`}>
        <a className={styles.btn} href={pdfHref}><IconDownload size={18} aria-hidden />{downloadLabel}</a>
        <Link className={`${styles.btn} ${styles.btnQuiet}`} href={detailsHref}>{t('details')}</Link>
      </div>
      <Link className={`${styles.btn} ${styles.btnQuiet} ${styles.wide}`} style={{ justifySelf: 'start' }} href={detailsHref}>{t('details')}</Link>

      <footer className={styles.foot}>
        {view.timezone && <p>{t('source', { zone: view.timezone.replaceAll('_', ' ') })}</p>}
        {view.settling && <p>{t('settling')}</p>}
      </footer>
    </div>
  );
}
