import type {
  PayoutLimitConfigOutputDTOV1,
  UpsertPayoutLimitConfigRestInputDTOV1,
} from '@/api/generated/api';

import { rialToToman, tomanToRial, normalizeAndTrimDecimal } from '@/utils/number';

// ----------------------------------------------------------------------------- //

export interface MappedPayoutLimitConfig {
  id: string;
  /** Per-user social gift ceiling — stored as rial, shown as toman. */
  perUserSocialCapToman: string;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapPayoutLimitConfig = (
  config: PayoutLimitConfigOutputDTOV1
): MappedPayoutLimitConfig => ({
  id: config.marketing_payout_limit_config_uuid,
  perUserSocialCapToman: rialToToman(config.per_user_social_cap_irr),
  createdAt: config.created_at,
  updatedAt: config.updated_at,
  createdByAdmin: config.created_by_admin ?? null,
  updatedByAdmin: config.updated_by_admin ?? null,
});

// ----------------------------------------------------------------------------- //

export interface MappedUpsertPayoutLimitConfigInput {
  /** Entered as toman in the UI; the endpoint always takes rial. */
  perUserSocialCapToman: number | string;
}

export const mapUpsertPayoutLimitConfigInput = (
  input: MappedUpsertPayoutLimitConfigInput
): UpsertPayoutLimitConfigRestInputDTOV1 => ({
  per_user_social_cap_irr: tomanToRial(
    normalizeAndTrimDecimal(String(input.perUserSocialCapToman))
  ),
});
