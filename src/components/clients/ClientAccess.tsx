'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Alert, Button, CopyButton, Group, SegmentedControl, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { IconCopy, IconMail, IconMessage, IconShare } from '@tabler/icons-react';
import { cancelClientInvite, createClientInvite, removeClientViewer } from '@/lib/server/clients/actions';
import type { ClientAccess as Access } from '@/lib/server/clients/invites';

/**
 * Give a client a view-only page: make a one-time link and send it from your own phone or email.
 * The link is shown once, right after it's made; DeepVisor keeps only a hash of it.
 */
export function ClientAccess({ businessId, businessName, access }: { businessId: string; businessName: string; access: Access }) {
  const t = useTranslations('clients.access');
  const locale = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<{ url: string; email: string } | null>(null);
  // The words that go with the link. Pick a preset, tweak it if you like; the private link is added under it.
  const [template, setTemplate] = useState<'welcome' | 'renewed' | 'report'>('welcome');
  const preset = (key: 'welcome' | 'renewed' | 'report') => t(`templates.${key}.text`, { business: businessName });
  const [text, setText] = useState(() => preset('welcome'));
  const message = link ? `${text.trim()}\n\n${link.url}` : '';
  const date = (iso: string) => new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(new Date(iso));
  const act = (work: () => Promise<{ ok: boolean }>) => start(async () => {
    setError(null);
    const result = await work().catch(() => ({ ok: false }));
    if (!result.ok) setError(t('errorFailed'));
    router.refresh();
  });

  return (
    <Stack gap="md">
      <form onSubmit={(event) => {
        event.preventDefault();
        start(async () => {
          setError(null);
          const result = await createClientInvite(businessId, email).catch(() => ({ ok: false as const, error: 'failed' as const }));
          if (!result.ok) { setError(result.error === 'email' ? t('errorEmail') : t('errorFailed')); return; }
          setLink({ url: result.url, email: result.email });
          setEmail('');
          router.refresh();
        });
      }}>
        <Group align="flex-end" gap="sm" wrap="wrap">
          <TextInput size="md" type="email" autoComplete="off" required maxLength={320} label={t('email')} value={email}
            onChange={(event) => setEmail(event.currentTarget.value)} style={{ flex: '1 1 240px' }} />
          <Button size="md" type="submit" loading={pending} disabled={!email.trim()}>{pending ? t('creating') : t('create')}</Button>
        </Group>
      </form>
      {error && <Alert color="red" role="alert">{error}</Alert>}

      <Stack gap="xs">
        <Text fw={700} size="sm">{t('messageTitle')}</Text>
        <SegmentedControl fullWidth size="sm" aria-label={t('messageTitle')} value={template}
          onChange={(value) => { const key = value as typeof template; setTemplate(key); setText(preset(key)); }}
          data={(['welcome', 'renewed', 'report'] as const).map((key) => ({ value: key, label: t(`templates.${key}.name`) }))} />
        <Textarea autosize minRows={4} maxRows={8} maxLength={600} aria-label={t('messageTitle')} value={text} onChange={(event) => setText(event.currentTarget.value)} />
        <Text size="sm" c="dimmed">{link ? link.url : t('linkGoesHere')}</Text>
      </Stack>

      {link && (
        <Alert color="blue" role="status" title={t('newLink', { email: link.email })}>
          <Stack gap="sm">
            <Text size="sm" style={{ overflowWrap: 'anywhere' }}>{link.url}</Text>
            <Group gap="xs" wrap="wrap">
              <CopyButton value={link.url}>{({ copied, copy }) => (
                <Button size="sm" variant="light" leftSection={<IconCopy size={16} />} onClick={copy}>{copied ? t('copied') : t('copy')}</Button>
              )}</CopyButton>
              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <Button size="sm" variant="light" leftSection={<IconShare size={16} />}
                  onClick={() => navigator.share({ title: t('messageSubject', { business: businessName }), text: message }).catch(() => {})}>{t('share')}</Button>
              )}
              <Button size="sm" variant="light" component="a" href={`sms:?&body=${encodeURIComponent(message)}`} leftSection={<IconMessage size={16} />}>{t('text')}</Button>
              <Button size="sm" variant="light" component="a" leftSection={<IconMail size={16} />}
                href={`mailto:${encodeURIComponent(link.email)}?subject=${encodeURIComponent(t('messageSubject', { business: businessName }))}&body=${encodeURIComponent(message)}`}>{t('emailIt')}</Button>
            </Group>
          </Stack>
        </Alert>
      )}

      {access.invites.length > 0 && (
        <Stack gap="xs">
          <Text fw={700} size="sm">{t('pending')}</Text>
          {access.invites.map((invite) => (
            <Group key={invite.id} justify="space-between" gap="xs" wrap="wrap">
              <Text size="sm" style={{ overflowWrap: 'anywhere' }}>
                {invite.email} · {invite.status === 'pending' ? t('expiresOn', { date: date(invite.expiresAt) }) : invite.status === 'expired' ? t('expiredOn') : t('revokedLink')}
              </Text>
              {invite.status === 'pending' && (
                <Button size="xs" variant="subtle" color="red" disabled={pending} onClick={() => act(() => cancelClientInvite(businessId, invite.id))}>{t('cancel')}</Button>
              )}
            </Group>
          ))}
        </Stack>
      )}

      <Stack gap="xs">
        <Text fw={700} size="sm">{t('viewers')}</Text>
        {access.viewers.length === 0 ? <Text size="sm" c="dimmed">{t('none')}</Text> : access.viewers.map((viewer) => (
          <Group key={viewer.userId} justify="space-between" gap="xs" wrap="wrap">
            <Text size="sm" style={{ overflowWrap: 'anywhere' }}>{viewer.name ? `${viewer.name} (${viewer.email ?? ''})` : viewer.email}</Text>
            <Button size="xs" variant="subtle" color="red" disabled={pending} onClick={() => act(() => removeClientViewer(businessId, viewer.userId))}>{t('remove')}</Button>
          </Group>
        ))}
      </Stack>
    </Stack>
  );
}
