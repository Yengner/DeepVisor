import { beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
const getUser = vi.hoisted(() => vi.fn());
vi.mock('../../supabase/server', () => ({ createSupabaseClient: async () => ({ auth: { getUser } }) }));
vi.mock('../../actions/business/context', () => ({ getOrCreateOrganizationBusinessContext: vi.fn(async () => ({ businessId: 'b1', organizationName: 'Salon Ana' })) }));
vi.mock('./load', () => ({ loadRecap: vi.fn() }));
vi.mock('next-intl/server', async () => {
  const en = (await import('../../../../../messages/en.json')).default;
  const { createTranslator } = await import('next-intl');
  return { getLocale: async () => 'en', getTranslations: async (ns: string) => createTranslator({ locale: 'en', messages: en, namespace: ns as never }) };
});
import { loadRecap } from './load';
import { GET } from '@/app/api/reports/recap/route';
import { buildReportFixture } from '@/modules/reports/shared/fixtures';
import { parseRecapPeriod } from '@/modules/reports/shared/recap';
import { toRecapView } from '@/modules/reports/shared/recapModel';

const today = '2026-10-19';
const request = (qs = '') => new NextRequest(`http://localhost/api/reports/recap${qs}`);
beforeEach(() => {
  vi.clearAllMocks();
  getUser.mockResolvedValue({ data: { user: { id: 'u' } }, error: null });
  vi.mocked(loadRecap).mockResolvedValue(toRecapView({
    payload: buildReportFixture(), previous: buildReportFixture(), period: parseRecapPeriod('week', '2026-10-12', today), today,
    work: [{ day: '2026-10-13', who: null, photoUrl: null, summary: 'Launched the offer', linkUrl: null }],
  }));
});

it('requires a signed-in user', async () => {
  getUser.mockResolvedValue({ data: { user: null }, error: null });
  expect((await GET(request())).status).toBe(401);
});
it('returns a private PDF named for the client and period', async () => {
  const response = await GET(request('?view=week&period=2026-10-12'));
  expect(response.status).toBe(200);
  expect(response.headers.get('content-type')).toBe('application/pdf');
  expect(response.headers.get('cache-control')).toBe('private, no-store');
  expect(response.headers.get('content-disposition')).toContain('weekly-report-2026-10-12.pdf');
  expect(Buffer.from(await response.arrayBuffer()).subarray(0, 5).toString()).toBe('%PDF-');
  expect(loadRecap).toHaveBeenCalledWith(expect.objectContaining({ businessId: 'b1', kind: 'week', key: '2026-10-12', demo: false }));
});
it('answers 404 when no account is selected', async () => {
  vi.mocked(loadRecap).mockResolvedValue(null);
  expect((await GET(request())).status).toBe(404);
});
