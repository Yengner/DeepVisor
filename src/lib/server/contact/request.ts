import { createHash } from 'node:crypto';

/**
 * The landing page "Talk to us" form. Pure: parsing and the visitor fingerprint, no I/O.
 * The operator's own phone number is never part of the page or this code; requests are saved
 * and shown to the operator in DeepVisor, who replies from their own phone.
 */

export type ContactRequest = { name: string; contact: string; business: string | null; message: string | null };

const PHONE = /^\+?[\d\s().-]{7,20}$/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
const clean = (value: unknown, max: number) => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';

/** A name plus a phone number or email. `website` is a hidden field only bots fill in. */
export function parseContactRequest(input: Record<string, unknown>): ContactRequest | 'invalid' | 'bot' {
  if (clean(input.website, 200)) return 'bot';
  const name = clean(input.name, 100);
  const contact = clean(input.contact, 200);
  const digits = contact.replace(/\D/g, '');
  const isPhone = PHONE.test(contact) && digits.length >= 7 && digits.length <= 15;
  if (!name || !(isPhone || EMAIL.test(contact))) return 'invalid';
  return { name, contact, business: clean(input.business, 150) || null, message: clean(input.message, 1000) || null };
}

/** A one-way, daily-changing fingerprint for rate limiting; the address itself is never saved. */
export function visitorHash(ip: string, now: Date): string {
  return createHash('sha256').update(`deepvisor-contact:${now.toISOString().slice(0, 10)}:${ip}`).digest('hex');
}

/** The bell notification text, in English like other saved notification fallbacks. */
export function contactNotice(request: ContactRequest): { title: string; message: string } {
  const details = [request.contact, request.business, request.message].filter(Boolean).join(' · ');
  return { title: `New request from ${request.name}`, message: details.slice(0, 1000) };
}
