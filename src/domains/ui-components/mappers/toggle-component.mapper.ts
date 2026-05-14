import type { ToggleUIComponentConfigRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedToggleComponentInput {
  id: string;
  isActive: boolean;
}

export const mapToggleComponentInput = (
  input: MappedToggleComponentInput
): ToggleUIComponentConfigRestInputDTOV1 & {
  id: string;
} => ({
  id: input.id,
  is_active: input.isActive,
});
