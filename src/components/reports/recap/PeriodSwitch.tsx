'use client';
import { useRouter } from 'next/navigation';
import { SegmentedControl } from '@mantine/core';
import type { RecapKind } from '@/lib/shared/reports/recap';

/** Weekly / Monthly. Switching opens the latest finished period of that length. */
export default function PeriodSwitch({ kind, demo, labels, groupLabel }: { kind: RecapKind; demo: boolean; labels: { week: string; month: string }; groupLabel: string }) {
  const router = useRouter();
  return (
    <SegmentedControl fullWidth size="md" radius="md" aria-label={groupLabel} value={kind}
      onChange={(value) => router.push(`/reports?view=${value}${demo ? '&demo=1' : ''}`)}
      data={[{ value: 'week', label: labels.week }, { value: 'month', label: labels.month }]} />
  );
}
