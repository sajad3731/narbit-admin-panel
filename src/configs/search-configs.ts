import type { SearchConfig } from 'src/utils/search-detector';
import type { MappedSearchKycInput } from 'src/domains/kyc/mappers/search-kyc.mapper';
import type { MappedSearchUsers } from 'src/domains/user/mappers/search-users.mapper';
import type { MappedUserOtcTradesInput } from 'src/domains/otc/mappers/user-otc-trades.mapper';
import type { MappedSearchFeaturesInput } from 'src/domains/features/mappers/search-features.mapper';
import type { MappedSearchDepositsInput } from 'src/domains/deposits/mappers/search-deposits.mapper';
import type { MappedSearchWithdrawalsInput } from 'src/domains/withdrawal/mappers/search-withdrawals.mapper';
import type { MappedSearchBankAccountsInput } from 'src/domains/bank-account/mappers/search-bank-account.mapper';

// ========================= USERS ========================= //

export const usersSearchConfig: SearchConfig<keyof MappedSearchUsers> = {
  fields: [
    // ۱. نام (فقط فارسی، بدون فاصله)
    { regex: /^[\u0600-\u06FF]+$/, apiKey: 'firstName' },

    // ۲. نام خانوادگی (فقط فارسی، بدون فاصله)
    { regex: /^[\u0600-\u06FF]+$/, apiKey: 'lastName' },

    // ۳. نام کامل (فارسی با فاصله)
    { regex: /^[\u0600-\u06FF]+\s+[\u0600-\u06FF\s]+$/, apiKey: 'fullName' },

    // ۴. شماره تلفن (موبایل)
    { regex: /^09\d{9}$/, apiKey: 'phone' },

    // ۵. ایمیل
    { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, apiKey: 'email' },

    // ۶. کدملی
    { regex: /^\d{10}$/, apiKey: 'nationalCode' },

    // ۷. UUID
    { regex: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, apiKey: 'id' },
  ],
};

// ========================= KYC ========================= //

export const kycSearchConfig: SearchConfig<keyof MappedSearchKycInput> = {
  fields: [
    { regex: /^\d{10}$/, apiKey: 'nationalCode' },
    { regex: /^09\d{9}$/, apiKey: 'phone' },
  ],
};

// ========================= BANK ACCOUNTS ========================= //

export const bankAccountsSearchConfig: SearchConfig<keyof MappedSearchBankAccountsInput> = {
  fields: [
    { regex: /^\d{24}$/, apiKey: 'sheba' },
    { regex: /^\d{16}$/, apiKey: 'cardNumber' },
    { regex: /^\d{10,16}$/, apiKey: 'accountNumber' },
  ],
};

// ========================= FEATURES ========================= //

export const featuresSearchConfig: SearchConfig<keyof MappedSearchFeaturesInput> = {
  fields: [
    { regex: /^[\u0600-\u06FF\u06F0-\u06F9\s]+$/, apiKey: 'name' },
    { regex: /^[a-zA-Z0-9]+$/, apiKey: 'identifier' },
  ],
};

// ========================= ACCOUNT_TO_ACCOUNT ========================= //
// ========================= CARD_TO_CARD ========================= //

export const financialSearchConfig: SearchConfig<keyof MappedSearchDepositsInput> = {
  fields: [
    { regex: /^[\u0600-\u06FF]+\s+[\u0600-\u06FF\s]+$/, apiKey: 'fullName' },
    { regex: /^09\d{9}$/, apiKey: 'phone' },
    { regex: /^\d{10}$/, apiKey: 'nationalCode' },
    { regex: /^\d{10,16}$/, apiKey: 'accountNumber' },
    { regex: /^\d{16}$/, apiKey: 'cardNumber' },
    { regex: /^\d{24}$/, apiKey: 'sheba' },
  ],
};

// ========================= WITHDRAWALS ========================= //

export const withdrawalsSearchConfig: SearchConfig<keyof MappedSearchWithdrawalsInput> = {
  fields: [
    { regex: /^[\u0600-\u06FF]+\s+[\u0600-\u06FF\s]+$/, apiKey: 'fullName' },
    { regex: /^09\d{9}$/, apiKey: 'phone' },
    { regex: /^\d{10}$/, apiKey: 'nationalCode' },
    { regex: /^\d{10,16}$/, apiKey: 'accountNumber' },
    { regex: /^\d{16}$/, apiKey: 'cardNumber' },
    { regex: /^\d{24}$/, apiKey: 'sheba' },
  ],
};

// ========================= TRADES ========================= //

export const tradesSearchConfig: SearchConfig<keyof MappedUserOtcTradesInput> = {
  fields: [
    // { regex: /^[\u0600-\u06FF]+\s+[\u0600-\u06FF\s]+$/, apiKey: 'fullName' },
    // { regex: /^09\d{9}$/, apiKey: 'phone' },
    // { regex: /^\d{10}$/, apiKey: 'nationalCode' },
    // { regex: /^\d{10,16}$/, apiKey: 'accountNumber' },
    // { regex: /^\d{16}$/, apiKey: 'cardNumber' },
    // { regex: /^\d{24}$/, apiKey: 'sheba' },
  ],
};
