import type {
  BankMeta,
  BankAccountOutputDTOV1,
  SearchBankAccountsApiV1AdminBankAccountsGetParams,
} from 'src/api/generated/api';

export interface MappedSearchBankAccountsInput {
  page?: number;
  rowsPerPage?: number;
  // TODO: need to add "order" and "order by"
  orderBy?: string | null;
  order?: string | null;
  userId?: string | null;
  shebaNumber?: string | null;
  cardNumber?: string | null;
  accountNumber?: string | null;
  bankType?: string | null;
  includeDeleted?: boolean;
}

export const mapSearchBankAccountsInput = (
  input: SearchBankAccountsApiV1AdminBankAccountsGetParams
): MappedSearchBankAccountsInput => ({
  page: input.page,
  rowsPerPage: input.page_size,
  orderBy: input.bank_type,
  order: input.bank_type,
  userId: input.user_uuid,
  shebaNumber: input.sheba_number,
  cardNumber: input.card_number,
  accountNumber: input.account_number,
  bankType: input.bank_type,
  includeDeleted: input.include_deleted,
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
  // userId: string;
  // bankType: string;
  // status: string;
  // isPinned: boolean;
  // isVerified: boolean;
  // verifiedDate: string | null;
  // isDeleted: boolean;
  // createdAt: string;
  // updatedAt: string;
  // bank_meta: BankMeta | null;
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
