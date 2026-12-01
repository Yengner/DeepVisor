import { describe, expect, it } from 'vitest';
import { httpsUrl, parseCreative, parseWorkEntry } from './model';

describe('httpsUrl', () => {
  it('accepts https links and adds the scheme when missing', () => {
    expect(httpsUrl('https://drive.google.com/x')).toBe('https://drive.google.com/x');
    expect(httpsUrl('instagram.com/ana.films')).toBe('https://instagram.com/ana.films');
    expect(httpsUrl('')).toBeNull();
  });
  it('refuses other schemes and non-addresses', () => {
    expect(httpsUrl('http://example.com')).toBeUndefined();
    expect(httpsUrl('javascript:alert(1)')).toBeUndefined();
    expect(httpsUrl('not a link')).toBeUndefined();
  });
});

describe('parseCreative', () => {
  it('keeps a profile with only a name, as an active "other"', () => {
    expect(parseCreative({ name: '  Ana  Films ' })).toEqual({
      name: 'Ana Films', role: 'other', phone: null, email: null, portfolioUrl: null, photoUrl: null, rateNote: null, notes: null, active: true,
    });
  });
  it('reads every field', () => {
    expect(parseCreative({ name: 'Ana', role: 'filmer', email: 'ANA@x.com', phone: '813 555 0100', portfolioUrl: 'vimeo.com/ana', rateNote: '$150 / shoot', active: false }))
      .toMatchObject({ role: 'filmer', email: 'ana@x.com', portfolioUrl: 'https://vimeo.com/ana', rateNote: '$150 / shoot', active: false });
  });
  it('names what is wrong', () => {
    expect(parseCreative({ name: ' ' })).toBe('name');
    expect(parseCreative({ name: 'Ana', email: 'nope' })).toBe('email');
    expect(parseCreative({ name: 'Ana', photoUrl: 'http://x.com/a.jpg' })).toBe('url');
  });
});

describe('parseWorkEntry', () => {
  const today = '2026-12-01';
  it('defaults to today and shared', () => {
    expect(parseWorkEntry({ summary: 'Filmed 4 reels' }, today))
      .toEqual({ summary: 'Filmed 4 reels', happenedOn: today, linkUrl: null, details: null, shared: true });
  });
  it('keeps a past date, a link and a private flag', () => {
    expect(parseWorkEntry({ summary: 'Edited', happenedOn: '2026-11-28', linkUrl: 'drive.google.com/f', shared: false }, today))
      .toMatchObject({ happenedOn: '2026-11-28', linkUrl: 'https://drive.google.com/f', shared: false });
  });
  it('refuses an empty entry, a future day or a bad link', () => {
    expect(parseWorkEntry({ summary: '' }, today)).toBe('summary');
    expect(parseWorkEntry({ summary: 'x', happenedOn: '2026-12-09' }, today)).toBe('date');
    expect(parseWorkEntry({ summary: 'x', linkUrl: 'ftp://x' }, today)).toBe('url');
  });
});
