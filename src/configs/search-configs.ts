import type { MappedSearchBankAccountsInput } from '@/domains/bank-account/mappers/search-bank-account.mapper';
import type { MappedSearchMarketConfigsInput } from '@/domains/configs/markets/mappers/search-market-configs.mapper';
import type { MappedSearchDepositsInput } from '@/domains/deposits/mappers/search-deposits.mapper';
import type { MappedSearchFeaturesInput } from '@/domains/features/mappers/search-features.mapper';
import type { MappedSearchUsersInput } from '@/domains/user/mappers/search-users.mapper';
import type { MappedSearchKycInput } from '@/domains/verification/kyc/mappers/search-kyc.mapper';
import type { MappedSearchWithdrawalsInput } from '@/domains/withdrawal/mappers/search-withdrawals.mapper';
import type { MappedSearchManualTransfersInput } from '@/domains/marketing/mappers/search-manual-transfers.mapper';
import type { MarketingSearchCampaignPayoutsParams } from '@/api/generated/api';
import type { SearchConfig } from '@/utils/search';

// The one place the "complete Iranian mobile" shape is defined — the same
// pattern the phone field and the manual-trade schema validate against.
import { IR_MOBILE_FULL } from '@/utils/number';

// ─────────────────────────────────────────────────────────────────────────────
// Regex helpers
//
// Two layers per field:
//   • FULL      — the complete, well-formed value. Only labels a hit as
//                 `matched: 'full'`; it never anchors detection.
//   • CANDIDATE — "could the whole input be a fragment of this kind of value?"
//                 Based purely on CHARACTER CLASS + MAX LENGTH, with no prefix
//                 anchoring, so a chunk taken from the MIDDLE of a number still
//                 qualifies (e.g. "456" → phone / nationalCode / card / …).
//
// Detection fans out: every field whose CANDIDATE matches is returned. When the
// input is ambiguous (a bare digit run) we surface every numeric key the user
// might mean. Character class still excludes the impossible ones — a digit run
// never matches a Persian name, which is why "456" must NOT search over fullName.
// MAX LENGTH narrows the set as the user keeps typing: longer input drops the
// shorter-capped fields (11+ digits ≠ nationalCode, 17+ ≠ card/account, …) until
// a single key remains.
// ─────────────────────────────────────────────────────────────────────────────

// ── Phone (max 11) ────────────────────────────────────────────────────────────
const IR_MOBILE_CANDIDATE = /^\d{1,11}$/;
// Any 1–11 digit run could be a fragment of a phone (max length 11).

// ── National code (max 10) ────────────────────────────────────────────────────
const NATIONAL_CODE_FULL = /^\d{10}$/;
const NATIONAL_CODE_CANDIDATE = /^\d{1,10}$/;
// Drops out of the fan-out once the input exceeds 10 digits.

// ── Phone vs national code, split by prefix ──────────────────────────────────
// For endpoints that AND their filters, a digit run fanned out over both phone
// and national code matches neither, so the two must never share an input.
// A mobile always starts with 09; anything else is a national code.
const IR_MOBILE_PREFIXED_CANDIDATE = /^09\d{0,9}$/;
const NATIONAL_CODE_UNPREFIXED_CANDIDATE = /^(?!09)\d{1,10}$/;

// ── Phone written any other way ──────────────────────────────────────────────
// A pasted mobile often comes as `+98 912 345 6789`, `(0912) 345-6789`,
// `00989123456789` or `989123456789`. Grouping marks are dropped from an input
// that is nothing but digits and those marks, then the country code is folded
// into the local `09…` form the phone candidates above expect (the mapper adds
// `+98` back on send).
//   • `+98…`  — the plus makes it a phone at any length, so partials fold too.
//   • `0098…` / `98…` — only once complete (14 / 12 digits): shorter runs are
//     still valid national-code fragments, and a bare digit run stays one.
// A 10-digit `9…` without its zero is left alone — it is a national code here.
const PHONE_GROUPED = /^\+?[\d\s()\-\u2010-\u2015\u2212]*\d[\d\s()\-\u2010-\u2015\u2212]*$/;
const PHONE_GROUPING_MARKS = /[\s()\-\u2010-\u2015\u2212]/g;

