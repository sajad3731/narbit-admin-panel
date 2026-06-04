import type { CreateFiatConfigRestInputDTOV1 } from 'generated-api';

// ------------------------------------------------------

export interface MappedCreateFiatConfigsInput extends CreateFiatConfigRestInputDTOV1 {}

export const mapCreateFiatConfigsInput = (
  input: MappedCreateFiatConfigsInput
): CreateFiatConfigRestInputDTOV1 => input;
