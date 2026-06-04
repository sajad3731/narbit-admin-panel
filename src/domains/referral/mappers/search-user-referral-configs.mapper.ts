import type { ReferralConfigWithCountOutputDTOV1 } from 'src/api/generated/api';

// ----------------------------------------------------------------------------- //

export interface MappedSearchUserReferralConfigs {
  id: string;
  code: string;
  percent: string;
  referralFee: number;
  isDefault: boolean;
  isActive: boolean | null;
  count: number;
  date: string;
}

export const mapSearchUserReferralConfigs = (
  config: ReferralConfigWithCountOutputDTOV1
): MappedSearchUserReferralConfigs => ({
  id: config.refer_bonus_config_uuid,
  code: config.refer_code,
  percent: config.referer_bonus_percent,
  referralFee: config.maximum_referral_fee,
  isDefault: config.is_default,
  isActive: config.is_active,
  count: config.referral_count,
  date: config.created_at,
});
