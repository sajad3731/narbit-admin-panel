import type { FeatureDisplayType, UserFeatureFlagOutputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedAssignFeatureFlagInput {
  id: string;
  displayType: FeatureDisplayType;
  userId: string;
}

export const mapAssignFeatureFlagInput = (input: MappedAssignFeatureFlagInput) => ({
  featureUuid: input.id,
  data: {
    user_uuid: input.userId,
    display_type: input.displayType,
  },
});

// ================================================================= //

export interface MappedAssignFeatureFlag {
  id: string;
  userId: string;
  featureId: string;
  displayType: FeatureDisplayType;
  createdAt: string;
  updatedAt: string;
}

export const mapAssignFeatureFlag = (
  featuresFlag: UserFeatureFlagOutputDTOV1
): MappedAssignFeatureFlag => ({
  id: featuresFlag.user_feature_flag_uuid,
  userId: featuresFlag.user_uuid,
  featureId: featuresFlag.feature_uuid,
  displayType: featuresFlag.display_type,
  createdAt: featuresFlag.created_at,
  updatedAt: featuresFlag.updated_at,
});
