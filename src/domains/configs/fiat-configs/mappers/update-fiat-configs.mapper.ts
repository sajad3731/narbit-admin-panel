import type { UpdateFiatConfigRestInputDTOV1 } from 'src/api/generated/api';

import { percent, tomanToRial } from 'src/utils/number';

// ================================================================= //

export interface MappedUpdateFiatConfigsInput extends UpdateFiatConfigRestInputDTOV1 {
  id: string;
}

export const mapUpdateFiatConfigsInput = ({
  id,
  minimum_deposit_amount,
  minimum_deposit_fee_amount,
  maximum_deposit_fee_amount,
  minimum_withdraw_amount,
  minimum_withdraw_fee_amount,
  maximum_withdraw_fee_amount,
  deposit_fee_percent,
  withdraw_fee_percent,
  ...rest
}: MappedUpdateFiatConfigsInput): UpdateFiatConfigRestInputDTOV1 & { id: string } => ({
  ...rest,
  id,
  // The form holds toman; convert back to rial for the backend.
  minimum_deposit_amount: tomanToRial(minimum_deposit_amount),
  minimum_deposit_fee_amount: tomanToRial(minimum_deposit_fee_amount),
  maximum_deposit_fee_amount: tomanToRial(maximum_deposit_fee_amount),
  minimum_withdraw_amount: tomanToRial(minimum_withdraw_amount),
  minimum_withdraw_fee_amount: tomanToRial(minimum_withdraw_fee_amount),
  maximum_withdraw_fee_amount: tomanToRial(maximum_withdraw_fee_amount),
  // The form holds the percent (e.g. 1); convert back to a fraction (0.01).
  deposit_fee_percent: percent(deposit_fee_percent),
  withdraw_fee_percent: percent(withdraw_fee_percent),
});
