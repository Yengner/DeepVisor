'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Alert, Button, Checkbox, Group, Select, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { IconExternalLink } from '@tabler/icons-react';
import {
  assignCreativeAction, deleteWorkAction, logWorkAction, saveCreativeAction, shareWorkAction, type CreativeActionResult,
} from '@/lib/server/creatives/actions';
import { CREATIVE_ROLES } from '@/lib/shared/creatives/model';
import type { Creative, TeamMember, WorkLog } from '@/lib/server/creatives/store';

/** Runs an action, refreshes the page on success and keeps the error beside the form. */
function useCreativeAction() {
  const t = useTranslations('creatives');
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (action: () => Promise<CreativeActionResult>, done?: (result: Extract<CreativeActionResult, { ok: true }>) => void) => start(async () => {
    setError(null);
    const result = await action().catch((): CreativeActionResult => ({ ok: false, error: 'failed' }));
    if (!result.ok) { setError(t(`error.${result.error}`)); return; }
    done?.(result);
    router.refresh();
  });
  return { pending, error, run };
}
const FormError = ({ message }: { message: string | null }) => (message ? <Alert color="red" role="alert">{message}</Alert> : null);

export function CreativeForm({ creative }: { creative: Creative | null }) {
  const t = useTranslations('creatives');
  const router = useRouter();
  const { pending, error, run } = useCreativeAction();
  const [saved, setSaved] = useState(false);
  const [values, setValues] = useState({
    name: creative?.name ?? '', role: creative?.role ?? 'filmer', phone: creative?.phone ?? '', email: creative?.email ?? '',
    portfolioUrl: creative?.portfolioUrl ?? '', photoUrl: creative?.photoUrl ?? '', rateNote: creative?.rateNote ?? '', notes: creative?.notes ?? '',
    active: creative?.active ?? true,
  });
  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => { setSaved(false); setValues((old) => ({ ...old, [key]: value })); };
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      run(() => saveCreativeAction(creative?.id ?? null, values), ({ id }) => {
        if (!creative && id) router.push(`/creatives/${id}`); else setSaved(true);
      });
    }}>
      <Stack gap="md">
        <Group grow align="flex-start" wrap="wrap">
          <TextInput size="md" required maxLength={120} label={t('name')} value={values.name} onChange={(e) => set('name', e.currentTarget.value)} />
          <Select size="md" label={t('role')} allowDeselect={false} value={values.role} onChange={(value) => value && set('role', value as typeof values.role)}
            data={CREATIVE_ROLES.map((role) => ({ value: role, label: t(`roles.${role}`) }))} />
        </Group>
        <Group grow align="flex-start" wrap="wrap">
          <TextInput size="md" type="tel" maxLength={40} label={t('phone')} value={values.phone} onChange={(e) => set('phone', e.currentTarget.value)} />
          <TextInput size="md" type="email" maxLength={320} label={t('email')} value={values.email} onChange={(e) => set('email', e.currentTarget.value)} />
        </Group>
        <TextInput size="md" maxLength={500} label={t('portfolio')} placeholder="https://" value={values.portfolioUrl} onChange={(e) => set('portfolioUrl', e.currentTarget.value)} />
        <TextInput size="md" maxLength={500} label={t('photo')} placeholder="https://" value={values.photoUrl} onChange={(e) => set('photoUrl', e.currentTarget.value)} />
        <TextInput size="md" maxLength={200} label={t('rate')} value={values.rateNote} onChange={(e) => set('rateNote', e.currentTarget.value)} />
        <Textarea size="md" autosize minRows={2} maxLength={2000} label={t('notes')} value={values.notes} onChange={(e) => set('notes', e.currentTarget.value)} />
        {creative && <Checkbox label={t('active')} checked={values.active} onChange={(e) => set('active', e.currentTarget.checked)} />}
        <FormError message={error} />
        <Group>
          <Button size="md" type="submit" loading={pending} disabled={!values.name.trim()}>{creative ? t('save') : t('add')}</Button>
          {saved && <Text size="sm" c="teal.8" role="status">{t('saved')}</Text>}
        </Group>
      </Stack>
    </form>
  );
}

