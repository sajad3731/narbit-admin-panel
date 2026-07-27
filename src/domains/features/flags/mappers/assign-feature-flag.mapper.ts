import type {
  BodyAssignFeatureFlagApiV1AdminFeaturesFeatureUuidFlagsPost,
  UserFeatureFlagOutputDTOV1,
} from '@/api/generated/api';

// ================================================================= //

export interface MappedAssignFeatureFlagInput extends BodyAssignFeatureFlagApiV1AdminFeaturesFeatureUuidFlagsPost {
  id: string;
}

export const mapAssignFeatureFlagInput = (
  input: MappedAssignFeatureFlagInput
): MappedAssignFeatureFlagInput => input;

// ================================================================= //

export interface MappedAssignFeatureFlag extends Omit<
  UserFeatureFlagOutputDTOV1,
  'user_feature_flag_uuid'
> {
  id: string;
}

export const mapAssignFeatureFlag = ({
  user_feature_flag_uuid,
  ...rest
}: UserFeatureFlagOutputDTOV1): MappedAssignFeatureFlag => ({
  id: user_feature_flag_uuid,
  ...rest,
});
