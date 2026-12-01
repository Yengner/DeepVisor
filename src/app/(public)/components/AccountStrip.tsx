import type { CSSProperties } from 'react';
import { getTranslations } from 'next-intl/server';
import type { IconType } from 'react-icons';
import { SiFacebook, SiInstagram, SiMessenger, SiWhatsapp } from 'react-icons/si';
import classes from './AccountStrip.module.css';

/**
 * Example ad accounts, one per kind of local business, gliding past under the hero as raised
 * tiles. Only platforms DeepVisor handles today, so no status labels are needed (planned
 * platforms live in the spider web). Labels only, no numbers: nothing here reads as a real
 * result. The list is drawn twice for a seamless loop; the copy is hidden from assistive tech.
 * Reduced motion: a still row you can scroll sideways.
 */
type Business = 'salon' | 'barber' | 'nails' | 'lash' | 'gym';
type Platform = 'instagram' | 'whatsapp' | 'facebook' | 'messenger';
const accounts: { business: Business; platform: Platform; icon: IconType }[] = [
  { business: 'salon', platform: 'instagram', icon: SiInstagram },
  { business: 'barber', platform: 'whatsapp', icon: SiWhatsapp },
  { business: 'nails', platform: 'facebook', icon: SiFacebook },
  { business: 'lash', platform: 'messenger', icon: SiMessenger },
  { business: 'gym', platform: 'instagram', icon: SiInstagram },
  { business: 'salon', platform: 'whatsapp', icon: SiWhatsapp },
  { business: 'barber', platform: 'facebook', icon: SiFacebook },
  { business: 'nails', platform: 'instagram', icon: SiInstagram },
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