const normalizePhoneSearch = (value: string): string => {
  if (!PHONE_GROUPED.test(value)) return value;

  const digits = value.replace(PHONE_GROUPING_MARKS, '');

  if (digits.startsWith('+98')) {
    const rest = digits.slice(3);
    return rest.startsWith('0') ? rest : `0${rest}`;
  }
  if (/^00989\d{9}$/.test(digits)) return `0${digits.slice(4)}`;
  if (/^989\d{9}$/.test(digits)) return `0${digits.slice(2)}`;

  return digits;
};

// ── UUID ──────────────────────────────────────────────────────────────────────
const UUID_FULL = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// No candidate — a UUID is only meaningful complete, and its dashes/hex keep it
// from ever colliding with the numeric fan-out.

// ── Email (requires @) ────────────────────────────────────────────────────────
const EMAIL_FULL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_CANDIDATE = /^[^\s@]{1,64}@[^\s@]{0,255}(\.[^\s@]{0,255})?$/;
// The required @ keeps plain words and digit runs out of the email bucket.
// "test@" → email candidate. "test" → no match.

// ── Persian name ──────────────────────────────────────────────────────────────
const FA_NAME = /^[\u0600-\u06FF\s]+$/;
const FA_NAME_WITH_DIGITS = /^[\u0600-\u06FF\u06F0-\u06F9\s]+$/;
// The Persian-only character class is itself the guard: a digit run never
// reaches a name field, so numeric searches never fan out over fullName / name.

// ── SHEBA (max 24 digits, optional IR prefix) ────────────────────────────────
const SHEBA_FULL = /^(IR)?\d{24}$/i;
const SHEBA_CANDIDATE = /^(?:IR\d{0,24}|\d{1,24})$/i;
// IR-prefixed input is unambiguously a SHEBA; bare digits join the numeric
// fan-out and outlast the others past 16 digits, where only SHEBA can match.
// No `normalize` needed — the IR branch handles both forms natively.

// ── Card (max 16) ─────────────────────────────────────────────────────────────
const CARD_FULL = /^\d{16}$/;
const CARD_CANDIDATE = /^\d{1,16}$/;

// ── Account number (max 16) ───────────────────────────────────────────────────
const ACCOUNT_FULL = /^\d{10,16}$/;
const ACCOUNT_CANDIDATE = /^\d{1,16}$/;

// ── Alphanumeric identifier (slug/code) ──────────────────────────────────────
const IDENTIFIER_FULL = /^[a-zA-Z0-9]+$/;
const IDENTIFIER_CANDIDATE = /^[a-zA-Z0-9]{1,64}$/;

// ─────────────────────────────────────────────────────────────────────────────
// Configs
// ─────────────────────────────────────────────────────────────────────────────

// ── USERS ─────────────────────────────────────────────────────────────────────
export const usersSearchConfig: SearchConfig<keyof MappedSearchUsersInput> = {
  normalize: normalizePhoneSearch,
  fields: [
    // UUID — complete only; its dashes/hex never join the numeric fan-out
    { apiKey: 'userId', regex: UUID_FULL, priority: 0 },

    // Phone — 09-prefixed digit runs only
    {
      apiKey: 'phone',
      regex: IR_MOBILE_FULL,
      partialRegex: IR_MOBILE_PREFIXED_CANDIDATE,
      priority: 10,
    },

    // National code — every other digit run up to 10
    {
      apiKey: 'nationalCode',
      regex: NATIONAL_CODE_FULL,
      partialRegex: NATIONAL_CODE_UNPREFIXED_CANDIDATE,
      priority: 20,
    },

    // Email — @ sign required
    { apiKey: 'email', regex: EMAIL_FULL, partialRegex: EMAIL_CANDIDATE, priority: 30 },

    // Full name — Persian character class excludes any digit run
    { apiKey: 'fullName', regex: FA_NAME, partialRegex: FA_NAME, priority: 40 },
  ],
};

