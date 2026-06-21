import type { CreatePlatformBankAccountConfigRestInputDTOV1 } from '@/api/generated/api';

// ------------------------------------------------------

export interface MappedCreatePlatformBankAccountsInput extends CreatePlatformBankAccountConfigRestInputDTOV1 {}

export const mapCreatePlatformBankAccountsInput = (
  input: MappedCreatePlatformBankAccountsInput
): CreatePlatformBankAccountConfigRestInputDTOV1 => input;
