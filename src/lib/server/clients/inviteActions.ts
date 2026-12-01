'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ACTIVE_BUSINESS_COOKIE } from '@/lib/server/actions/business/context';
import { createServerClient } from '@/lib/server/supabase/server';
import { redeemInvite, type RedeemFailure } from './invites';

/**
 * The "Open my page" button on a client sign-in link. Server actions only accept same-origin
 * posts, so another site can't sign someone into a link's account.
 */
export async function acceptInviteAction(token: string): Promise<{ error: RedeemFailure }> {
  const result = await redeemInvite(token).catch(() => ({ ok: false as const, error: 'failed' as const }));
  if (!result.ok) return { error: result.error };

  const supabase = await createServerClient();
  const { error } = await supabase.auth.verifyOtp({ type: 'magiclink', token_hash: result.signInHash });
  if (error) {
    console.error('Client link sign-in failed', { code: error.code });
    return { error: 'failed' };
  }
  const store = await cookies();
  store.set(ACTIVE_BUSINESS_COOKIE, result.businessId, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  store.delete('platform_integration_id');
  store.delete('ad_account_row_id');
  redirect('/welcome');
}
