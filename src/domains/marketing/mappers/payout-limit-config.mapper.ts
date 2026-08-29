import type {
  PayoutLimitConfigOutputDTOV1,
  UpsertPayoutLimitConfigRestInputDTOV1,
} from '@/api/generated/api';

import { normalizeAndTrimDecimal, rialToToman, tomanToRial } from '@/utils/number';

// ----------------------------------------------------------------------------- //

/** `per_user_social_cap_irr` keeps its name; the value is shown as toman. */
export type MappedPayoutLimitConfig = Omit<
  PayoutLimitConfigOutputDTOV1,
  'marketing_payout_limit_config_uuid'
> & { id: string };

export const mapPayoutLimitConfig = ({
  marketing_payout_limit_config_uuid,
  ...config
}: PayoutLimitConfigOutputDTOV1): MappedPayoutLimitConfig => ({
  ...config,
  id: marketing_payout_limit_config_uuid,
  per_user_social_cap_irr: rialToToman(config.per_user_social_cap_irr),
});

/** Entered as toman in the UI; the endpoint always takes rial. */
export const mapUpsertPayoutLimitConfigInput = (
  input: UpsertPayoutLimitConfigRestInputDTOV1
): UpsertPayoutLimitConfigRestInputDTOV1 => ({
  per_user_social_cap_irr: tomanToRial(
    normalizeAndTrimDecimal(String(input.per_user_social_cap_irr))
  ),
});
