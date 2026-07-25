import type { UpdatePlatformBankAccountConfigRestInputDTOV1 } from '@/api/generated/api';

// ================================================================= //

export interface MappedUpdatePlatformBankAccountsInput extends UpdatePlatformBankAccountConfigRestInputDTOV1 {
  id: string;
}

/**
 * Picks the fields explicitly instead of spreading: the update endpoint accepts
 * only these five, and a spread would silently forward anything extra the caller
 * happens to carry (TypeScript does not excess-property-check spread arguments).
 */
export const mapUpdatePlatformBankAccountsInput = (
  input: MappedUpdatePlatformBankAccountsInput
): UpdatePlatformBankAccountConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  account_name: input.account_name,
  account_number: input.account_number,
  card_number: input.card_number,
  sheba_number: input.sheba_number,
  is_automated: input.is_automated,
});
