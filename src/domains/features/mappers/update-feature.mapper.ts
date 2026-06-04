import type {
  FeatureBadgeType,
  FeatureDisplayType,
  UpdateFeatureRestInputDTOV1,
} from 'src/api/generated/api';

export interface MappedUpdateFeatureInput {
  id: string;
  name: string;
  identifier: string;
  displayType: FeatureDisplayType;
  parentId?: string[] | string | null;
  badge?: FeatureBadgeType | null;
}

export const mapUpdateFeatureInput = (
  input: MappedUpdateFeatureInput
): UpdateFeatureRestInputDTOV1 & { id: string } => ({
  id: input.id,
  name: input.name,
  identifier: input.identifier,
  display_type: input.displayType,
  // TODO: need attention from backend developers
  parent_uuid: input.parentId as any,
  badge_type: input.badge,
});
