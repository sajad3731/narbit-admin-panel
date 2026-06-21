import type { TogglePlatformBankAccountConfigStatusRestInputDTOV1 } from '@/api/generated/api';

// ================================================================= //

export interface MappedTogglePlatformBankAccountsStatusInput extends TogglePlatformBankAccountConfigStatusRestInputDTOV1 {
  id: string;
}

export const mapTogglePlatformBankAccountsStatusInput = (
  input: MappedTogglePlatformBankAccountsStatusInput
): TogglePlatformBankAccountConfigStatusRestInputDTOV1 & { id: string } => ({
  ...input,
  id: input.id,
});
