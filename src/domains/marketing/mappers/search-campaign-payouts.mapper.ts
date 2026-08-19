import type {
  CampaignPayoutOutputDTOV1,
  MarketingSearchCampaignPayoutsParams,
} from '@/api/generated/api';

import { tablePageCorrection } from '@/utils/table';
import {
  rialToToman,
  addPhoneCountryPrefix,
  removePhoneCountryPrefix,
  formatByCurrenciesObject,
} from '@/utils/number';

// ----------------------------------------------------------------------------- //

/** The table counts pages from 0, and the phone number goes out prefixed. */
export const mapSearchCampaignPayoutsInput = (
  params: MarketingSearchCampaignPayoutsParams
): MarketingSearchCampaignPayoutsParams => ({
  ...params,
  page: tablePageCorrection(params.page),
  phone_number: addPhoneCountryPrefix(params.phone_number),
});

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
  amount: formatByCurrenciesObject(payout.amount, payout.currency_type) ?? '0',
  // `value_in_irr` is always rial, whatever the payout currency is.
  value_in_irr: rialToToman(payout.value_in_irr),
});
