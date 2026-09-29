import type { CampaignPayoutOutputDTOV1 } from '@/api/generated/api';

import { rialToToman, removePhoneCountryPrefix, formatAmountByCurrency } from '@/utils/number';

// ----------------------------------------------------------------------------- //

/**
 * A payout row, keyed by `id`, with the amounts in display units.
 * `value_in_irr` keeps its name; the value is shown as toman.
 */
export type MappedCampaignPayout = Omit<CampaignPayoutOutputDTOV1, 'campaign_payout_uuid'> & {
  id: string;
};

export const mapCampaignPayout = ({
  campaign_payout_uuid,
  ...payout
}: CampaignPayoutOutputDTOV1): MappedCampaignPayout => ({
  ...payout,
  id: campaign_payout_uuid,
  phone_number: removePhoneCountryPrefix(payout.phone_number),
  // Formatted by the payout's own currency code, with the meta it carries, so a
  // crypto payout keeps its decimals and an IRR one reads in whole toman.
  amount: formatAmountByCurrency(payout.amount, payout.currency_type, payout.currency_type_meta),
  // `value_in_irr` is always rial, whatever the payout currency is — the payout
  // currency's meta says nothing about it, so it is only converted to toman.
  value_in_irr: rialToToman(payout.value_in_irr),
});
