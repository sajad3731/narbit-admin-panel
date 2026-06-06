import { normalizeCardNumber, normalizeShebaNumber } from '..';
import { bankCardPrefixes, bankCodes } from './bank-codes';
import type { CardBankInfo, ShebaBankInfo } from './types';

export type { BankInfo, CardBankInfo, ShebaBankInfo } from './types';

/**
 * Resolve Iranian bank information from the leading digits of a sheba (IBAN) number.
 *
 * Only the first 5 digits are needed: 2 check digits followed by the 3-digit bank
 * code. The input may include the `IR` prefix, spaces, and Persian/Arabic digits —
 * it is normalized before lookup.
 *
 * @param sheba - A full or partial sheba number (e.g. `"IR062..."`, `"062960..."`).
 * @returns The matched bank info (including the resolved code), or `null` when the
 *          input is too short or the bank is not recognized.
 *
 * @example
 * getShebaBank('IR120120000000...') // → { code: '012', bankType: 'MELLAT', name: 'Bank Mellat', persianName: 'بانک ملت', ... }
 * getShebaBank('06210') // → { code: '062', bankType: 'AYANDEH', ... }
 */
export function getShebaBank(sheba: string | null | undefined): ShebaBankInfo | null {
  const digits = normalizeShebaNumber(sheba);
  if (digits.length < 5) return null;

  const code = digits.slice(2, 5);
  const bank = bankCodes.get(code);
  if (!bank) return null;

  return { code, ...bank };
}

/**
 * Resolve Iranian bank information from the leading digits of a card number.
 *
 * Only the first 6 digits (the card BIN prefix) are needed. The input may include
 * spaces, dashes, and Persian/Arabic digits — it is normalized before lookup.
 *
 * @param card - A full or partial card number (e.g. `"6104 3300..."`, `"610433"`).
 * @returns The matched bank info (including the resolved prefix), or `null` when the
 *          input is too short or the bank is not recognized.
 *
 * @example
 * getCardBank('6104337612345678') // → { cardPrefix: '610433', bankType: 'MELLAT', name: 'Bank Mellat', ... }
 */
export function getCardBank(card: string | null | undefined): CardBankInfo | null {
  const digits = normalizeCardNumber(card);
  if (digits.length < 6) return null;

  const cardPrefix = digits.slice(0, 6);
  const bank = bankCardPrefixes.get(cardPrefix);
  if (!bank) return null;

  return { cardPrefix, ...bank };
}
