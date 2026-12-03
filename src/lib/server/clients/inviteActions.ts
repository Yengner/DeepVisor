'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ACTIVE_BUSINESS_COOKIE } from '@/lib/server/actions/business/context';
import { isLocale, LOCALE_COOKIE, LOCALE_COOKIE_OPTIONS, LOCALE_USER_COOKIE } from '@/i18n/locales';
import { createServerClient } from '@/lib/server/supabase/server';
import { redeemInvite, type RedeemFailure } from './invites';

/**
 * The "Open my page" button on a client sign-in link. Server actions only accept same-origin
 * posts, so another site can't sign someone into a link's account.
 */
export async function acceptInviteAction(token: string, locale?: string): Promise<{ error: RedeemFailure }> {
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
  // The language the sender chose becomes this login's language, so every page opens in it.
  if (isLocale(locale)) {
    const options = { ...LOCALE_COOKIE_OPTIONS, secure: process.env.NODE_ENV === 'production' };
    await supabase.from('users').update({ preferred_locale: locale }).eq('id', result.userId).then(({ error: saveError }) => {
      if (saveError) console.error('Client language not saved', { code: saveError.code });
    });
    store.set(LOCALE_COOKIE, locale, options);
    store.set(LOCALE_USER_COOKIE, result.userId, options);
  }
  redirect('/welcome');
}
