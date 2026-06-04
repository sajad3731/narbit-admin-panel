import type { UpdateAppConfigRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateAppConfigsInput extends UpdateAppConfigRestInputDTOV1 {
  id: string;
}

export const mapUpdateAppConfigsInput = (
  input: MappedUpdateAppConfigsInput
): UpdateAppConfigRestInputDTOV1 & { id: string } => ({ ...input, id: input.id });
