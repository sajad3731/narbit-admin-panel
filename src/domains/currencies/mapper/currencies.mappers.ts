import type {
  CurrencyMeta,
  CurrencyType,
  GetCurrenciesConfigOutputDTOV1,
} from '@/api/generated/api';

import { rememberCurrencyPrecisions } from '@/utils/number';

// ======================== Helper Function ======================== //

export type CurrencyMaker = ReturnType<typeof currencyMaker>;

const currencyMaker = (i: EnhancedCurrencyMeta) => ({
  code: i.code,
  enName: i.english_name,
  faName: i.persian_name,
  label: `${i.persian_name} - ${i.english_name} (${i.code})`,
  logo: i.logo_url,
});

// ======================== Main Function ======================== //

// ------------------------------ types ------------------------------
/** The config's own meta, with `code` narrowed from `string` to the currency enum. */
export type EnhancedCurrencyMeta = Omit<CurrencyMeta, 'code'> & { code: CurrencyType };

type EnhancedCurrenciesObject = Record<CurrencyType, EnhancedCurrencyMeta>;

export type MappedCurrencies = ReturnType<typeof mapCurrencies>;

// ------------------------------ function ------------------------------
export const mapCurrencies = (currenciesObject: GetCurrenciesConfigOutputDTOV1) => {
  const metaByCode = currenciesObject as EnhancedCurrenciesObject;
  const array: EnhancedCurrencyMeta[] = Object.values(metaByCode) || [];

  // The config is the only place precisions arrive, so hand them to the money
  // module on the way past — mappers that format a figure without the config at
  // hand read them from there (see `formatAmountByCurrency`).
  rememberCurrencyPrecisions(array);

  const baseCurrencies = array.map(currencyMaker) || [];
  const quoteCurrencies =
    array.filter(({ can_be_quote_currency }) => can_be_quote_currency).map(currencyMaker) || [];

  return {
    baseCurrencies,
    quoteCurrencies,
    metaByCode,
  };
};
