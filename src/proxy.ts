import { type NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { needsViewerCheck, updateSession } from './lib/server/supabase/proxy';

export async function proxy(request: NextRequest) {
  // API reads and machine routes pass straight through, as before this proxy covered /api.
  if (request.nextUrl.pathname.startsWith('/api/') && !needsViewerCheck(request.method, request.nextUrl.pathname)) {
    return NextResponse.next()
  }
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - Specific asset file types like .svg, .png, etc.
     */
    "/((?!_next/|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$).*)",
  ],
};
