import type { CreateAppConfigRestInputDTOV1 } from 'src/api/generated/api';

// ------------------------------------------------------

export interface MappedCreateAppConfigsInput extends CreateAppConfigRestInputDTOV1 {}

export const mapCreateAppConfigsInput = (
  input: MappedCreateAppConfigsInput
): CreateAppConfigRestInputDTOV1 => input;
