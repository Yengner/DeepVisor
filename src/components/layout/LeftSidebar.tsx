'use client';

import Link from 'next/link';
import { BrandLockup } from '@/components/brand/Brand';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Tooltip } from '@mantine/core';
import { IconFlask, IconLogout } from '@tabler/icons-react';
import { clientHandleSignOut } from '@/lib/client';
import { adminNavItems, isAppNavItemActive, primaryNavFor, secondaryNavItems, teamNavItem, type AppNavItem } from './navigation';
import { useShowTeam, useViewOnly } from '@/components/clients/ViewOnly';

type RailItemProps = {
  active: boolean;
  expanded: boolean;
  icon: React.ReactNode;
  label: string;
  badge?: number;
  onClick: () => void;
  tone?: 'default' | 'danger';
};

function RailItem({
  active,
  expanded,
  icon,
  label,
  badge,
  onClick,
  tone = 'default',
}: RailItemProps) {
  const t = useTranslations('nav');
  const accessibleLabel = badge ? t('toCheck', { label, count: badge }) : label;
  const control = (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      aria-label={accessibleLabel}
      className={`group relative flex h-11 w-full items-center gap-3 overflow-hidden rounded-md border px-3 text-sm font-bold transition-colors ${
        active
          ? 'border-[#4279ad] bg-[#123d68] text-[#e5f1ff]'
          : tone === 'danger'
            ? 'border-transparent text-[#e98b83] hover:border-[#49302e] hover:bg-[#251b1a]'
            : 'border-transparent text-[#b0c4da] hover:border-[#2c3138] hover:bg-[#16395e] hover:text-white'
      }`}
    >
      <span className="flex h-5 w-5 shrink-0 items-center justify-center">{icon}</span>
      <span
        className={`min-w-0 truncate transition-opacity duration-150 ${
          expanded ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {label}
      </span>
      {badge ? (
        <span aria-hidden="true" className={`rounded-full bg-[#2860a0] text-[10px] leading-none text-white ${expanded ? 'ml-auto shrink-0 px-1.5 py-1' : 'absolute right-0.5 top-0.5 px-1 py-0.5'}`}>
          {badge > 99 ? '99+' : badge}
        </span>
      ) : null}
    </button>
  );

  return (
    <Tooltip label={accessibleLabel} disabled={expanded} position="right" withArrow openDelay={220}>
      {control}
    </Tooltip>
  );
}

/**
 * Development-only link to the Insights & Events preview workbench. The saved-updates history
 * (/insights) is intentionally not in the sidebar: owners reach it from a notification, the
 * update popup ("All updates") or an issue link, never as a destination of its own.
 */
function DevInsightsNavigation({ expanded }: { expanded: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <RailItem
      active={isAppNavItemActive(pathname, '/insights/preview')}
      expanded={expanded}
      icon={<IconFlask size={19} stroke={1.8} />}
      label="Insights preview"
      onClick={() => router.push('/insights/preview')}
    />
  );
}

/** A small group heading; hidden (but its space kept) while the rail is collapsed. */
function SectionLabel({ expanded, children }: { expanded: boolean; children: React.ReactNode }) {
  return <p aria-hidden className={`mb-1.5 h-4 overflow-hidden whitespace-nowrap px-2 text-[11px] font-bold text-[#8fa7c6] transition-opacity duration-150 ${expanded ? 'opacity-100' : 'opacity-0'}`}>{children}</p>;
}

export default function Sidebar({ showInsightsPreview, showAgency = false, showClients = false }: { showInsightsPreview: boolean; showAgency?: boolean; showClients?: boolean }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const viewOnly = useViewOnly();
  const showTeam = useShowTeam();
  const t = useTranslations('nav');
  const router = useRouter();
  const pathname = usePathname();
  const item = (entry: AppNavItem) => {
    const active = isAppNavItemActive(pathname, entry.route);
    return <RailItem key={entry.route} active={active} expanded={isExpanded}
      icon={<entry.icon size={19} stroke={active ? 2.25 : 1.8} />} label={t(entry.nameKey)} onClick={() => router.push(entry.route)} />;
  };

  return (
    <aside
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
      onFocusCapture={() => setIsExpanded(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setIsExpanded(false); }}
      className={`fixed bottom-0 left-0 top-16 z-40 hidden overflow-hidden border-r border-[#284665] bg-[#07182d] transition-[width] duration-200 md:block ${
        isExpanded ? 'w-[13.5rem]' : 'w-[3.75rem]'
      }`}
      aria-label={t('workspaceNavigation')}
    >
      <div className="flex h-full flex-col justify-between px-2 py-4">
        <div className="min-h-0 overflow-y-auto">
        <Link href="/dashboard" aria-label={t('overviewHome')} className="mb-4 flex h-8 items-center overflow-hidden px-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
          <BrandLockup inverse compact={!isExpanded} />
        </Link>
        {/* An operator sees their own tools (Admin) apart from the business they're looking at,
            which is everything an owner sees. A collapsed rail keeps just the dividing line. */}
        {showClients && <>
          <SectionLabel expanded={isExpanded}>{t('adminSection')}</SectionLabel>
          <nav aria-label={t('adminSection')} className="space-y-1.5">{adminNavItems.map(item)}</nav>
          <div className="my-3 border-t border-[#284665]" role="separator" />
          <SectionLabel expanded={isExpanded}>{t('businessSection')}</SectionLabel>
        </>}
        <nav aria-label={showClients ? t('businessSection') : undefined} className="space-y-1.5">
          {[...primaryNavFor(showAgency, viewOnly), ...(showTeam ? [teamNavItem] : [])].map(item)}
        </nav>
        <nav aria-label={t('secondaryNavigation')} className="mt-5 space-y-1.5 border-t border-[#284665] pt-3">
          {secondaryNavItems.map(item => {
            const active = isAppNavItemActive(pathname, item.route);
            return <RailItem key={item.route} active={active} expanded={isExpanded}
              icon={<item.icon size={19} stroke={active ? 2.25 : 1.8} />} label={t(item.nameKey)}
              onClick={() => router.push(item.route)} />;
          })}
          {showInsightsPreview && (
            <DevInsightsNavigation expanded={isExpanded} />
          )}
        </nav>

        </div>
        <div className="space-y-1.5 border-t border-[#284665] pt-3">
          <RailItem
            active={false}
            expanded={isExpanded}
            icon={<IconLogout size={19} stroke={1.8} />}
            label={t('logOut')}
            tone="danger"
            onClick={() => void clientHandleSignOut()}
          />
        </div>
      </div>
    </aside>
  );
}
