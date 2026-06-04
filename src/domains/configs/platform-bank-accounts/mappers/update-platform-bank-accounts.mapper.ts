import type { UpdatePlatformBankAccountConfigRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdatePlatformBankAccountsInput
  extends UpdatePlatformBankAccountConfigRestInputDTOV1 {
  id: string;
}

export const mapUpdatePlatformBankAccountsInput = (
  input: MappedUpdatePlatformBankAccountsInput
): UpdatePlatformBankAccountConfigRestInputDTOV1 & { id: string } => ({ ...input, id: input.id });
