import type { FeatureDisplayType, UserFeatureFlagOutputDTOV1 } from 'src/api/generated/api';

export interface MappedFeaturesFlags {
  id: string;
  userId: string;
  featureId: string;
  displayType: FeatureDisplayType;
  createdAt: string;
  updatedAt: string;
}

export const mapFeaturesFlags = (flag: UserFeatureFlagOutputDTOV1): MappedFeaturesFlags => ({
  id: flag.user_feature_flag_uuid,
  userId: flag.user_uuid,
  featureId: flag.feature_uuid,
  displayType: flag.display_type,
  createdAt: flag.created_at,
  updatedAt: flag.updated_at,
});
