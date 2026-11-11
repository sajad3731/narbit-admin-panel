import type { SortDirection } from '@mui/material/TableCell';
import type {
  CurrencyType,
  FiatConfigOutputDTOV1,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  FiatSearchFiatConfigsParams,
  SearchFiatConfigsSortColumnsType,
  TransferMethodType,
} from '@/api/generated/api';
import { percent, rialToToman } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedSearchFiatConfigsInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: SearchFiatConfigsSortColumnsType;
  order?: SortDirection;
  currencyType?: CurrencyType | null;
  transferMethodType?: TransferMethodType | null;
  depositStatusType?: NarbitDomainLibModelsTypesAuthTypesActivationStatusType | null;
  withdrawStatusType?: NarbitDomainLibModelsTypesAuthTypesActivationStatusType | null;
  includeArchived?: boolean;
}

export const mapSearchFiatConfigsInput = (
  input: MappedSearchFiatConfigsInput
): FiatSearchFiatConfigsParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  currency_type: input.currencyType,
  transfer_method_type: input.transferMethodType,
  deposit_status_type: input.depositStatusType,
  withdraw_status_type: input.withdrawStatusType,
  include_archived: input.includeArchived,
});

// ----------------------------------------------------------------------------- //

export type MappedSearchFiatConfigs = ReturnType<typeof mapSearchFiatConfigs>;

export const mapSearchFiatConfigs = ({
  fiat_config_uuid,
  minimum_deposit_amount,
  minimum_deposit_fee_amount,
  maximum_deposit_fee_amount,
  minimum_withdraw_amount,
  minimum_withdraw_fee_amount,
  maximum_withdraw_fee_amount,
  paya_transfer_limit,
  deposit_fee_percent,
  withdraw_fee_percent,
  ...config
}: FiatConfigOutputDTOV1) => ({
  ...config,
  id: fiat_config_uuid,
  // Amounts come from the backend in rial; convert to toman for display.
  minimum_deposit_amount: rialToToman(minimum_deposit_amount),
  minimum_deposit_fee_amount: rialToToman(minimum_deposit_fee_amount),
  maximum_deposit_fee_amount: rialToToman(maximum_deposit_fee_amount),
  minimum_withdraw_amount: rialToToman(minimum_withdraw_amount),
  minimum_withdraw_fee_amount: rialToToman(minimum_withdraw_fee_amount),
  maximum_withdraw_fee_amount: rialToToman(maximum_withdraw_fee_amount),
  paya_transfer_limit: rialToToman(paya_transfer_limit),
  // Backend stores percents as a fraction (e.g. 0.01); show as 1 (with a % adornment).
  deposit_fee_percent: percent(deposit_fee_percent, undefined, true),
  withdraw_fee_percent: percent(withdraw_fee_percent, undefined, true),
  // The untouched rate, for fee math; the percent above is display/form only.
  raw_withdraw_fee_percent: withdraw_fee_percent,
});
