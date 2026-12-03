'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Alert, Button, Group, SegmentedControl, Select, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { deleteEntryAction, markPaidAction, recordEntryAction, type BooksActionResult } from '@/lib/server/books/actions';
import { CATEGORIES_FOR, METHODS, formatCents, type Category, type Direction } from '@/lib/shared/books/model';
import type { Entry } from '@/lib/server/books/store';

type Option = { id: string; name: string };

function useBooksAction() {
  const t = useTranslations('books');
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (action: () => Promise<BooksActionResult>, done?: () => void) => start(async () => {
    setError(null);
    const result = await action().catch((): BooksActionResult => ({ ok: false, error: 'failed' }));
    if (!result.ok) { setError(t(`error.${result.error}`)); return; }
    done?.();
    router.refresh();
  });
  return { pending, error, run };
}

/**
 * Records money in (from a business) or out (to a creative, or an expense). `fixed` locks the form
 * to one business or creative when it sits on that business's or person's page.
 */
export function RecordEntryForm({ businesses, creatives, fixed }: {
  businesses: Option[]; creatives: Option[];
  fixed?: { direction: Direction; businessId?: string; creativeId?: string };
}) {
  const t = useTranslations('books');
  const { pending, error, run } = useBooksAction();
  const today = new Date().toLocaleDateString('en-CA');
  const start = (direction: Direction) => ({
    direction, category: (direction === 'in' ? 'monthly_fee' : 'creative_pay') as Category, amount: '', entryOn: today,
    status: 'paid' as 'paid' | 'due', method: 'zelle' as string | null, note: '',
    businessId: fixed?.businessId ?? (direction === 'in' ? businesses[0]?.id ?? '' : ''),
    creativeId: fixed?.creativeId ?? (direction === 'out' ? creatives[0]?.id ?? '' : ''),
  });
  const [values, setValues] = useState(start(fixed?.direction ?? 'in'));
  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => setValues((old) => ({ ...old, [key]: value }));
  const out = values.direction === 'out';
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      run(() => recordEntryAction({ ...values, businessId: values.businessId || null, creativeId: values.creativeId || null }),
        () => setValues({ ...start(values.direction), businessId: values.businessId, creativeId: values.creativeId }));
    }}>
      <Stack gap="sm">
        {!fixed && (
          <SegmentedControl fullWidth value={values.direction} onChange={(value) => setValues(start(value as Direction))}
            data={[{ value: 'in', label: t('in') }, { value: 'out', label: t('out') }]} />
        )}
        <Group grow align="flex-start" wrap="wrap">
          <TextInput size="md" required inputMode="decimal" maxLength={12} label={t('amount')} leftSection="$" value={values.amount}
            onChange={(e) => set('amount', e.currentTarget.value)} />
          <Select size="md" label={t('category')} allowDeselect={false} value={values.category}
            onChange={(value) => value && set('category', value as Category)}
            data={CATEGORIES_FOR[values.direction].map((category) => ({ value: category, label: t(`categories.${category}`) }))} />
        </Group>
        <Group grow align="flex-start" wrap="wrap">
          {!fixed?.businessId && (
            <Select size="md" label={t('business')} clearable={out} value={values.businessId || null}
              onChange={(value) => set('businessId', value ?? '')} data={businesses.map((b) => ({ value: b.id, label: b.name }))} />
          )}
          {out && !fixed?.creativeId && (
            <Select size="md" label={t('creative')} clearable value={values.creativeId || null}
              onChange={(value) => set('creativeId', value ?? '')} data={creatives.map((c) => ({ value: c.id, label: c.name }))} />
          )}
        </Group>
        <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
          <Select size="md" label={t('status')} allowDeselect={false} value={values.status}
            onChange={(value) => value && set('status', value as 'paid' | 'due')} data={[{ value: 'paid', label: t('paid') }, { value: 'due', label: t('due') }]} />
          <TextInput size="md" type="date" label={t('date')} value={values.entryOn} max={values.status === 'paid' ? today : undefined}
            onChange={(e) => set('entryOn', e.currentTarget.value)} />
          {values.status === 'paid' && (
            <Select size="md" label={t('method')} clearable value={values.method}
              onChange={(value) => set('method', value)} data={METHODS.map((method) => ({ value: method, label: t(`methods.${method}`) }))} />
          )}
        </SimpleGrid>
        <TextInput size="md" maxLength={500} label={t('note')} value={values.note} onChange={(e) => set('note', e.currentTarget.value)} />
        {error && <Alert color="red" role="alert">{error}</Alert>}
        <Group><Button size="md" type="submit" loading={pending} disabled={!values.amount.trim()}>{t('save')}</Button></Group>
      </Stack>
    </form>
  );
}

/** Entries, newest first. Money in reads green, money out plain; unpaid amounts say so in words. */
export function EntryList({ entries, empty }: { entries: Entry[]; empty: string }) {
  const t = useTranslations('books');
  const locale = useLocale() === 'es' ? 'es-US' : 'en-US';
  const { pending, error, run } = useBooksAction();
  const day = (iso: string) => new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
  if (entries.length === 0) return <Text size="sm" c="dimmed">{empty}</Text>;
  return (
    <Stack gap={0}>
      {error && <Alert color="red" role="alert">{error}</Alert>}
      {entries.map((entry) => {
        const who = entry.direction === 'in'
          ? entry.businessName && t('from', { name: entry.businessName })
          : entry.creativeName ? t('to', { name: entry.creativeName }) : entry.businessName;
        return (
          <Group key={entry.id} justify="space-between" align="flex-start" wrap="nowrap" gap="sm" py="sm" style={{ borderTop: '1px solid var(--dv-card-border)' }}>
            <Stack gap={2} style={{ minWidth: 0 }}>
              <Text fw={700} style={{ overflowWrap: 'anywhere' }}>{t(`categories.${entry.category}`)}{who ? ` · ${who}` : ''}</Text>
              <Text size="sm" c="dimmed">
                {entry.status === 'paid' && entry.paidOn ? t('paidOn', { date: day(entry.paidOn) }) : t('dueOn', { date: day(entry.entryOn) })}
                {entry.method ? ` · ${t(`methods.${entry.method}`)}` : ''}
              </Text>
              {entry.note && <Text size="sm" style={{ overflowWrap: 'anywhere' }}>{entry.note}</Text>}
              <Group gap="xs" mt={4}>
                {entry.status === 'due' && <Button size="xs" variant="light" disabled={pending} onClick={() => run(() => markPaidAction(entry.id, null))}>{t('markPaid')}</Button>}
                <Button size="xs" variant="subtle" color="red" disabled={pending} onClick={() => run(() => deleteEntryAction(entry.id))}>{t('delete')}</Button>
              </Group>
            </Stack>
            <Stack gap={2} align="flex-end" style={{ flex: 'none' }}>
              <Text fw={800} style={{ fontVariantNumeric: 'tabular-nums' }} c={entry.direction === 'in' ? 'teal.8' : undefined}>
                {entry.direction === 'in' ? '+' : '−'}{formatCents(entry.amountCents, locale, entry.currency)}
              </Text>
              {entry.status === 'due' && <Text size="xs" fw={700} c="orange.8">{t('owedBadge')}</Text>}
            </Stack>
          </Group>
        );
      })}
    </Stack>
  );
}
