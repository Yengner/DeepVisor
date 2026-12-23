import 'server-only';

const MAX_BYTES = 2_000_000;

/**
 * Fetches an ad picture for the PDF as a data URI. https only; jpeg/png only (react-pdf cannot draw
 * others); short timeout and size cap. Any failure returns null, so a picture never breaks the report.
 */
export async function fetchPdfImage(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return null;
    const response = await fetch(parsed, { signal: AbortSignal.timeout(3000), redirect: 'error', cache: 'no-store' });
    if (!response.ok) return null;
    const type = (response.headers.get('content-type') ?? '').split(';')[0].trim();
    if (type !== 'image/jpeg' && type !== 'image/png') return null;
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length === 0 || buffer.length > MAX_BYTES) return null;
    return `data:${type};base64,${buffer.toString('base64')}`;
  } catch {
    return null;
  }
}
