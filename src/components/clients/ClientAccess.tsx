'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Alert, Button, CopyButton, Group, SegmentedControl, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { IconBrandWhatsapp, IconCopy, IconMessage, IconShare } from '@tabler/icons-react';
import { cancelClientInvite, createClientInvite, removeClientViewer } from '@/lib/server/clients/actions';
import type { ClientAccess as Access } from '@/lib/server/clients/invites';
import { isPlaceholderEmail } from '@/lib/shared/clients/placeholderEmail';

/**
 * Give a client a view-only page: make a one-time link and send it from your own phone or email.
 * The link is shown once, right after it's made; DeepVisor keeps only a hash of it.
 */
type Template = 'welcome' | 'renewed' | 'report';
/** The words for each language, made on the server so a page in one language can be sent in the other. */
export type AccessCopy = Record<'en' | 'es', {
  presets: Record<Template, string>;
  greetings: Record<Template, { title: string; body: string }>;
}>;

export function ClientAccess({ businessId, businessName, access, copy }: { businessId: string; businessName: string; access: Access; copy: AccessCopy }) {
  const t = useTranslations('clients.access');
  const locale = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<{ url: string; email: string } | null>(null);
  // The words that go with the link. Pick a preset, tweak it if you like; the private link is added under it.
  const [template, setTemplate] = useState<Template>('welcome');
  // The language their page opens in, and the one the message is written in.
  const [language, setLanguage] = useState<'en' | 'es'>(locale === 'es' ? 'es' : 'en');
  const [text, setText] = useState(() => copy[locale === 'es' ? 'es' : 'en'].presets.welcome);
  // The page they land on greets them with the same words: the preset rides along in the link.
  const params = new URLSearchParams();
  if (template !== 'welcome') params.set('m', template);
  params.set('l', language);
  const sendUrl = link ? `${link.url}?${params}` : '';
  const message = link ? `${text.trim()}\n\n${sendUrl}` : '';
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
          <TextInput size="md" type="email" autoComplete="off" maxLength={320} label={t('email')} description={t('emailHint')} value={email}
            onChange={(event) => setEmail(event.currentTarget.value)} style={{ flex: '1 1 240px' }} />
          <Button size="md" type="submit" loading={pending}>{pending ? t('creating') : t('create')}</Button>
        </Group>
      </form>
      {error && <Alert color="red" role="alert">{error}</Alert>}

      <Stack gap="xs">
        <Text fw={700} size="sm">{t('messageTitle')}</Text>
        <Text size="xs" c="dimmed">{t('language')}</Text>
        <SegmentedControl fullWidth size="sm" aria-label={t('language')} value={language}
          onChange={(value) => { const next = value as 'en' | 'es'; setLanguage(next); setText(copy[next].presets[template]); }}
          data={[{ value: 'en', label: 'English' }, { value: 'es', label: 'Español' }]} />
        <SegmentedControl fullWidth size="sm" aria-label={t('messageTitle')} value={template}
          onChange={(value) => { const key = value as Template; setTemplate(key); setText(copy[language].presets[key]); }}
          data={(['welcome', 'renewed', 'report'] as const).map((key) => ({ value: key, label: t(`templates.${key}.name`) }))} />
        <Textarea autosize minRows={4} maxRows={8} maxLength={600} aria-label={t('messageTitle')} value={text} onChange={(event) => setText(event.currentTarget.value)} />
        <Text size="sm" c="dimmed">{link ? sendUrl : t('linkGoesHere')}</Text>
        <Stack gap={2} p="sm" style={{ border: '1px solid var(--dv-card-border)', borderRadius: 12 }}>
          <Text size="xs" c="dimmed">{t('opensTo')}</Text>
          <Text fw={700}>{copy[language].greetings[template].title}</Text>
          <Text size="sm">{copy[language].greetings[template].body}</Text>
        </Stack>
      </Stack>

      {link && (
        <Alert color="blue" role="status" title={isPlaceholderEmail(link.email) ? t('newLinkNoEmail') : t('newLink', { email: link.email })}>
          <Stack gap="sm">
            <Text size="sm" style={{ overflowWrap: 'anywhere' }}>{sendUrl}</Text>
            <Group gap="xs" wrap="wrap">
              <CopyButton value={sendUrl}>{({ copied, copy }) => (
                <Button size="sm" variant="light" leftSection={<IconCopy size={16} />} onClick={copy}>{copied ? t('copied') : t('copy')}</Button>
              )}</CopyButton>
              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <Button size="sm" variant="light" leftSection={<IconShare size={16} />}
                  onClick={() => navigator.share({ title: t('messageSubject', { business: businessName }), text: message }).catch(() => {})}>{t('share')}</Button>
              )}
              <Button size="sm" variant="light" component="a" href={`sms:?&body=${encodeURIComponent(message)}`} leftSection={<IconMessage size={16} />}>{t('text')}</Button>
              <Button size="sm" variant="light" component="a" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" leftSection={<IconBrandWhatsapp size={16} />}>{t('whatsapp')}</Button>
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
                {isPlaceholderEmail(invite.email) ? t('noEmail') : invite.email} · {invite.status === 'pending' ? t('expiresOn', { date: date(invite.expiresAt) }) : invite.status === 'expired' ? t('expiredOn') : t('revokedLink')}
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
            <Text size="sm" style={{ overflowWrap: 'anywhere' }}>{isPlaceholderEmail(viewer.email) ? (viewer.name ?? t('openedByLink')) : viewer.name ? `${viewer.name} (${viewer.email ?? ''})` : viewer.email}</Text>
            <Button size="xs" variant="subtle" color="red" disabled={pending} onClick={() => act(() => removeClientViewer(businessId, viewer.userId))}>{t('remove')}</Button>
          </Group>
        ))}
      </Stack>
    </Stack>
  );
}
