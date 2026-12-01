import type { CSSProperties } from 'react';
import { getTranslations } from 'next-intl/server';
import type { IconType } from 'react-icons';
import {
  SiFacebook, SiGoogleads, SiGooglemaps, SiInstagram, SiLinkedin, SiMessenger, SiOpenai, SiPinterest, SiReddit,
  SiSnapchat, SiSpotify, SiThreads, SiTiktok, SiWhatsapp, SiYelp, SiYoutube,
} from 'react-icons/si';
import classes from './AccountStrip.module.css';

/**
 * Example ad accounts across the platforms DeepVisor brings together, one kind of local business
 * each, gliding past under the hero as raised tiles. Labels only, no numbers: nothing here reads
 * as a real result. Which platforms work today is stated in the hero and the spider web.
 * The list is drawn twice for a seamless loop; the copy is hidden from assistive tech.
 * Reduced motion: a still row you can scroll sideways.
 */
type Business = 'salon' | 'barber' | 'nails' | 'lash' | 'gym' | 'spa' | 'restaurant' | 'dental' | 'boutique'
  | 'realtor' | 'coffee' | 'plumber' | 'auto' | 'foodTruck' | 'venue' | 'lawFirm';
type Platform = 'instagram' | 'whatsapp' | 'facebook' | 'messenger' | 'google' | 'maps' | 'youtube' | 'tiktok'
  | 'snapchat' | 'pinterest' | 'linkedin' | 'threads' | 'reddit' | 'yelp' | 'spotify' | 'chatgpt';
const accounts: { business: Business; platform: Platform; icon: IconType }[] = [
  { business: 'salon', platform: 'instagram', icon: SiInstagram },
  { business: 'spa', platform: 'google', icon: SiGoogleads },
  { business: 'restaurant', platform: 'tiktok', icon: SiTiktok },
  { business: 'barber', platform: 'whatsapp', icon: SiWhatsapp },
  { business: 'dental', platform: 'youtube', icon: SiYoutube },
  { business: 'boutique', platform: 'pinterest', icon: SiPinterest },
  { business: 'plumber', platform: 'yelp', icon: SiYelp },
  { business: 'nails', platform: 'facebook', icon: SiFacebook },
  { business: 'foodTruck', platform: 'maps', icon: SiGooglemaps },
  { business: 'gym', platform: 'snapchat', icon: SiSnapchat },
  { business: 'realtor', platform: 'linkedin', icon: SiLinkedin },
  { business: 'lash', platform: 'messenger', icon: SiMessenger },
  { business: 'auto', platform: 'reddit', icon: SiReddit },
  { business: 'coffee', platform: 'threads', icon: SiThreads },
  { business: 'venue', platform: 'spotify', icon: SiSpotify },
  { business: 'lawFirm', platform: 'chatgpt', icon: SiOpenai },
];

export default async function AccountStrip() {
  const t = await getTranslations('public.strip');
  const row = (copy: boolean) => (
    <ul className={classes.row} aria-hidden={copy || undefined}>
      {accounts.map(({ business, platform, icon: Icon }, i) => (
        <li key={i} className={classes.card} style={{ '--i': i } as CSSProperties}>
          <span className={classes.icon} data-platform={platform}><Icon aria-hidden /></span>
          <span className={classes.text}>
            <strong>{t(business)}</strong>
            <span>{t(platform)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <section className={classes.strip} aria-label={t('label')}>
      <div className={classes.viewport}>
        <div className={classes.track}>{row(false)}{row(true)}</div>
      </div>
    </section>
  );
}
