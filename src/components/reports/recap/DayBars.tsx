'use client';
import { useState } from 'react';
import styles from './Recap.module.css';

export type Bar = { key: string; value: number | null; axis: string; label: string };

/** Results per day. Days with no data draw no bar (they are not zero). Tap a bar to read its number. */
export default function DayBars({ bars, groupLabel, defaultSentence }: { bars: Bar[]; groupLabel: string; defaultSentence: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  const max = Math.max(1, ...bars.map((bar) => bar.value ?? 0));
  const best = bars.reduce<Bar | null>((top, bar) => ((bar.value ?? 0) > (top?.value ?? 0) ? bar : top), null);
  const chosen = bars.find((bar) => bar.key === picked);
  return (
    <div>
      <div className={styles.bars} role="group" aria-label={groupLabel}>
        {bars.map((bar) => (
          <button key={bar.key} type="button" className={styles.col} aria-label={bar.label} aria-pressed={picked === bar.key}
            data-best={best?.key === bar.key && (best.value ?? 0) > 0} data-empty={bar.value === null}
            onClick={() => setPicked(picked === bar.key ? null : bar.key)}>
            <span style={{ height: `${bar.value === null ? 0 : Math.max(2, (bar.value / max) * 100)}%` }} />
          </button>
        ))}
      </div>
      <div className={styles.axis} aria-hidden>{bars.map((bar) => <span key={bar.key}>{bar.axis}</span>)}</div>
      <p className={styles.sentence} aria-live="polite" style={{ marginTop: 12 }}>{chosen ? chosen.label : defaultSentence}</p>
    </div>
  );
}
