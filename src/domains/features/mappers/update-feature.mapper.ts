import type {
  FeatureBadgeVariantType,
  FeatureDisplayType,
  UpdateFeatureRestInputDTOV1,
} from 'src/api/generated/api';

export interface MappedUpdateFeatureInput {
  id: string;
  name: string;
  identifier: string;
  displayType: FeatureDisplayType;
  badge_label?: string | null;
  badge_variant?: FeatureBadgeVariantType | null;
  parentId?: string[] | string | null;
}

export const mapUpdateFeatureInput = (
  input: MappedUpdateFeatureInput
): UpdateFeatureRestInputDTOV1 & { id: string } => ({
  id: input.id,
  name: input.name,
  identifier: input.identifier,
  display_type: input.displayType,
  badge_label: input.badge_label,
  badge_variant: input.badge_variant,
  parent_uuid: input.parentId as any,
});
