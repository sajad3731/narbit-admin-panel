import type {
  FeatureBadgeVariantType,
  FeatureDisplayType,
  FeatureOutputDTOV1,
} from 'src/api/generated/api';

export interface MappedFeature {
  id: string;
  name: string;
  identifier: string;
  displayType: FeatureDisplayType;
  badge_label: string | null;
  badge_variant: FeatureBadgeVariantType | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export const mapFeature = (feature: FeatureOutputDTOV1): MappedFeature => ({
  id: feature.feature_uuid,
  name: feature.name,
  identifier: feature.identifier,
  displayType: feature.display_type,
  badge_label: feature.badge_label,
  badge_variant: feature.badge_variant,
  parentId: feature.parent_uuid,
  createdAt: feature.created_at,
  updatedAt: feature.updated_at,
});
