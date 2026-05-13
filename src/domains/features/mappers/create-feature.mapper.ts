import type {
  FeatureBadgeType,
  FeatureDisplayType,
  FeatureOutputDTOV1,
  CreateFeatureRestInputDTOV1,
} from 'src/api/generated/api';

// ================================================================= //

export interface MappedCreateFeatureInput {
  name: string;
  identifier: string;
  displayType: FeatureDisplayType;
  parentId?: string | null;
  badge?: FeatureBadgeType | null;
}

export const mapCreateFeatureInput = (
  input: MappedCreateFeatureInput
): CreateFeatureRestInputDTOV1 => ({
  name: input.name,
  identifier: input.identifier,
  display_type: input.displayType,
  parent_uuid: input.parentId,
  badge_type: input.badge,
});

// ================================================================= //

export interface MappedCreateFeature {
  id: string;
  name: string;
  identifier: string;
  displayType: FeatureDisplayType;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export const mapCreateFeature = (featuresFlag: FeatureOutputDTOV1): MappedCreateFeature => ({
  id: featuresFlag.feature_uuid,
  name: featuresFlag.name,
  identifier: featuresFlag.identifier,
  displayType: featuresFlag.display_type,
  parentId: featuresFlag.parent_uuid,
  createdAt: featuresFlag.created_at,
  updatedAt: featuresFlag.updated_at,
});
