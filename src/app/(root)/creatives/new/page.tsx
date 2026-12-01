import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import DesignSurface from '@/components/design/DesignSurface';
import { CreativeForm } from '@/components/creatives/CreativeForms';
import { getRequiredAppContext } from '@/lib/server/actions/app/context';
import { getOperator } from '@/lib/server/clients/operator';
import styles from '../../clients/Clients.module.css';

export async function generateMetadata() {
  return { title: (await getTranslations('creatives'))('new') };
}

export default async function NewCreativePage() {
  const { user } = await getRequiredAppContext();
  if (!(await getOperator(user.id))) redirect('/dashboard');
  const t = await getTranslations('creatives');
  return (
    <DesignSurface label="DeepVisor · New creative">
      <div className={`${styles.page} ${styles.narrow}`}>
        <Link href="/creatives">← {t('back')}</Link>
        <h1 className={styles.title}>{t('new')}</h1>
        <section className={styles.card}><CreativeForm creative={null} /></section>
      </div>
    </DesignSurface>
  );
}
