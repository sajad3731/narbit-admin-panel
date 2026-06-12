import type { SortDirection } from '@mui/material';
import type {
  FeatureBadgeVariantType,
  FeatureDTO,
  FeatureDisplayType,
  SearchFeaturesApiV1AdminFeaturesGetParams,
  SearchFeaturesSortColumnsType,
} from 'src/api/generated/api';

import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table';

// ----------------------------------------------------------------------------- //

const searchFeaturesSortMapper: Partial<
  Record<Partial<keyof MappedSearchFeatures>, Partial<SearchFeaturesSortColumnsType>>
> = {
  createdAt: 'created_at',
};

// ----------------------------------------------------------------------------- //

export interface MappedSearchFeaturesInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: keyof MappedSearchFeatures;
  order?: SortDirection;
  name?: string | null;
  identifier?: string | null;
  badge_variants?: FeatureBadgeVariantType[] | null;
  displayTypes?: FeatureDisplayType[];
  badge_variant?: FeatureBadgeVariantType;
  parentId?: string | null;
}

export const mapSearchFeaturesInput = (
  input: MappedSearchFeaturesInput
): SearchFeaturesApiV1AdminFeaturesGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? searchFeaturesSortMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  name: input.name,
  identifier: input.identifier,
  display_types: input.displayTypes,
  badge_variants: input.badge_variant ? [input.badge_variant] : [],
  parent_uuid: input.parentId,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchFeatures {
  id: string;
  name: string;
  identifier: string;
  displayType: FeatureDisplayType;
  badge_label?: string | null;
  badge_variant?: FeatureBadgeVariantType | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin?: string | null;
  updatedByAdmin?: string | null;
  parent?: MappedSearchFeatures | null;
  children?: MappedSearchFeatures[] | null;
  parentId?: string | null;
}

export const mapSearchFeatures = (feature: FeatureDTO): MappedSearchFeatures => ({
  id: feature.feature_uuid,
  name: feature.name,
  identifier: feature.identifier,
  displayType: feature.display_type,
  parentId: feature.parent_uuid,
  createdAt: feature.created_at,
  updatedAt: feature.updated_at,
  badge_label: feature.badge_label,
  badge_variant: feature.badge_variant,
  createdByAdmin: feature.created_by_admin,
  updatedByAdmin: feature.updated_by_admin,
  parent: feature.parent ? mapSearchFeatures(feature.parent) : null,
  children: feature.children?.map(mapSearchFeatures),
});
