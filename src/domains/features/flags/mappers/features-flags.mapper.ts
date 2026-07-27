import type { UserFeatureFlagOutputDTOV1 } from '@/api/generated/api';

export interface MappedFeaturesFlags extends Omit<
  UserFeatureFlagOutputDTOV1,
  'user_feature_flag_uuid'
> {
  id: string;
}

export const mapFeaturesFlags = ({
  user_feature_flag_uuid,
  ...flag
}: UserFeatureFlagOutputDTOV1): MappedFeaturesFlags => ({
  id: user_feature_flag_uuid,
  ...flag,
});
