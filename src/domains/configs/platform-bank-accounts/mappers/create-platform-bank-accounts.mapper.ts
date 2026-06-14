import type { CreatePlatformBankAccountConfigRestInputDTOV1 } from 'src/api/generated/api';

// ------------------------------------------------------

export interface MappedCreatePlatformBankAccountsInput extends CreatePlatformBankAccountConfigRestInputDTOV1 {}

export const mapCreatePlatformBankAccountsInput = (
  input: MappedCreatePlatformBankAccountsInput
): CreatePlatformBankAccountConfigRestInputDTOV1 => input;
