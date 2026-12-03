import { NextRequest, NextResponse } from 'next/server';
import React from 'react';
import { renderToBuffer } from '@react-pdf/renderer';
import { getLocale, getTranslations } from 'next-intl/server';
import { createSupabaseClient } from '@/lib/server/supabase/server';
import { reportExportError } from '@/lib/server/reports/access';
import { getOrCreateOrganizationBusinessContext } from '@/lib/server/actions/business/context';
import { loadRecap } from '@/lib/server/reports/recap/load';
import { RecapPdfDocument } from '@/lib/server/reports/recap/pdf/RecapPdf';
import { fetchPdfImage } from '@/lib/server/reports/recap/pdf/images';
import { toReportFileName } from '@/lib/server/reports/pdf/renderReportPdf';

export const runtime = 'nodejs';

/** Downloads the weekly or monthly recap as a PDF for the signed-in user's selected account. */
export async function GET(request: NextRequest) {
  try {
    const client = await createSupabaseClient();
    const { data: { user }, error: authError } = await client.auth.getUser();
    if (authError || !user) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
    const context = await getOrCreateOrganizationBusinessContext(user.id);
    const params = request.nextUrl.searchParams;
    const kind = params.get('view') === 'month' ? 'month' : 'week';
    const demo = ['1', 'true', 'yes'].includes(params.get('demo') ?? '');
    const view = await loadRecap({ businessId: context.businessId, organizationName: context.organizationName, kind, key: params.get('period'), demo });
    if (!view) return NextResponse.json({ message: 'No ad account is selected.' }, { status: 404 });
    const [localeCode, t] = await Promise.all([getLocale(), getTranslations('recap')]);
    const thumbEntries = await Promise.all(view.topAds.map(async (ad) => {
      const url = [ad.preview?.image, ...(ad.preview?.fallbackImages ?? []), ad.preview?.fallbackImage].find((u): u is string => !!u);
      return [ad.id, await fetchPdfImage(url)] as const;
    }));
    const document = React.createElement(RecapPdfDocument, {
      view, locale: localeCode === 'es' ? 'es-US' : 'en-US', thumbs: Object.fromEntries(thumbEntries),
      t: (key: string, values?: Record<string, string | number>) => t(key as never, values as never),
    }) as unknown as Parameters<typeof renderToBuffer>[0];
    const buffer = await renderToBuffer(document);
    const name = `${toReportFileName(view.businessName)}-${kind === 'week' ? 'weekly' : 'monthly'}-report-${view.period.key}.pdf`;
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: { 'Content-Type': 'application/pdf', 'Cache-Control': 'private, no-store', 'Content-Disposition': `attachment; filename="${name}"` },
    });
  } catch (error) {
    const failure = reportExportError(error);
    if (failure.status === 500) console.error('Recap export unavailable');
    return NextResponse.json({ message: failure.message }, { status: failure.status });
  }
}
