import type { BodyFiatCreateManualFiatDeposit } from '@/api/generated/api';

import { tomanToRial } from '@/utils/number';

// ----------------------------------------------------------------------------- //

export interface MappedCreateManualFiatDepositInput extends Omit<
  BodyFiatCreateManualFiatDeposit,
  'amount'
> {
  /** What the admin typed, in toman. */
  amount: number;
}

export const mapCreateManualFiatDepositInput = ({
  amount,
  ...input
}: MappedCreateManualFiatDepositInput): BodyFiatCreateManualFiatDeposit => ({
  ...input,
  // The backend keeps rial; the panel shows and collects toman everywhere.
  amount: tomanToRial(amount),
});