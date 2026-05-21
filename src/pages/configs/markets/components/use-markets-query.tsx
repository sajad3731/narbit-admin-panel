// use-market-query.tsx

import type {
  CurrencyType,
  NarbitDomainLibModelsTypesPriceTypesStrategyType,
} from 'src/api/generated/api';

import { useMemo } from 'react';
import { useSearchParams } from 'react-router';

export const useMarketsQuery = () => {
  const [searchParams] = useSearchParams();

  const baseCurrency = (searchParams.get('baseCurrency') || null) as CurrencyType | null;
  const quoteCurrency = (searchParams.get('quoteCurrency') || null) as CurrencyType | null;
  const strategy = (searchParams.get('strategy') ||
    null) as NarbitDomainLibModelsTypesPriceTypesStrategyType | null;

  return useMemo(
    () => ({
      baseCurrency,
      quoteCurrency,
      strategy,
    }),
    [baseCurrency, quoteCurrency, strategy]
  );
};
