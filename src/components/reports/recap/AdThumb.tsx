'use client';
import { useState } from 'react';
import { previewSources, usablePreviewDimensions } from '@/lib/shared/media/preview';
import type { RecapAd } from '@/lib/server/reports/recap/model';
import styles from './Recap.module.css';

/** The ad's own picture; a failed or icon-sized image falls back to a plain tile. */
export default function AdThumb({ preview, alt, empty }: { preview: RecapAd['preview']; alt: string; empty: string }) {
  const [failed, setFailed] = useState<string[]>([]);
  const src = previewSources(preview ?? undefined, failed)[0];
  return (
    <span className={styles.thumb}>
      {src ? (
        // Source URLs are already resolved and sanitized on the server; dimensions are verified on load.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer"
          onError={() => setFailed((list) => [...list, src])}
          onLoad={(e) => { if (!usablePreviewDimensions(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)) setFailed((list) => [...list, src]); }} />
      ) : empty}
    </span>
  );
}
