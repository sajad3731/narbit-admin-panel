import type { CreateBankAccountRestInputDTOV1 } from '@/api/generated/api';
import { toApiShebaNumber } from '@/utils/bank';

export const mapAddBankAccountInput = ({
  sheba_number,
  ...input
}: CreateBankAccountRestInputDTOV1): CreateBankAccountRestInputDTOV1 => ({
  sheba_number: sheba_number ? toApiShebaNumber(sheba_number) : sheba_number,
  ...input,
});
