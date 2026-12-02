import { describe, expect, it } from 'vitest';
import { formatCents, monthRange, parseAmount, parseEntry, summarize } from './model';

const BIZ = '11111111-1111-1111-1111-111111111111';
const CRE = '22222222-2222-2222-2222-222222222222';
const today = '2026-12-02';

describe('parseAmount', () => {
  it('reads dollars the way people type them', () => {
    expect(parseAmount('$1,250.50')).toBe(125050);
    expect(parseAmount('150')).toBe(15000);
    expect(parseAmount(99.9)).toBe(9990);
  });
  it('refuses zero, negatives, extra decimals and words', () => {
    for (const bad of ['0', '-5', '1.234', 'abc', '', null]) expect(parseAmount(bad)).toBeNull();
  });
});

describe('parseEntry', () => {
  it('records a fee received from a business', () => {
    expect(parseEntry({ direction: 'in', category: 'monthly_fee', amount: '300', businessId: BIZ, entryOn: today, method: 'zelle' }, today))
      .toEqual({ direction: 'in', category: 'monthly_fee', businessId: BIZ, creativeId: null, workLogId: null, amountCents: 30000, status: 'paid', entryOn: today, method: 'zelle', note: null });
  });
  it('records pay owed to a creative, due later', () => {
    expect(parseEntry({ direction: 'out', category: 'creative_pay', amount: '150', creativeId: CRE, businessId: BIZ, entryOn: '2026-12-15', status: 'due' }, today))
      .toMatchObject({ direction: 'out', creativeId: CRE, status: 'due', entryOn: '2026-12-15' });
  });
  it('explains what is missing', () => {
    expect(parseEntry({ direction: 'in', category: 'monthly_fee', amount: '0', businessId: BIZ, entryOn: today }, today)).toBe('amount');
    expect(parseEntry({ direction: 'in', category: 'monthly_fee', amount: '5', entryOn: today }, today)).toBe('party');
    expect(parseEntry({ direction: 'out', category: 'creative_pay', amount: '5', entryOn: today }, today)).toBe('party');
    expect(parseEntry({ direction: 'in', category: 'creative_pay', amount: '5', businessId: BIZ, entryOn: today }, today)).toBe('category');
    expect(parseEntry({ direction: 'in', category: 'content', amount: '5', businessId: BIZ, entryOn: '2026-12-20' }, today)).toBe('date');
  });
  it('never puts a creative on money in', () => {
    expect(parseEntry({ direction: 'in', category: 'content', amount: '5', businessId: BIZ, creativeId: CRE, entryOn: today }, today)).toMatchObject({ creativeId: null });
  });
});

describe('monthRange', () => {
  it('covers the whole month and its neighbours', () => {
    expect(monthRange('2026-02', today)).toEqual({ month: '2026-02', from: '2026-02-01', to: '2026-02-28', prev: '2026-01', next: '2026-03' });
    expect(monthRange('2026-12', today)).toMatchObject({ to: '2026-12-31', next: '2027-01' });
    expect(monthRange('garbage', today).month).toBe('2026-12');
  });
});

it('summarizes a month by payment day and keeps every unpaid amount owed', () => {
  const range = { from: '2026-12-01', to: '2026-12-31' };
  expect(summarize([
    { direction: 'in', status: 'paid', amountCents: 30000, entryOn: '2026-11-30', paidOn: '2026-12-02' },
    { direction: 'in', status: 'paid', amountCents: 10000, entryOn: '2026-11-01', paidOn: '2026-11-01' },
    { direction: 'out', status: 'paid', amountCents: 15000, entryOn: '2026-12-03', paidOn: '2026-12-03' },
    { direction: 'in', status: 'due', amountCents: 20000, entryOn: '2026-10-01', paidOn: null },
    { direction: 'out', status: 'due', amountCents: 5000, entryOn: '2027-01-05', paidOn: null },
  ], range)).toEqual({ receivedCents: 30000, paidOutCents: 15000, keptCents: 15000, owedToYouCents: 20000, youOweCents: 5000 });
});

it('formats money without needless cents', () => {
  expect(formatCents(30000, 'en-US')).toBe('$300');
  expect(formatCents(125050, 'en-US')).toBe('$1,250.50');
});
