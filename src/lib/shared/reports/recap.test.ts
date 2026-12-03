import { describe, expect, it } from 'vitest';
import { lastCompleted, nextPeriod, parseRecapPeriod, previousPeriod, settling } from './recap';

describe('recap periods', () => {
  it('last week ends yesterday when today is Monday', () => {
    expect(lastCompleted('week', '2026-12-07')).toMatchObject({ from: '2026-11-30', to: '2026-12-06', key: '2026-11-30' });
  });
  it('on a Sunday, last week is the one before this Monday', () => {
    expect(lastCompleted('week', '2026-12-06')).toMatchObject({ from: '2026-11-23', to: '2026-11-29' });
  });
  it('last month rolls over the year', () => {
    expect(lastCompleted('month', '2027-01-15')).toMatchObject({ key: '2026-12', from: '2026-12-01', to: '2026-12-31' });
    expect(lastCompleted('month', '2026-03-02')).toMatchObject({ key: '2026-02', to: '2026-02-28' });
  });
  it('falls back for invalid, unfinished or non-Monday keys', () => {
    const fb = lastCompleted('week', '2026-12-02');
    expect(parseRecapPeriod('week', 'nope', '2026-12-02')).toEqual(fb);
    expect(parseRecapPeriod('week', '2026-12-01', '2026-12-02')).toEqual(fb);
    expect(parseRecapPeriod('week', '2026-11-24', '2026-12-02')).toEqual(fb);
    expect(parseRecapPeriod('month', '2026-12', '2026-12-02')).toEqual(lastCompleted('month', '2026-12-02'));
    expect(parseRecapPeriod('month', '2010-01', '2026-12-02')).toEqual(lastCompleted('month', '2026-12-02'));
  });
  it('accepts a finished key and walks back and forward', () => {
    const p = parseRecapPeriod('week', '2026-11-16', '2026-12-02');
    expect(p.to).toBe('2026-11-22');
    expect(previousPeriod(p).from).toBe('2026-11-09');
    expect(nextPeriod(p, '2026-12-02')?.from).toBe('2026-11-23');
    expect(nextPeriod(lastCompleted('week', '2026-12-02'), '2026-12-02')).toBeNull();
    expect(previousPeriod(parseRecapPeriod('month', '2026-01', '2026-12-02')).key).toBe('2025-12');
  });
  it('flags recent periods as settling', () => {
    expect(settling(lastCompleted('week', '2026-12-07'), '2026-12-07')).toBe(true);
    expect(settling(parseRecapPeriod('week', '2026-11-16', '2026-12-07'), '2026-12-07')).toBe(false);
  });
});