// ── User picker ───────────────────────────────────────────────────────────────
// The box that picks one account (`Field.UserAutocomplete`) takes only a phone
// number, a name or the uuid itself. With no national code competing for digit
// runs, every one of them is a phone fragment — three digits are enough to start.
export const userPickerSearchConfig: SearchConfig<keyof MappedSearchUsersInput> = {
  normalize: normalizePhoneSearch,
  fields: [
    { apiKey: 'userId', regex: UUID_FULL, priority: 0 },
    { apiKey: 'phone', regex: IR_MOBILE_FULL, partialRegex: IR_MOBILE_CANDIDATE, priority: 10 },
    { apiKey: 'fullName', regex: FA_NAME, partialRegex: FA_NAME, priority: 20 },
  ],
};

// ── KYC ───────────────────────────────────────────────────────────────────────
export const kycSearchConfig: SearchConfig<keyof MappedSearchKycInput> = {
  fields: [
    {
      apiKey: 'phone_number',
      regex: IR_MOBILE_FULL,
      partialRegex: IR_MOBILE_CANDIDATE,
      priority: 10,
    },
    {
      apiKey: 'national_code',
      regex: NATIONAL_CODE_FULL,
      partialRegex: NATIONAL_CODE_CANDIDATE,
      priority: 20,
    },
    { apiKey: 'full_name', regex: FA_NAME, partialRegex: FA_NAME, priority: 30 },
  ],
};

// ── FEATURES ──────────────────────────────────────────────────────────────────
export const featuresSearchConfig: SearchConfig<keyof MappedSearchFeaturesInput> = {
  fields: [
    // Alphanumeric identifier (slug/code) — Latin letters + digits only
    {
      apiKey: 'identifier',
      regex: IDENTIFIER_FULL,
      partialRegex: IDENTIFIER_CANDIDATE,
      priority: 0,
    },

    // Persian feature name
    { apiKey: 'name', regex: FA_NAME_WITH_DIGITS, partialRegex: FA_NAME_WITH_DIGITS, priority: 10 },
  ],
};

// ── FINANCIAL (deposits: account-to-account / card-to-card) ──────────────────
export const financialSearchConfig: SearchConfig<keyof MappedSearchDepositsInput> = {
  fields: [
    // SHEBA — IR prefix is unambiguous; bare digits join the numeric fan-out
    { apiKey: 'sheba', regex: SHEBA_FULL, partialRegex: SHEBA_CANDIDATE, priority: 0 },

    // Phone
    { apiKey: 'phone', regex: IR_MOBILE_FULL, partialRegex: IR_MOBILE_CANDIDATE, priority: 10 },

    // National code
    {
      apiKey: 'nationalCode',
      regex: NATIONAL_CODE_FULL,
      partialRegex: NATIONAL_CODE_CANDIDATE,
      priority: 20,
    },

    // Card
    { apiKey: 'cardNumber', regex: CARD_FULL, partialRegex: CARD_CANDIDATE, priority: 30 },

    // Account number
    { apiKey: 'accountNumber', regex: ACCOUNT_FULL, partialRegex: ACCOUNT_CANDIDATE, priority: 40 },

    // Full name
    { apiKey: 'fullName', regex: FA_NAME, partialRegex: FA_NAME, priority: 50 },
  ],
};

