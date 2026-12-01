import { describe, expect, it } from 'vitest';
import { contactNotice, parseContactRequest, visitorHash } from './request';

describe('parseContactRequest', () => {
  it('accepts a name with a phone number or an email', () => {
    expect(parseContactRequest({ name: ' Ana  Ruiz ', contact: '(813) 555-0100' }))
      .toEqual({ name: 'Ana Ruiz', contact: '(813) 555-0100', business: null, message: null });
    expect(parseContactRequest({ name: 'Ana', contact: 'ana@salon.com', business: 'Salon Ana', message: 'Hola' }))
      .toEqual({ name: 'Ana', contact: 'ana@salon.com', business: 'Salon Ana', message: 'Hola' });
  });
  it('refuses a missing name or an unusable contact', () => {
    expect(parseContactRequest({ contact: 'ana@salon.com' })).toBe('invalid');
    expect(parseContactRequest({ name: 'Ana', contact: 'call me' })).toBe('invalid');
    expect(parseContactRequest({ name: 'Ana', contact: '12345' })).toBe('invalid');
    expect(parseContactRequest({ name: 'Ana', contact: 42 })).toBe('invalid');
  });
  it('spots the hidden bot field', () => {
    expect(parseContactRequest({ name: 'Ana', contact: 'ana@salon.com', website: 'http://spam' })).toBe('bot');
  });
  it('cuts long text to the stored limits', () => {
    const parsed = parseContactRequest({ name: 'A'.repeat(300), contact: 'ana@salon.com', message: 'x'.repeat(5000) });
    expect(parsed).toMatchObject({ name: 'A'.repeat(100) });
    expect(parsed !== 'invalid' && parsed !== 'bot' && parsed.message?.length).toBe(1000);
  });
});

describe('visitorHash', () => {
  it('never contains the address and changes daily', () => {
    const day1 = visitorHash('203.0.113.9', new Date('2026-12-01T10:00:00Z'));
    expect(day1).toMatch(/^[0-9a-f]{64}$/);
    expect(day1).not.toContain('203');
    expect(visitorHash('203.0.113.9', new Date('2026-12-01T23:00:00Z'))).toBe(day1);
    expect(visitorHash('203.0.113.9', new Date('2026-12-02T10:00:00Z'))).not.toBe(day1);
  });
});

it('words the bell notice with how to reply', () => {
  expect(contactNotice({ name: 'Ana', contact: 'ana@salon.com', business: 'Salon Ana', message: null }))
    .toEqual({ title: 'New request from Ana', message: 'ana@salon.com · Salon Ana' });
});
