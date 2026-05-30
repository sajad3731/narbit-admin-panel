import type { MappedSearchBankAccountsInput } from 'src/domains/bank-account/mappers/search-bank-account.mapper';
import type { MappedSearchMarketConfigsInput } from 'src/domains/configs/markets/mappers/search-market-configs.mapper';
import type { MappedSearchDepositsInput } from 'src/domains/deposits/mappers/search-deposits.mapper';
import type { MappedSearchFeaturesInput } from 'src/domains/features/mappers/search-features.mapper';
import type { MappedSearchKycInput } from 'src/domains/kyc/mappers/search-kyc.mapper';
import type { MappedUserOtcTradesInput } from 'src/domains/otc/mappers/user-otc-trades.mapper';
import type { MappedSearchUsersInput } from 'src/domains/user/mappers/search-users.mapper';
import type { MappedSearchWithdrawalsInput } from 'src/domains/withdrawal/mappers/search-withdrawals.mapper';
import type { SearchConfig } from 'src/utils/search-detector';

// ─────────────────────────────────────────────────────────────────────────────
// Regex helpers
// ─────────────────────────────────────────────────────────────────────────────

// ── Phone ────────────────────────────────────────────────────────────────────
const IR_MOBILE_FULL = /^09\d{9}$/;
const IR_MOBILE_PARTIAL = /^09\d{0,9}$/;
// Detects from "09X" (3 chars). Specific enough — nothing else starts with 09.

// ── National code ─────────────────────────────────────────────────────────────
const NATIONAL_CODE_FULL = /^\d{10}$/;
const NATIONAL_CODE_PARTIAL = /^(?!09)\d{6,10}$/;
// Requires ≥ 6 digits to avoid noise from short numeric inputs,
// and excludes 09… prefix so it never collides with phone.

// ── UUID ──────────────────────────────────────────────────────────────────────
const UUID_FULL = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// No partial — UUID is only meaningful when complete.

// ── Email ─────────────────────────────────────────────────────────────────────
const EMAIL_FULL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_PARTIAL = /^[^\s@]{1,64}@[^\s@]{0,255}(\.[^\s@]{0,255})?$/;
// Partial requires @ to be present, preventing false-positives on plain words.
// "test@" → email partial. "test" → no match.

// ── Persian name ──────────────────────────────────────────────────────────────
const FA_NAME = /^[\u0600-\u06FF\s]+$/;
const FA_NAME_WITH_DIGITS = /^[\u0600-\u06FF\u06F0-\u06F9\s]+$/;
// Detection is gated by minWordsToSearchText (3 words), not by this regex.
// The regex itself is used as both full and partialRegex — the word-count
// rule is the real guard against false-positives.

// ── SHEBA ─────────────────────────────────────────────────────────────────────
const SHEBA_FULL = /^(IR)?\d{24}$/i;
const SHEBA_PARTIAL = /^IR\d{0,24}$|^\d{10,24}$/i;
//                     ↑ IR prefix path       ↑ bare-digits path
//
// IR path  → detected as early as "IR" + 1 digit (3 chars total).
//            Most users type IR first, so this triggers immediately.
// Digits path → requires ≥ 10 bare digits to be reasonably confident it is
//               not a phone / national-code / card prefix.
// No `normalize` needed — (IR)? in SHEBA_FULL handles both forms natively.

// ── Card ──────────────────────────────────────────────────────────────────────
const CARD_FULL = /^\d{16}$/;
const CARD_PARTIAL = /^6\d{2,15}$/;
// All Iranian bank cards start with 6 (e.g. 6037, 6104, 6219…).
// "6XX" (3 chars) already signals card — safely distinct from phone (09…).

// ── Account number ────────────────────────────────────────────────────────────
const ACCOUNT_FULL = /^\d{10,16}$/;
const ACCOUNT_PARTIAL = /^\d{8,16}$/;
// Requires ≥ 8 digits. Below that it is too noisy alongside national-code
// and phone partials.

// ─────────────────────────────────────────────────────────────────────────────
// Configs
// ─────────────────────────────────────────────────────────────────────────────

// ── USERS ─────────────────────────────────────────────────────────────────────
export const usersSearchConfig: SearchConfig<keyof MappedSearchUsersInput> = {
  fields: [
    // UUID — only full match, no partial (guarded by its own very specific regex)
    { apiKey: 'userId', regex: UUID_FULL, priority: 0 },

    // Phone — "09X" is enough to be certain
    { apiKey: 'phone', regex: IR_MOBILE_FULL, partialRegex: IR_MOBILE_PARTIAL, priority: 10 },

    // National code — ≥ 6 digits, not starting with 09
    {
      apiKey: 'nationalCode',
      regex: NATIONAL_CODE_FULL,
      partialRegex: NATIONAL_CODE_PARTIAL,
      priority: 20,
    },

    // Email — @ sign required in partial
    { apiKey: 'email', regex: EMAIL_FULL, partialRegex: EMAIL_PARTIAL, priority: 30 },

    // Full name — gated by minWordsToSearchText
    { apiKey: 'fullName', regex: FA_NAME, partialRegex: FA_NAME, priority: 40 },
  ],
};