// ── WITHDRAWALS ───────────────────────────────────────────────────────────────
export const withdrawalsSearchConfig: SearchConfig<keyof MappedSearchWithdrawalsInput> = {
  fields: [
    { apiKey: 'sheba', regex: SHEBA_FULL, partialRegex: SHEBA_CANDIDATE, priority: 0 },
    { apiKey: 'phone', regex: IR_MOBILE_FULL, partialRegex: IR_MOBILE_CANDIDATE, priority: 10 },
    {
      apiKey: 'nationalCode',
      regex: NATIONAL_CODE_FULL,
      partialRegex: NATIONAL_CODE_CANDIDATE,
      priority: 20,
    },
    { apiKey: 'cardNumber', regex: CARD_FULL, partialRegex: CARD_CANDIDATE, priority: 30 },
    { apiKey: 'accountNumber', regex: ACCOUNT_FULL, partialRegex: ACCOUNT_CANDIDATE, priority: 40 },
    { apiKey: 'fullName', regex: FA_NAME, partialRegex: FA_NAME, priority: 50 },
  ],
};

// ── BANK ACCOUNTS ─────────────────────────────────────────────────────────────
export const bankAccountsSearchConfig: SearchConfig<keyof MappedSearchBankAccountsInput> = {
  fields: [
    { apiKey: 'sheba', regex: SHEBA_FULL, partialRegex: SHEBA_CANDIDATE, priority: 0 },
    { apiKey: 'cardNumber', regex: CARD_FULL, partialRegex: CARD_CANDIDATE, priority: 10 },
    { apiKey: 'accountNumber', regex: ACCOUNT_FULL, partialRegex: ACCOUNT_CANDIDATE, priority: 20 },
  ],
};

// ── MARKET CONFIGS ────────────────────────────────────────────────────────────
export const marketConfigsSearchConfig: SearchConfig<keyof MappedSearchMarketConfigsInput> = {
  fields: [],
};

// ── TRADES ────────────────────────────────────────────────────────────────────
export const searchConfig: SearchConfig<'search'> = {
  fields: [{ apiKey: 'search', regex: /./ }],
};

// ── GIFT-CODE PAYOUTS ─────────────────────────────────────────────────────────
// The endpoint splits the one search box in two: `search` is an ILIKE over the
// beneficiary's first/last name, `phone_number` an ILIKE over their number.
export const searchPayoutUsersConfig: SearchConfig<keyof MarketingSearchCampaignPayoutsParams> = {
  fields: [
    {
      apiKey: 'phone_number',
      regex: IR_MOBILE_FULL,
      partialRegex: IR_MOBILE_CANDIDATE,
      priority: 10,
    },
    { apiKey: 'search', regex: FA_NAME, partialRegex: FA_NAME, priority: 20 },
  ],
};

// ── MANUAL TRANSFERS ──────────────────────────────────────────────────────────
// One box, two params: a digit run is a recipient's phone number, anything else
// is an ILIKE over the transfer's title and description.
export const searchManualTransfersConfig: SearchConfig<keyof MappedSearchManualTransfersInput> = {
  fields: [
    {
      apiKey: 'recipient_phone_number',
      regex: IR_MOBILE_FULL,
      partialRegex: IR_MOBILE_CANDIDATE,
      priority: 10,
    },
    { apiKey: 'search', regex: /[^\d]/, partialRegex: /[^\d]/, priority: 20 },
  ],
};

// The recipients of one transfer have a single text filter — an ILIKE over the
// name and the phone number — so whatever is typed goes to `search`.
export const searchManualTransferRecipientsConfig: SearchConfig<'search'> = {
  fields: [{ apiKey: 'search', regex: /./ }],
};

// ── REFERRAL CAMPAIGN PAYOUTS ─────────────────────────────────────────────────
// The users of one campaign have a single text filter — an ILIKE over the full
// name and the phone number — so whatever is typed goes to `search`.
export const searchReferralCampaignPayoutsConfig: SearchConfig<'search'> = {
  fields: [{ apiKey: 'search', regex: /./ }],
};

// ── CAMPAIGNS ─────────────────────────────────────────────────────────────────
// The campaign search has one text filter and it is an ILIKE on the name, so
// there is nothing to detect — whatever is typed goes to `name`.
export const campaignsSearchConfig: SearchConfig<'name'> = {
  fields: [{ apiKey: 'name', regex: /./ }],
};
