/* eslint-disable jsx-a11y/alt-text -- react-pdf Image has no alt prop (it is not an HTML <img>). */
import React from 'react';
import { Document, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { RecapView } from '@/modules/reports/shared/recapModel';
import { DEEPVISOR_LOGO } from './logo';

type T = (key: string, values?: Record<string, string | number>) => string;
export type RecapPdfInput = { view: RecapView; t: T; locale: string; thumbs: Record<string, string | null> };

const NAVY = '#082D56', TEXT = '#102C46', MUTED = '#53677D', RULE = '#D9E3EF', ZEBRA = '#F4F7FC', GOOD = '#226443', BAD = '#B42318';
const s = StyleSheet.create({
  page: { paddingTop: 40, paddingHorizontal: 40, paddingBottom: 62, fontFamily: 'Helvetica', fontSize: 9, color: TEXT },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: RULE, marginBottom: 16 },
  client: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: NAVY, maxWidth: 360 },
  sub: { fontSize: 11, color: MUTED, marginTop: 4 },
  brand: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 22, height: 22, marginRight: 6 },
  brandName: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: NAVY },
  boxes: { flexDirection: 'row', marginBottom: 6 },
  box: { flex: 1, padding: 10, marginRight: 8, backgroundColor: ZEBRA, borderRadius: 6 },
  boxLast: { marginRight: 0 },
  boxLabel: { fontSize: 8, color: MUTED, marginBottom: 4 },
  boxValue: { fontSize: 20, fontFamily: 'Helvetica-Bold', color: NAVY },
  change: { fontSize: 8, marginTop: 3 },
  split: { fontSize: 9, color: MUTED, marginBottom: 14 },
  h2: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: NAVY, marginTop: 16, marginBottom: 8 },
  th: { flexDirection: 'row', backgroundColor: NAVY, paddingVertical: 6, paddingHorizontal: 6 },
  thText: { color: '#FFFFFF', fontFamily: 'Helvetica-Bold', fontSize: 8 },
  tr: { flexDirection: 'row', paddingVertical: 5, paddingHorizontal: 6, alignItems: 'center' },
  zebra: { backgroundColor: ZEBRA },
  total: { borderTopWidth: 1, borderTopColor: NAVY },
  bold: { fontFamily: 'Helvetica-Bold' },
  right: { textAlign: 'right' },
  thumb: { width: 30, height: 30, borderRadius: 4, marginRight: 8, backgroundColor: RULE },
  footer: { position: 'absolute', bottom: 22, left: 40, right: 40, borderTopWidth: 1, borderTopColor: RULE, paddingTop: 6 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', fontSize: 8, color: MUTED },
  footerNote: { fontSize: 7, color: MUTED, marginTop: 3 },
});

const cell = (flex: number, align?: 'right') => ({ flex, ...(align ? { textAlign: 'right' as const } : {}) });

function Table({ title, columns, rows, total }: { title: string; columns: Array<{ label: string; flex: number; right?: boolean }>; rows: string[][]; total?: string[] }) {
  const line = (row: string[], i: number) => (
    <View key={i} style={[s.tr, i % 2 ? s.zebra : {}]} wrap={false}>
      {row.map((value, j) => <Text key={j} style={cell(columns[j].flex, columns[j].right ? 'right' : undefined)}>{value}</Text>)}
    </View>
  );
  return (
    <View>
      <Text style={s.h2}>{title}</Text>
      <View style={s.th} wrap={false}>
        {columns.map((c) => <Text key={c.label} style={[s.thText, cell(c.flex, c.right ? 'right' : undefined)]}>{c.label}</Text>)}
      </View>
      {rows.map((row, i) => line(row, i))}
      {total && (
        <View style={[s.tr, s.total]} wrap={false}>
          {total.map((value, j) => <Text key={j} style={[s.bold, cell(columns[j].flex, columns[j].right ? 'right' : undefined)]}>{value}</Text>)}
        </View>
      )}
    </View>
  );
}

