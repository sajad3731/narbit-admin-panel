import type { UpdateUIComponentConfigRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateComponentInput {
  id: string;
  priority: number;
  isActive: boolean;
}

export const mapUpdateComponentInput = (
  input: MappedUpdateComponentInput
): UpdateUIComponentConfigRestInputDTOV1 & {
  id: string;
} => ({
  id: input.id,
  priority: input.priority,
  is_active: input.isActive,
});
