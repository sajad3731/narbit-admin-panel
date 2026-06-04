import type { SortDirection } from '@mui/material/TableCell';
import type {
  CurrencyType,
  FiatConfigOutputDTOV1,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  SearchFiatConfigsApiV1AdminFiatConfigsGetParams,
  SearchFiatConfigsSortColumnsType,
  TransferMethodType,
} from 'src/api/generated/api';
import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table';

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
): SearchFiatConfigsApiV1AdminFiatConfigsGetParams => ({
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

export const mapSearchFiatConfigs = (config: FiatConfigOutputDTOV1) => config;
