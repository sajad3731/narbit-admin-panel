import type {
  AnnouncementType,
  AnnouncementStatusType,
  AnnouncementListItemDTO,
  AnnouncementAudienceType,
  SearchAnnouncementsParams,
  AnnouncementRouteScopeType,
  AnnouncementAudienceStatusType,
} from '../api/types';

import { SortOrderType } from '../api/types';
import { toApiDateTime } from '@/utils/date';
import { tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedSearchAnnouncementsInput {
  page?: number;
  rowsPerPage?: number;
  /** `useTable` column id: `created_at` or `priority`. */
  orderBy?: string;
  order?: 'asc' | 'desc' | false;
  announcementTypes?: AnnouncementType[];
  statusTypes?: AnnouncementStatusType[];
  createdFrom?: unknown;
  createdTo?: unknown;
}

export const mapSearchAnnouncementsInput = (
  input: MappedSearchAnnouncementsInput
): SearchAnnouncementsParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_field: input.orderBy === 'priority' ? 'PRIORITY' : 'CREATED_AT',
  sort_order: input.order === 'asc' ? SortOrderType.ascending : SortOrderType.descending,
  announcement_types: input.announcementTypes?.length ? input.announcementTypes : undefined,
  status_types: input.statusTypes?.length ? input.statusTypes : undefined,
  created_at_from: toApiDateTime(input.createdFrom as never, 'start') ?? undefined,
  created_at_to: toApiDateTime(input.createdTo as never, 'end') ?? undefined,
});

// ----------------------------------------------------------------------------- //

export interface MappedAnnouncementRow {
  id: string;
  type: AnnouncementType;
  variant: string;
  title: string | null;
  status: AnnouncementStatusType;
  priority: number;
  startsAt: string | null;
  expiresAt: string | null;
  routeScope: AnnouncementRouteScopeType;
  audienceType: AnnouncementAudienceType;
  audienceStatus: AnnouncementAudienceStatusType | null;
  audienceCount: number | null;
  audienceResolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
  version: number;
}

export const mapAnnouncementRow = (item: AnnouncementListItemDTO): MappedAnnouncementRow => ({
  id: item.announcement_uuid,
  type: item.announcement_type,
  variant: item.variant_type,
  title: item.title ?? null,
  status: item.status_type,
  priority: item.priority,
  startsAt: item.starts_at ?? null,
  expiresAt: item.expires_at ?? null,
  routeScope: item.route_scope_type,
  audienceType: item.audience_type,
  audienceStatus: item.audience_status_type ?? null,
  audienceCount: item.audience_count ?? null,
  audienceResolvedAt: item.audience_resolved_at ?? null,
  createdAt: item.created_at,
  updatedAt: item.updated_at,
  createdBy: item.created_by_admin ?? null,
  updatedBy: item.updated_by_admin ?? null,
  version: item.version,
});
