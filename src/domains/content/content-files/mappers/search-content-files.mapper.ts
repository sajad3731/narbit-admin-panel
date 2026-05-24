import type {
  ContentFileOutputDTOV1,
  ListContentFilesApiV1AdminContentFilesGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export interface MappedSearchContentFilesInput {
  page?: number;
  rowsPerPage?: number;
  mimeType?: string | null;
  includeDeleted?: boolean;
}

export const mapSearchContentFilesInput = (
  input: MappedSearchContentFilesInput
): ListContentFilesApiV1AdminContentFilesGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  mime_type: input.mimeType ?? undefined,
  include_deleted: input.includeDeleted,
});

// ----------------------------------------------------------------------------- //

export interface MappedContentFile {
  id: string;
  fileName: string;
  path: string;
  url: string | null;
  altText: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapContentFile = (file: ContentFileOutputDTOV1): MappedContentFile => ({
  id: file.content_file_uuid,
  fileName: file.file_name,
  path: file.path,
  url: file.url ?? null,
  altText: file.alt_text,
  mimeType: file.mime_type,
  sizeBytes: file.size_bytes,
  isDeleted: file.is_deleted,
  createdAt: file.created_at,
  updatedAt: file.updated_at,
  createdByAdmin: file.created_by_admin,
  updatedByAdmin: file.updated_by_admin,
});
