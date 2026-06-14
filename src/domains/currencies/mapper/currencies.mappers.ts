import type { CurrencyType, GetCurrenciesConfigOutputDTOV1 } from 'src/api/generated/api';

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
export interface EnhancedCurrencyMeta {
  code: CurrencyType;
  english_name: string;
  persian_name: string;
  precision: string;
  can_be_quote_currency?: boolean;
  readonly logo_url: string;
}

type EnhancedCurrenciesObject = Record<CurrencyType, EnhancedCurrencyMeta>;

export type MappedCurrencies = ReturnType<typeof mapCurrencies>;

// ------------------------------ function ------------------------------
export const mapCurrencies = (currenciesObject: GetCurrenciesConfigOutputDTOV1) => {
  const metaByCode = currenciesObject as EnhancedCurrenciesObject;
  const array: EnhancedCurrencyMeta[] = Object.values(metaByCode) || [];

  const baseCurrencies = array.map(currencyMaker) || [];
  const quoteCurrencies =
    array.filter(({ can_be_quote_currency }) => can_be_quote_currency).map(currencyMaker) || [];

  return {
    baseCurrencies,
    quoteCurrencies,
    metaByCode,
  };
};
