import type { SortDirection } from '@mui/material/TableCell';
import type {
  KYCLevelType,
  KYCLimitationConfigOutputDTOV1,
  SearchKYCLimitationConfigsSortColumnsType,
  SearchKycLimitationConfigsApiV1AdminFiatKycLimitationConfigsGetParams,
} from 'src/api/generated/api';

import { rialToTomanString } from 'src/utils/money-api';
import { normalizeAndTrimDecimal } from 'src/utils/format-number';
import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export interface MappedSearchKycLimitationConfigsInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: SearchKYCLimitationConfigsSortColumnsType;
  order?: SortDirection;
  includeArchived?: boolean;
  kycLevel?: KYCLevelType | null;
}

export const mapSearchKycLimitationConfigsInput = (
  input: MappedSearchKycLimitationConfigsInput
): SearchKycLimitationConfigsApiV1AdminFiatKycLimitationConfigsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  kyc_level_type: input.kycLevel,
  include_archived: input.includeArchived,
});

// ----------------------------------------------------------------------------- //

export const mapSearchKycLimitationConfigs = ({
  created_at,
  updated_at,
  created_by_admin,
  updated_by_admin,
  origin_uuid,
  is_archived,
  kyc_limitation_config_uuid,
  kyc_level_type,
  fiat_maximum_deposit_amount_24h_irr,
  fiat_maximum_withdraw_amount_24h_irr,
  fiat_maximum_automatic_withdraw_amount_24h_irr,
  crypto_maximum_deposit_amount_24h_irr,
  crypto_maximum_withdraw_amount_24h_irr,
  crypto_maximum_automatic_withdraw_amount_24h_irr,
  ...config
}: KYCLimitationConfigOutputDTOV1) => ({
  fiat_maximum_deposit_amount_24h_irr: rialToTomanString(
    normalizeAndTrimDecimal(fiat_maximum_deposit_amount_24h_irr)
  )!,
  fiat_maximum_withdraw_amount_24h_irr: rialToTomanString(
    normalizeAndTrimDecimal(fiat_maximum_withdraw_amount_24h_irr)
  )!,
  fiat_maximum_automatic_withdraw_amount_24h_irr: rialToTomanString(
    normalizeAndTrimDecimal(fiat_maximum_automatic_withdraw_amount_24h_irr)
  )!,
  crypto_maximum_deposit_amount_24h_irr: rialToTomanString(
    normalizeAndTrimDecimal(crypto_maximum_deposit_amount_24h_irr)
  )!,
  crypto_maximum_withdraw_amount_24h_irr: rialToTomanString(
    normalizeAndTrimDecimal(crypto_maximum_withdraw_amount_24h_irr)
  )!,
  crypto_maximum_automatic_withdraw_amount_24h_irr: rialToTomanString(
    normalizeAndTrimDecimal(crypto_maximum_automatic_withdraw_amount_24h_irr)
  )!,
  id: kyc_limitation_config_uuid,
  level: kyc_level_type,
  ...config,
});
