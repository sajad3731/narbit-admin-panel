import type {
  BankType,
  FiatTransferType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  PlatformBankAccountConfigOutputDTOV1,
  SearchPlatformBankAccountConfigsApiV1AdminFiatPlatformBankAccountConfigsGetParams,
  TransferMethodType,
} from 'src/api/generated/api';
import { tablePageCorrection } from 'src/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedSearchPlatformBankAccountsInput {
  page?: number;
  rowsPerPage?: number;
  bankType?: BankType | null;
  statusType?: NarbitDomainLibModelsTypesAuthTypesActivationStatusType | null;
  fiatTransferType?: FiatTransferType | null;
  transferMethodType?: TransferMethodType | null;
  includeArchived?: boolean;
}

export const mapSearchPlatformBankAccountsInput = (
  input: MappedSearchPlatformBankAccountsInput
): SearchPlatformBankAccountConfigsApiV1AdminFiatPlatformBankAccountConfigsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  bank_type: input.bankType,
  status_type: input.statusType,
  fiat_transfer_type: input.fiatTransferType,
  transfer_method_type: input.transferMethodType,
  include_archived: input.includeArchived,
});

// ----------------------------------------------------------------------------- //

export type MappedSearchPlatformBankAccounts = ReturnType<typeof mapSearchPlatformBankAccounts>;

export const mapSearchPlatformBankAccounts = (config: PlatformBankAccountConfigOutputDTOV1) => ({
  ...config,
  sheba_number: config.sheba_number,
  id: config.platform_bank_account_config_uuid,
});
