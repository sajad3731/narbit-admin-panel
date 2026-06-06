import type { BankType } from 'src/api/generated/api';

/** Static information about a recognized Iranian bank. */
export interface BankInfo {
  /** English bank name, e.g. "Bank Mellat" */
  name: string;
  /** Persian bank name, e.g. "بانک ملت" */
  persianName: string;
  /** Matching API `BankType`. */
  bankType: BankType;
  /** Card BIN prefixes (first 6 digits) issued by this bank. */
  cardPrefixes: string[];
}

/** {@link BankInfo} plus the 3-digit code resolved from the sheba number. */
export interface ShebaBankInfo extends BankInfo {
  /** 3-digit bank code embedded in the sheba number, e.g. "012" */
  code: string;
}

/** {@link BankInfo} plus the 6-digit prefix resolved from the card number. */
export interface CardBankInfo extends BankInfo {
  /** 6-digit card BIN prefix that matched, e.g. "610433" */
  cardPrefix: string;
}