/** The client recap as a PDF: client name as the title, DeepVisor logo and name in the top-right corner. */
export function RecapPdfDocument({ view, t, locale, thumbs }: RecapPdfInput) {
  const { period, totals, comparison, currency } = view;
  const kind = period.kind;
  const plain = (text: string) => text.replace(/[\u2009\u202f\u00a0]/g, ' ');
  const money = (value: number | null) => value === null || !currency || currency === 'MIXED' ? '—' : plain(new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value));
  const count = (value: number | null) => (value === null ? '—' : plain(value.toLocaleString(locale)));
  const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
  const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  const range = kind === 'week'
    ? plain(fmt({ month: 'long', day: 'numeric', year: 'numeric' }).formatRange(utc(period.from), utc(period.to)))
    : plain(fmt({ month: 'long', year: 'numeric' }).format(utc(period.from)));
  const diffText = (diff: number | null, money_: boolean, lowerBetter: boolean) => {
    if (diff === null || (money_ ? Math.abs(diff) < 0.01 : diff === 0)) return null;
    const good = lowerBetter ? diff < 0 : diff > 0;
    const value = `${diff > 0 ? '+' : '-'}${money_ ? money(Math.abs(diff)) : Math.abs(diff).toLocaleString(locale)}`;
    return { text: t('pdf.vs', { value, kind }), color: good ? GOOD : BAD };
  };
  const resultsChange = comparison && totals.results !== null && comparison.results.previous !== null ? diffText(totals.results - comparison.results.previous, false, false) : null;
  const costChange = comparison && totals.costPerResult !== null && comparison.costPerResult.previous !== null ? diffText(totals.costPerResult - comparison.costPerResult.previous, true, true) : null;
  const boxes = [
    { label: t('pdf.results'), value: count(totals.results), change: resultsChange },
    { label: t('pdf.costPerResult'), value: money(totals.costPerResult), change: costChange },
    { label: t('pdf.spent'), value: money(totals.spend), change: null },
    { label: t('pdf.clicks'), value: count(totals.clicks), change: null },
  ];
  const parts = [
    totals.messages ? t('messages', { count: totals.messages }) : null,
    totals.calls ? t('calls', { count: totals.calls }) : null,
    totals.leads ? t('leads', { count: totals.leads }) : null,
  ].filter((part): part is string => part !== null);
  const dayLabel = (iso: string) => fmt({ weekday: 'short', month: 'short', day: 'numeric' }).format(utc(iso));
  const title = t(kind === 'week' ? 'pdf.weeklyTitle' : 'pdf.monthlyTitle');
  const dayRows = view.days.map((d) => [dayLabel(d.day), money(d.spend), count(d.results), money(d.costPerResult), count(d.clicks), count(d.impressions)]);
  const dayTotal = [t('pdf.total'), money(totals.spend), count(totals.results), money(totals.costPerResult), count(totals.clicks), count(totals.impressions)];
  return (
    <Document title={`${view.businessName} · ${title} · ${range}`} author="DeepVisor" subject={title}>
      <Page size="LETTER" style={s.page}>
        <View style={s.head} fixed={false}>
          <View>
            <Text style={s.client}>{view.businessName}</Text>
            <Text style={s.sub}>{title}, {range}</Text>
          </View>
          <View style={s.brand}>
            <Image src={DEEPVISOR_LOGO} style={s.logo} />
            <Text style={s.brandName}>DeepVisor</Text>
          </View>
        </View>

        {view.empty ? <Text style={{ fontSize: 12 }}>{t('pdf.noAds')}</Text> : (
          <>
            <View style={s.boxes}>
              {boxes.map((box, i) => (
                <View key={box.label} style={[s.box, i === boxes.length - 1 ? s.boxLast : {}]}>
                  <Text style={s.boxLabel}>{box.label}</Text>
                  <Text style={s.boxValue}>{box.value}</Text>
                  {box.change && <Text style={[s.change, { color: box.change.color }]}>{box.change.text}</Text>}
                </View>
              ))}
            </View>
            {parts.length > 0 && <Text style={s.split}>{new Intl.ListFormat(locale, { type: 'conjunction' }).format(parts)}</Text>}

            <Table
              title={t('dayByDay')}
              columns={[{ label: t('pdf.day'), flex: 2.2 }, { label: t('pdf.spent'), flex: 1.4, right: true }, { label: t('pdf.results'), flex: 1.2, right: true }, { label: t('pdf.costPerResult'), flex: 1.6, right: true }, { label: t('pdf.clicks'), flex: 1.2, right: true }, { label: t('pdf.impressions'), flex: 1.6, right: true }]}
              rows={dayRows} total={dayTotal} />

            {view.topAds.length > 0 && (
              <View break={kind === 'month'}>
                {view.topAds.map((ad, i) => (
                  <View key={ad.id} wrap={false}>
                    {i === 0 && (
                      <View>
                        <Text style={s.h2}>{t('pdf.adsWorked')}</Text>
                        <View style={s.th}>
                          <Text style={[s.thText, cell(4)]}>{t('pdf.ad')}</Text>
                          <Text style={[s.thText, cell(1.3, 'right')]}>{t('pdf.spent')}</Text>
                          <Text style={[s.thText, cell(1.1, 'right')]}>{t('pdf.results')}</Text>
                          <Text style={[s.thText, cell(1.6, 'right')]}>{t('pdf.costPerResult')}</Text>
                        </View>
                      </View>
                    )}
                    <View style={[s.tr, i % 2 ? s.zebra : {}]}>
                    <View style={[{ flexDirection: 'row', alignItems: 'center' }, cell(4)]}>
                      {thumbs[ad.id] ? <Image src={thumbs[ad.id]!} style={s.thumb} /> : <View style={s.thumb} />}
                      <View style={{ flex: 1 }}>
                        <Text style={s.bold}>{ad.name}</Text>
                        {ad.campaign && <Text style={{ fontSize: 7, color: MUTED }}>{ad.campaign}</Text>}
                      </View>
                    </View>
                    <Text style={cell(1.3, 'right')}>{money(ad.spend)}</Text>
                    <Text style={cell(1.1, 'right')}>{count(ad.results)}</Text>
                    <Text style={cell(1.6, 'right')}>{money(ad.costPerResult)}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {view.campaigns.length > 0 && (
              <View break={kind === 'week' && view.topAds.length > 0}>
                <Table
                  title={t('pdf.campaigns')}
                  columns={[{ label: t('pdf.campaign'), flex: 4 }, { label: t('pdf.spent'), flex: 1.3, right: true }, { label: t('pdf.results'), flex: 1.1, right: true }, { label: t('pdf.costPerResult'), flex: 1.6, right: true }, { label: t('pdf.ctr'), flex: 0.9, right: true }]}
                  rows={view.campaigns.map((c) => [c.name, money(c.spend), count(c.results), money(c.costPerResult), c.ctr === null ? '—' : `${c.ctr.toFixed(2)}%`])} />
              </View>
            )}
          </>
        )}

        {view.work.length > 0 && (
          <View>
            <Table
              title={t('pdf.whatWeDid')}
              columns={[{ label: t('pdf.date'), flex: 1.2 }, { label: t('pdf.who'), flex: 1.4 }, { label: t('pdf.what'), flex: 5 }]}
              rows={view.work.map((w) => [fmt({ month: 'short', day: 'numeric' }).format(utc(w.day)), w.who ?? t('team'), w.linkUrl ? `${w.summary} (${w.linkUrl})` : w.summary])} />
          </View>
        )}

        <View style={s.footer} fixed>
          <View style={s.footerRow}>
            <Text>{t('pdf.prepared', { client: view.businessName })}</Text>
            <Text render={({ pageNumber, totalPages }) => t('pdf.page', { page: pageNumber, total: totalPages })} />
          </View>
          <Text style={s.footerNote}>
            {t('pdf.note', { zone: (view.timezone ?? '—').replaceAll('_', ' '), currency: currency ?? '—' })}{view.settling ? ` ${t('pdf.settling')}` : ''}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
