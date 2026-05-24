import type {
  SiteContentOutputDTOV1,
  ListSiteContentsApiV1AdminContentSiteGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export interface MappedSearchSiteContentsInput {
  page?: number;
  rowsPerPage?: number;
  search?: string | null;
  isPublished?: boolean | null;
  includeDeleted?: boolean;
}

export const mapSearchSiteContentsInput = (
  input: MappedSearchSiteContentsInput
): ListSiteContentsApiV1AdminContentSiteGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  q: input.search ?? undefined,
  is_published: input.isPublished ?? undefined,
  include_deleted: input.includeDeleted,
});

// ----------------------------------------------------------------------------- //

export interface MappedSiteContent {
  id: string;
  contentKey: string;
  bodyHtml: string;
  isPublished: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapSiteContent = (s: SiteContentOutputDTOV1): MappedSiteContent => ({
  id: s.site_content_uuid,
  contentKey: s.content_key,
  bodyHtml: s.body_html,
  isPublished: s.is_published,
  isDeleted: s.is_deleted,
  createdAt: s.created_at,
  updatedAt: s.updated_at,
  createdByAdmin: s.created_by_admin,
  updatedByAdmin: s.updated_by_admin,
});