/** The businesses one creative works on, with remove and add. */
export function CreativeBusinesses({ creativeId, assigned, available }: { creativeId: string; assigned: Array<{ id: string; name: string }>; available: Array<{ id: string; name: string }> }) {
  const t = useTranslations('creatives');
  const { pending, error, run } = useCreativeAction();
  const [pick, setPick] = useState<string | null>(null);
  return (
    <Stack gap="sm">
      {assigned.map((business) => (
        <Group key={business.id} justify="space-between" wrap="nowrap">
          <Text fw={600} style={{ overflowWrap: 'anywhere' }}>{business.name}</Text>
          <Button size="xs" variant="subtle" color="red" disabled={pending} onClick={() => run(() => assignCreativeAction(creativeId, business.id, false))}>{t('remove')}</Button>
        </Group>
      ))}
      {available.length > 0 && (
        <Group align="flex-end" gap="sm" wrap="wrap">
          <Select size="md" label={t('assign')} placeholder={t('pickBusiness')} data={available.map((b) => ({ value: b.id, label: b.name }))} value={pick} onChange={setPick} style={{ flex: '1 1 220px' }} />
          <Button size="md" variant="light" loading={pending} disabled={!pick} onClick={() => pick && run(() => assignCreativeAction(creativeId, pick, true), () => setPick(null))}>{t('assign')}</Button>
        </Group>
      )}
      <FormError message={error} />
    </Stack>
  );
}

/** A business's creative team on Business details: who is assigned, add someone, log work. */
export function TeamPanel({ businessId, team, creatives }: { businessId: string; team: TeamMember[]; creatives: Array<{ id: string; name: string; active: boolean }> }) {
  const t = useTranslations('creatives');
  const { pending, error, run } = useCreativeAction();
  const [pick, setPick] = useState<string | null>(null);
  const unassigned = creatives.filter((creative) => creative.active && !team.some((member) => member.id === creative.id));
  return (
    <Stack gap="md">
      {team.length === 0 ? <Text size="sm" c="dimmed">{t('noTeam')}</Text> : team.map((member) => (
        <Group key={member.id} justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Avatar member={member} />
            <div><Text fw={700}>{member.name}</Text><Text size="sm" c="dimmed">{t(`roles.${member.role}`)}</Text></div>
          </Group>
          <Button size="xs" variant="subtle" color="red" disabled={pending} onClick={() => run(() => assignCreativeAction(member.id, businessId, false))}>{t('remove')}</Button>
        </Group>
      ))}
      {unassigned.length > 0 && (
        <Group align="flex-end" gap="sm" wrap="wrap">
          <Select size="md" label={t('addCreative')} placeholder={t('pickCreative')} data={unassigned.map((c) => ({ value: c.id, label: c.name }))} value={pick} onChange={setPick} style={{ flex: '1 1 220px' }} />
          <Button size="md" variant="light" loading={pending} disabled={!pick} onClick={() => pick && run(() => assignCreativeAction(pick, businessId, true), () => setPick(null))}>{t('addCreative')}</Button>
        </Group>
      )}
      <FormError message={error} />
      <LogWorkForm businessId={businessId} team={team} />
    </Stack>
  );
}

function LogWorkForm({ businessId, team }: { businessId: string; team: TeamMember[] }) {
  const t = useTranslations('creatives');
  const { pending, error, run } = useCreativeAction();
  const today = new Date().toLocaleDateString('en-CA');
  const empty = { summary: '', details: '', linkUrl: '', happenedOn: today, shared: true, creativeId: team[0]?.id ?? '', payAmount: '' };
  const [values, setValues] = useState(empty);
  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => setValues((old) => ({ ...old, [key]: value }));
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      run(() => logWorkAction(businessId, values.creativeId || null, { ...values, payAmount: values.creativeId ? values.payAmount : '' }), () => setValues({ ...empty, creativeId: values.creativeId }));
    }}>
      <Stack gap="sm">
        <Text fw={800}>{t('logWork')}</Text>
        <TextInput size="md" required maxLength={300} label={t('summary')} value={values.summary} onChange={(e) => set('summary', e.currentTarget.value)} />
        <Group grow align="flex-start" wrap="wrap">
          <Select size="md" label={t('who')} allowDeselect={false} value={values.creativeId}
            onChange={(value) => set('creativeId', value ?? '')} data={[{ value: '', label: t('agency') }, ...team.map((m) => ({ value: m.id, label: m.name }))]} />
          <TextInput size="md" type="date" max={today} label={t('date')} value={values.happenedOn} onChange={(e) => set('happenedOn', e.currentTarget.value)} />
        </Group>
        <TextInput size="md" maxLength={500} label={t('link')} placeholder="https://" value={values.linkUrl} onChange={(e) => set('linkUrl', e.currentTarget.value)} />
        {values.creativeId && (
          <TextInput size="md" inputMode="decimal" maxLength={12} label={t('pay')} description={t('payHint')} leftSection="$"
            value={values.payAmount} onChange={(e) => set('payAmount', e.currentTarget.value)} />
        )}
        <Textarea size="md" autosize minRows={2} maxLength={2000} label={t('details')} value={values.details} onChange={(e) => set('details', e.currentTarget.value)} />
        <Checkbox label={t('shared')} checked={values.shared} onChange={(e) => set('shared', e.currentTarget.checked)} />
        <FormError message={error} />
        <Group><Button size="md" type="submit" loading={pending} disabled={!values.summary.trim()}>{t('logWork')}</Button></Group>
      </Stack>
    </form>
  );
}

