import type {
  CreateFeatureRestInputDTOV1,
  FeatureBadgeVariantType,
  FeatureDisplayType,
  FeatureOutputDTOV1,
} from 'src/api/generated/api';

// ================================================================= //

export interface MappedCreateFeatureInput {
  name: string;
  identifier: string;
  displayType: FeatureDisplayType;
  parentId?: string | null;
  badge_label?: string | null;
  badge_variant?: FeatureBadgeVariantType | null;
}

export const mapCreateFeatureInput = (
  input: MappedCreateFeatureInput
): CreateFeatureRestInputDTOV1 => ({
  name: input.name,
  identifier: input.identifier,
  display_type: input.displayType,
  parent_uuid: input.parentId,
  badge_label: input.badge_label,
  badge_variant: input.badge_variant,
});

// ================================================================= //

export interface MappedCreateFeature {
  id: string;
  name: string;
  identifier: string;
  displayType: FeatureDisplayType;
  badge_label: string | null;
  badge_variant: FeatureBadgeVariantType | null;
  createdAt: string;
  updatedAt: string;
  parentId: string | null;
}

export const mapCreateFeature = (featuresFlag: FeatureOutputDTOV1): MappedCreateFeature => ({
  id: featuresFlag.feature_uuid,
  name: featuresFlag.name,
  identifier: featuresFlag.identifier,
  displayType: featuresFlag.display_type,
  badge_label: featuresFlag.badge_label,
  badge_variant: featuresFlag.badge_variant,
  createdAt: featuresFlag.created_at,
  updatedAt: featuresFlag.updated_at,
  parentId: featuresFlag.parent_uuid,
});
