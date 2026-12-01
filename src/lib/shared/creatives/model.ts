/**
 * Creative people an operator works with, and the log of their work. Pure: parsing and wording
 * rules only, no I/O. The limits match the `creatives` and `creative_work_logs` table checks.
 */

export const CREATIVE_ROLES = ['filmer', 'photographer', 'editor', 'designer', 'ads', 'social', 'other'] as const;
export type CreativeRole = (typeof CREATIVE_ROLES)[number];

export type CreativeInput = {
  name: string; role: CreativeRole; phone: string | null; email: string | null; portfolioUrl: string | null;
  photoUrl: string | null; rateNote: string | null; notes: string | null; active: boolean;
};
export type WorkEntryInput = { summary: string; details: string | null; linkUrl: string | null; happenedOn: string; shared: boolean };
export type ParseError = 'name' | 'email' | 'url' | 'summary' | 'date';

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const block = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

/** An https link, or null when empty. `undefined` means the value is not a usable link. */
export function httpsUrl(value: unknown): string | null | undefined {
  const raw = text(value, 500);
  if (!raw) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return url.protocol === 'https:' && url.hostname.includes('.') ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function parseCreative(input: Record<string, unknown>): CreativeInput | ParseError {
  const name = text(input.name, 120);
  if (!name) return 'name';
  const email = text(input.email, 320).toLowerCase() || null;
  if (email && !EMAIL.test(email)) return 'email';
  const portfolioUrl = httpsUrl(input.portfolioUrl);
  const photoUrl = httpsUrl(input.photoUrl);
  if (portfolioUrl === undefined || photoUrl === undefined) return 'url';
  const role = CREATIVE_ROLES.find((item) => item === input.role) ?? 'other';
  return {
    name, role, email, portfolioUrl, photoUrl,
    phone: text(input.phone, 40) || null,
    rateNote: text(input.rateNote, 200) || null,
    notes: block(input.notes, 2000) || null,
    active: input.active !== false,
  };
}

/** A work entry: what was done (required), on which day (not in the future), an optional link. */
export function parseWorkEntry(input: Record<string, unknown>, today: string): WorkEntryInput | ParseError {
  const summary = text(input.summary, 300);
  if (!summary) return 'summary';
  const happenedOn = typeof input.happenedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.happenedOn) ? input.happenedOn : today;
  if (Number.isNaN(Date.parse(`${happenedOn}T00:00:00Z`)) || happenedOn > today) return 'date';
  const linkUrl = httpsUrl(input.linkUrl);
  if (linkUrl === undefined) return 'url';
  return { summary, happenedOn, linkUrl, details: block(input.details, 2000) || null, shared: input.shared !== false };
}
