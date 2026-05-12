import type { SortDirection } from '@mui/material/TableCell';
import type {
  FeatureDTO,
  SortOrderType,
  FeatureBadgeType,
  FeatureDisplayType,
  SearchFeaturesSortColumnsType,
  SearchFeaturesApiV1AdminFeaturesGetParams,
} from 'src/api/generated/api';

import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

const searchFeaturesSortMapper: Partial<
  Record<Partial<keyof MappedSearchFeatures>, Partial<SearchFeaturesSortColumnsType>>
> = {
  // createdAt: 'created_at',
  createdAt: 'created_at',
};

// ----------------------------------------------------------------------------- //

export interface MappedSearchFeaturesInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: keyof MappedSearchFeatures;
  // orderBy?: SearchFeaturesSortColumnsType;
  order?: SortDirection;
  name?: string | null;
  identifier?: string | null;
  displayTypes?: FeatureDisplayType[];
  badges?: FeatureBadgeType[];
  parentId?: string | null;
}

export const mapSearchFeaturesInput = (
  input: MappedSearchFeaturesInput
): SearchFeaturesApiV1AdminFeaturesGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? searchFeaturesSortMapper[input.orderBy] : undefined,
  sort_order: sortOrderCorrection(input.order, true) as SortOrderType,
  name: input.name,
  identifier: input.identifier,
  display_types: input.displayTypes,
  badge_types: input.badges,
  parent_uuid: input.parentId,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchFeatures {
  id: string;
  name: string;
  identifier: string;
  displayType: FeatureDisplayType;
  parentId?: string | null;
  createdAt: string;
  updatedAt: string;
  badge?: FeatureBadgeType | null;
  createdByAdmin?: string | null;
  updatedByAdmin?: string | null;
  parent?: {
    id: string;
    name: string;
    identifier: string;
    displayType: FeatureDisplayType;
    badge?: FeatureBadgeType | null;
    createdAt: string;
    updatedAt: string;
    createdByAdmin?: string | null;
    updatedByAdmin?: string | null;
    parent?: FeatureDTO | null;
    children?: FeatureDTO[] | null;
    parentId?: string | null;
  } | null;
  children?: FeatureDTO[] | null;
}

export const mapSearchFeatures = (feature: FeatureDTO): MappedSearchFeatures => ({
  id: feature.feature_uuid,
  name: feature.name,
  identifier: feature.identifier,
  displayType: feature.display_type,
  parentId: feature.parent_uuid,
  createdAt: feature.created_at,
  updatedAt: feature.updated_at,
  badge: feature.badge_type,
  createdByAdmin: feature.created_by_admin,
  updatedByAdmin: feature.updated_by_admin,
  parent: feature.parent
    ? {
        id: feature.parent.feature_uuid,
        name: feature.parent.name,
        identifier: feature.parent.identifier,
        displayType: feature.parent.display_type,
        badge: feature.parent.badge_type,
        createdAt: feature.parent.created_at,
        updatedAt: feature.parent.updated_at,
        createdByAdmin: feature.parent.created_by_admin,
        updatedByAdmin: feature.parent.updated_by_admin,
        parent: feature.parent.parent,
        children: feature.parent.children,
        parentId: feature.parent.parent_uuid,
      }
    : null,
  children: feature.children,
});
