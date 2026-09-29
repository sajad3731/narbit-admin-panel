import type { GiftCodeOutputDTOV1, MarketingSearchGiftCodesParams } from '@/api/generated/api';

import { tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

/** Only the page number is touched — the table counts from 0, the API from 1. */
export const mapSearchGiftCodesInput = (
  params: MarketingSearchGiftCodesParams
): MarketingSearchGiftCodesParams => ({
  ...params,
  page: tablePageCorrection(params.page),
});

// ----------------------------------------------------------------------------- //

/** A gift code row, keyed by `id`. */
export type MappedGiftCode = Omit<GiftCodeOutputDTOV1, 'gift_code_uuid'> & { id: string };

export const mapGiftCode = ({
  gift_code_uuid,
  ...giftCode
}: GiftCodeOutputDTOV1): MappedGiftCode => ({
  ...giftCode,
  id: gift_code_uuid,
});
