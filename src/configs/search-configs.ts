import type { SearchConfig } from 'src/utils/search-detector';
import type { MappedSearchKycInput } from 'src/domains/kyc/mappers/search-kyc.mapper';
import type { MappedSearchUsers } from 'src/domains/user/mappers/search-users.mapper';
import type { MappedSearchBankAccountsInput } from 'src/domains/bank-account/mappers/search-bank-account.mapper';

// ========================= USERS ========================= //

export const usersSearchConfig: SearchConfig<keyof MappedSearchUsers> = {
  fields: [
    { type: 'nationalCode', regex: /^\d{10}$/, apiKey: 'nationalCode', priority: 1 },
    { type: 'phone', regex: /^09\d{9}$/, apiKey: 'phone', priority: 2 },
  ],
  defaultField: 'fullName',
};

// ========================= KYC ========================= //

export const kycSearchConfig: SearchConfig<keyof MappedSearchKycInput> = {
  fields: [
    { type: 'nationalCode', regex: /^\d{10}$/, apiKey: 'nationalCode', priority: 1 },
    { type: 'phone', regex: /^09\d{9}$/, apiKey: 'phone', priority: 2 },
  ],
  defaultField: 'phone',
};

// ========================= BANK ACCOUNTS ========================= //

export const bankAccountsSearchConfig: SearchConfig<keyof MappedSearchBankAccountsInput> = {
  fields: [
    { type: 'sheba', regex: /^\d{24}$/, apiKey: 'sheba', priority: 1 },
    { type: 'cardNumber', regex: /^\d{16}$/, apiKey: 'cardNumber', priority: 2 },
    { type: 'accountNumber', regex: /^\d{10,16}$/, apiKey: 'accountNumber', priority: 3 },
  ],
  defaultField: 'cardNumber',
};
