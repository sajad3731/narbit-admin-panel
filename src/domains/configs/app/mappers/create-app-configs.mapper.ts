import type { CreateAppConfigRestInputDTOV1 } from 'generated-api';

// ------------------------------------------------------

export interface MappedCreateAppConfigsInput extends CreateAppConfigRestInputDTOV1 {}

export const mapCreateAppConfigsInput = (
  input: MappedCreateAppConfigsInput
): CreateAppConfigRestInputDTOV1 => input;
