import type {
  BankMeta,
  BankAccountOutputDTOV1,
  SearchBankAccountsApiV1AdminBankAccountsGetParams,
  BankType,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table';

export interface MappedSearchBankAccountsInput {
  page?: number;
  rowsPerPage?: number;
  // TODO: need to add "order" and "order by"
  // orderBy?: string | null;
  // order?: string | null;
  userId?: string | null;
  sheba?: string | null;
  cardNumber?: string | null;
  accountNumber?: string | null;
  bank?: BankType | null;
  includeDeleted?: boolean;
}

export const mapSearchBankAccountsInput = (
  input: MappedSearchBankAccountsInput
): SearchBankAccountsApiV1AdminBankAccountsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  bank_type: input.bank,
  user_uuid: input.userId,
  sheba_number: input.sheba,
  card_number: input.cardNumber,
  account_number: input.accountNumber,
  include_deleted: input.includeDeleted,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchBankAccounts {
  id: string;
  sheba: string | null;
  cardNumber: string | null;
  accountNumber: string;
  createdByAdmin: string | null;
  logoUrl?: BankMeta['logo_url'] | null;
  bankFaName?: BankMeta['persian_name'] | null;
}

export const mapSearchBankAccounts = (bank: BankAccountOutputDTOV1): MappedSearchBankAccounts => ({
  id: bank.bank_account_uuid,
  sheba: bank.sheba_number,
  cardNumber: bank.card_number,
  accountNumber: bank.account_number,
  createdByAdmin: bank.created_by_admin,
  logoUrl: bank.bank_meta?.logo_url,
  bankFaName: bank.bank_meta?.persian_name,
});
