import type {
  GiftCodeType,
  GiftCodeStatusType,
  GiftCodeVariantType,
  GiftCodeOutputDTOV1,
  MarketingSearchGiftCodesParams,
} from '@/api/generated/api';

import { tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedSearchGiftCodesInput {
  page?: number;
  rowsPerPage?: number;
  /** ILIKE on the gift code. */
  search?: string | null;
  statusTypes?: GiftCodeStatusType[] | null;
  isRedeemed?: boolean | null;
}

export const mapSearchGiftCodesInput = (
  input: MappedSearchGiftCodesInput
): MarketingSearchGiftCodesParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  search: input.search,
  status_types: input.statusTypes,
  is_redeemed: input.isRedeemed,
});

// ----------------------------------------------------------------------------- //

export interface MappedGiftCode {
  id: string;
  code: string;
  equivalentCode: string | null;
  giftCodeType: GiftCodeType;
  variantType: GiftCodeVariantType | null;
  status: GiftCodeStatusType;
  isRedeemed: boolean;
  createdAt: string;
}

export const mapGiftCode = (giftCode: GiftCodeOutputDTOV1): MappedGiftCode => ({
  id: giftCode.gift_code_uuid,
  code: giftCode.code,
  equivalentCode: giftCode.equivalent_code ?? null,
  giftCodeType: giftCode.gift_code_type,
  variantType: giftCode.variant_type ?? null,
  status: giftCode.status_type,
  isRedeemed: giftCode.is_redeemed,
  createdAt: giftCode.created_at,
});
