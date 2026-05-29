import type {
  AccountType,
  CurrencyType,
  AccountOutputDTOV1,
  ListUserAccountsApiV1AdminLedgerUsersUserUuidAccountsGetParams,
} from 'src/api/generated/api';

import { rialToToman } from 'src/utils/money-api';
import { tablePageCorrection } from 'src/utils/table-utils';
import { normalizeAndTrimDecimal } from 'src/utils/format-number';

export interface MappedUserAccountsInput {
  page?: number;
  rowsPerPage?: number;
  accountType?: AccountType | null;
  includeDeleted?: boolean;
}

export const mapUserAccountsInput = (
  input: MappedUserAccountsInput
): ListUserAccountsApiV1AdminLedgerUsersUserUuidAccountsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  account_type: input.accountType,
  include_deleted: input.includeDeleted,
});

// ----------------------------------------------------------------------------- //

export interface MappedUserAccounts {
  id: string;
  userId: string;
  currency: CurrencyType;
  accountType: AccountType;
  available: string;
  blocked: string;
  version: number;
  parentId: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
  value_in_irr?: string | null;
  valueInUsdt?: string | null;
  currencyData: {
    code: string;
    enName: string;
    name: string;
    precision: string;
    canBeQuoteCurrency?: boolean;
    logo: string;
  } | null;
}

export const mapUserAccounts = (account: AccountOutputDTOV1): MappedUserAccounts => {
  const isRial = account.currency_type === 'IRR';
  if (isRial) {
    return {
      id: account.account_uuid,
      userId: account.user_uuid,
      currency: account.currency_type,
      accountType: account.account_type,
      available: rialToToman(account.available),
      blocked: rialToToman(account.blocked),
      version: account.version,
      parentId: account.parent_account_uuid,
      isDeleted: account.is_deleted,
      createdAt: account.created_at,
      updatedAt: account.updated_at,
      createdByAdmin: account.created_by_admin,
      updatedByAdmin: account.updated_by_admin,
      value_in_irr: rialToToman(account.value_in_irr),
      valueInUsdt: normalizeAndTrimDecimal(account.value_in_usdt),
      currencyData: account.currency_meta
        ? {
            code: account.currency_meta.code,
            enName: account.currency_meta.english_name,
            name: account.currency_meta.persian_name,
            precision: normalizeAndTrimDecimal(account.currency_meta.precision),
            canBeQuoteCurrency: account.currency_meta.can_be_quote_currency,
            logo: account.currency_meta.logo_url,
          }
        : null,
    };
  } else {
    return {
      id: account.account_uuid,
      userId: account.user_uuid,
      currency: account.currency_type,
      accountType: account.account_type,
      available: normalizeAndTrimDecimal(account.available),
      blocked: normalizeAndTrimDecimal(account.blocked),
      version: account.version,
      parentId: account.parent_account_uuid,
      isDeleted: account.is_deleted,
      createdAt: account.created_at,
      updatedAt: account.updated_at,
      createdByAdmin: account.created_by_admin,
      updatedByAdmin: account.updated_by_admin,
      value_in_irr: rialToToman(account.value_in_irr),
      valueInUsdt: normalizeAndTrimDecimal(account.value_in_usdt),
      currencyData: account.currency_meta
        ? {
            code: account.currency_meta.code,
            enName: account.currency_meta.english_name,
            name: account.currency_meta.persian_name,
            precision: normalizeAndTrimDecimal(account.currency_meta.precision),
            canBeQuoteCurrency: account.currency_meta.can_be_quote_currency,
            logo: account.currency_meta.logo_url,
          }
        : null,
    };
  }
};
