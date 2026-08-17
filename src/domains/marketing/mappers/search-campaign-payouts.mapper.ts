import type {
  CurrencyType,
  CampaignPayoutStatusType,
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

export interface MappedSearchCampaignPayoutsInput {
  page?: number;
  rowsPerPage?: number;
  /** ILIKE on the beneficiary phone number — partial input is allowed. */
  phoneNumber?: string | null;
  statusTypes?: CampaignPayoutStatusType[] | null;
}

export const mapSearchCampaignPayoutsInput = (
  input: MappedSearchCampaignPayoutsInput
): MarketingSearchCampaignPayoutsParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  phone_number: addPhoneCountryPrefix(input.phoneNumber),
  status_types: input.statusTypes,
});

// ----------------------------------------------------------------------------- //

export interface MappedCampaignPayout {
  id: string;
  beneficiaryUserId: string;
  beneficiaryPhone: string;
  giftCodeId: string | null;
  currencyType: CurrencyType;
  /** Paid amount, in the payout currency (toman for IRR). */
  amount: string;
  /** The same payout valued in rial by the backend → shown as toman. */
  valueInToman: string;
  status: CampaignPayoutStatusType;
  createdAt: string;
}

export const mapCampaignPayout = (payout: CampaignPayoutOutputDTOV1): MappedCampaignPayout => ({
  id: payout.campaign_payout_uuid,
  beneficiaryUserId: payout.beneficiary_user_uuid,
  beneficiaryPhone: removePhoneCountryPrefix(payout.phone_number),
  giftCodeId: payout.gift_code_uuid ?? null,
  currencyType: payout.currency_type,
  amount: formatByCurrenciesObject(payout.amount, payout.currency_type) ?? '0',
  // `value_in_irr` is always rial, whatever the payout currency is.
  valueInToman: rialToToman(payout.value_in_irr),
  status: payout.status_type,
  createdAt: payout.created_at,
});