export function Avatar({ member }: { member: Pick<TeamMember, 'name' | 'photoUrl'> }) {
  const initials = member.name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('');
  return member.photoUrl
    // eslint-disable-next-line @next/next/no-img-element -- an external link the operator pasted; not a known image host
    ? <img src={member.photoUrl} alt="" width={40} height={40} referrerPolicy="no-referrer" style={{ width: 40, height: 40, borderRadius: 12, objectFit: 'cover', flex: 'none' }} />
    : <span aria-hidden style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 12, flex: 'none', background: '#e1ecff', color: '#0a3c78', fontWeight: 800 }}>{initials}</span>;
}

/**
 * The work log. `manage` adds the operator's controls (share, make private, delete) and shows
 * private entries; the owner's view passes only shared work entries and no controls.
 */
export function WorkLogList({ logs, locale, manage = false, showBusiness }: { logs: WorkLog[]; locale: string; manage?: boolean; showBusiness?: Record<string, string> }) {
  const t = useTranslations('creatives');
  const { pending, error, run } = useCreativeAction();
  const day = (iso: string) => new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
  if (logs.length === 0) return <Text size="sm" c="dimmed">{t('noLogs')}</Text>;
  return (
    <Stack gap={0}>
      <FormError message={error} />
      {logs.map((log) => {
        const event = log.kind !== 'work';
        return (
          <Stack key={log.id} gap={4} py="sm" style={{ borderTop: '1px solid var(--dv-card-border)' }}>
            <Group justify="space-between" gap="xs" wrap="wrap">
              <Text size="sm" c="dimmed">
                {day(log.happenedOn)}
                {log.creativeName && !event ? ` · ${log.creativeName}` : ''}
                {showBusiness?.[log.businessId] ? ` · ${showBusiness[log.businessId]}` : ''}
              </Text>
              {manage && !event && <Text size="xs" fw={700} c={log.shared ? 'teal.8' : 'dimmed'}>{log.shared ? t('sharedBadge') : t('privateBadge')}</Text>}
            </Group>
            <Text fw={event ? 500 : 700} c={event ? 'dimmed' : undefined}>
              {event ? t(log.kind === 'assigned' ? 'assignedEvent' : 'unassignedEvent', { name: log.summary }) : log.summary}
            </Text>
            {log.details && <Text size="sm" style={{ whiteSpace: 'pre-line' }}>{log.details}</Text>}
            {(log.linkUrl || (manage && !event)) && (
              <Group gap="xs" wrap="wrap">
                {log.linkUrl && <Button size="xs" variant="light" component="a" href={log.linkUrl} target="_blank" rel="noopener noreferrer" rightSection={<IconExternalLink size={14} />}>{t('openLink')}</Button>}
                {manage && !event && <>
                  <Button size="xs" variant="subtle" disabled={pending} onClick={() => run(() => shareWorkAction(log.id, !log.shared))}>{log.shared ? t('unshare') : t('share')}</Button>
                  <Button size="xs" variant="subtle" color="red" disabled={pending} onClick={() => run(() => deleteWorkAction(log.id))}>{t('delete')}</Button>
                </>}
              </Group>
            )}
          </Stack>
        );
      })}
    </Stack>
  );
}
