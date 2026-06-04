import type { UpdateFiatConfigRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateFiatConfigsInput extends UpdateFiatConfigRestInputDTOV1 {
  id: string;
}

export const mapUpdateFiatConfigsInput = (
  input: MappedUpdateFiatConfigsInput
): UpdateFiatConfigRestInputDTOV1 & { id: string } => ({ ...input, id: input.id });
