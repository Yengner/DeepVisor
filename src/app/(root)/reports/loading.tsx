import DesignSurface from '@/components/design/DesignSurface';
import styles from '@/components/reports/recap/Recap.module.css';

/** Mirrors the recap layout so nothing jumps when it arrives. */
export default function Loading() {
  const block = (height: number) => <div role="status" aria-label="Loading" style={{ height, borderRadius: 20, background: 'var(--ui-subtle)' }} />;
  return (
    <DesignSurface>
      <div className={styles.page}>
        {block(44)}{block(48)}{block(220)}{block(220)}{block(200)}
      </div>
    </DesignSurface>
  );
}
