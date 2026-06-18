import type { CreateBankAccountRestInputDTOV1 } from 'src/api/generated/api';
import { toApiShebaNumber } from 'src/utils/bank';

export interface MappedAddBankAccountInput {
  userId: string;
  cardNumber?: string | null;
  sheba?: string | null;
}

export const mapAddBankAccountInput = (
  input: MappedAddBankAccountInput
): CreateBankAccountRestInputDTOV1 => ({
  user_uuid: input.userId,
  card_number: input.cardNumber,
  sheba_number: input.sheba ? toApiShebaNumber(input.sheba) : input.sheba,
});