// ── KYC ───────────────────────────────────────────────────────────────────────
export const kycSearchConfig: SearchConfig<keyof MappedSearchKycInput> = {
  fields: [
    { apiKey: 'phone', regex: IR_MOBILE_FULL, partialRegex: IR_MOBILE_PARTIAL, priority: 10 },
    {
      apiKey: 'nationalCode',
      regex: NATIONAL_CODE_FULL,
      partialRegex: NATIONAL_CODE_PARTIAL,
      priority: 20,
    },
    { apiKey: 'fullName', regex: FA_NAME, partialRegex: FA_NAME, priority: 30 },
  ],
};

// ── FEATURES ──────────────────────────────────────────────────────────────────
export const featuresSearchConfig: SearchConfig<keyof MappedSearchFeaturesInput> = {
  fields: [
    // Alphanumeric identifier (slug/code) — Latin letters + digits only
    {
      apiKey: 'identifier',
      regex: /^[a-zA-Z0-9]+$/,
      partialRegex: /^[a-zA-Z0-9]{3,64}$/,
      priority: 0,
    },

    // Persian feature name — gated by minWordsToSearchText
    { apiKey: 'name', regex: FA_NAME_WITH_DIGITS, partialRegex: FA_NAME_WITH_DIGITS, priority: 10 },
  ],
};

// ── FINANCIAL (deposits: account-to-account / card-to-card) ──────────────────
export const financialSearchConfig: SearchConfig<keyof MappedSearchDepositsInput> = {
  fields: [
    // SHEBA — IR prefix: detects at 3 chars. Bare digits: needs ≥ 10.
    { apiKey: 'sheba', regex: SHEBA_FULL, partialRegex: SHEBA_PARTIAL, priority: 0 },

    // Phone
    { apiKey: 'phone', regex: IR_MOBILE_FULL, partialRegex: IR_MOBILE_PARTIAL, priority: 10 },

    // National code
    {
      apiKey: 'nationalCode',
      regex: NATIONAL_CODE_FULL,
      partialRegex: NATIONAL_CODE_PARTIAL,
      priority: 20,
    },

    // Card — starts with 6, detects at 3 chars
    { apiKey: 'cardNumber', regex: CARD_FULL, partialRegex: CARD_PARTIAL, priority: 30 },

    // Account number — ≥ 8 digits
    { apiKey: 'accountNumber', regex: ACCOUNT_FULL, partialRegex: ACCOUNT_PARTIAL, priority: 40 },

    // Full name
    { apiKey: 'fullName', regex: FA_NAME, partialRegex: FA_NAME, priority: 50 },
  ],
};

// ── WITHDRAWALS ───────────────────────────────────────────────────────────────
export const withdrawalsSearchConfig: SearchConfig<keyof MappedSearchWithdrawalsInput> = {
  fields: [
    { apiKey: 'sheba', regex: SHEBA_FULL, partialRegex: SHEBA_PARTIAL, priority: 0 },
    { apiKey: 'phone', regex: IR_MOBILE_FULL, partialRegex: IR_MOBILE_PARTIAL, priority: 10 },
    {
      apiKey: 'nationalCode',
      regex: NATIONAL_CODE_FULL,
      partialRegex: NATIONAL_CODE_PARTIAL,
      priority: 20,
    },
    { apiKey: 'cardNumber', regex: CARD_FULL, partialRegex: CARD_PARTIAL, priority: 30 },
    { apiKey: 'accountNumber', regex: ACCOUNT_FULL, partialRegex: ACCOUNT_PARTIAL, priority: 40 },
    { apiKey: 'fullName', regex: FA_NAME, partialRegex: FA_NAME, priority: 50 },
  ],
};

// ── BANK ACCOUNTS ─────────────────────────────────────────────────────────────
export const bankAccountsSearchConfig: SearchConfig<keyof MappedSearchBankAccountsInput> = {
  fields: [
    { apiKey: 'sheba', regex: SHEBA_FULL, partialRegex: SHEBA_PARTIAL, priority: 0 },
    { apiKey: 'cardNumber', regex: CARD_FULL, partialRegex: CARD_PARTIAL, priority: 10 },
    { apiKey: 'accountNumber', regex: ACCOUNT_FULL, partialRegex: ACCOUNT_PARTIAL, priority: 20 },
  ],
};

// ── TRADES ────────────────────────────────────────────────────────────────────
export const tradesSearchConfig: SearchConfig<keyof MappedUserOtcTradesInput> = {
  fields: [],
};
export const marketConfigsSearchConfig: SearchConfig<keyof MappedSearchMarketConfigsInput> = {
  fields: [],
};
