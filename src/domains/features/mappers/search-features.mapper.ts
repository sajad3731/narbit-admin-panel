import type { FeatureDisplayType, FeatureOutputDTOV1 } from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

export interface MappedSearchFeaturesInput {
  page?: number;
  rowsPerPage?: number;
  userId?: string | null;
  type?: string | null;
  status?: string | null;
  category?: string | null;
  isRead?: boolean | null;
}

export const mapSearchFeaturesInput = (
  input: MappedSearchFeaturesInput
): SearchFeaturesApiV1AdminFeaturesGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  user_uuid: input.userId,
  notification_type: input.type,
  status_type: input.status,
  category_type: input.category,
  is_read: input.isRead,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchFeatures {
  id: string;
  name: string;
  identifier: string;
  displayType: FeatureDisplayType;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export const mapSearchFeatures = (feature: FeatureOutputDTOV1): MappedSearchFeatures => ({
  id: feature.feature_uuid,
  name: feature.name,
  identifier: feature.identifier,
  displayType: feature.display_type,
  parentId: feature.parent_uuid,
  createdAt: feature.created_at,
  updatedAt: feature.updated_at,
});
