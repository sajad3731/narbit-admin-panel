import type { ChipProps } from '@mui/material/Chip';
import type {
  AnnouncementStatusType,
  AnnouncementAudienceStatusType,
} from '@/domains/announcements/api/types';

// ----------------------------------------------------------------------
// Chip colours for the two lifecycle enums. Labels are translation keys under
// `announcement.*` in common.json; catalog-driven values (variants, icons,
// commands, placements) translate with the raw key as fallback, so a value the
// backend adds later still shows up readable.

type TChipType = Pick<ChipProps, 'color' | 'label'>;

export const AnnouncementStatusChipMapper: Record<AnnouncementStatusType, TChipType> = {
  DRAFT: { label: 'announcement.status.DRAFT', color: 'default' },
  ACTIVE: { label: 'announcement.status.ACTIVE', color: 'success' },
  INACTIVE: { label: 'announcement.status.INACTIVE', color: 'warning' },
  EXPIRED: { label: 'announcement.status.EXPIRED', color: 'error' },
};

export const AudienceStatusChipMapper: Record<AnnouncementAudienceStatusType, TChipType> = {
  PENDING: { label: 'announcement.audience-status.PENDING', color: 'info' },
  RUNNING: { label: 'announcement.audience-status.RUNNING', color: 'info' },
  READY: { label: 'announcement.audience-status.READY', color: 'success' },
  STALE: { label: 'announcement.audience-status.STALE', color: 'warning' },
  FAILED: { label: 'announcement.audience-status.FAILED', color: 'error' },
};

/** `t` with the raw value as fallback, for catalog-driven enums. */
export const catalogLabel = (
  t: (key: string, options?: Record<string, unknown>) => string,
  group: 'variant' | 'icon' | 'command' | 'placement' | 'style',
  value: string | null | undefined
) => (value ? t(`announcement.${group}.${value}`, { defaultValue: value }) : '-');
