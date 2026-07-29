import { useApiRouterTypeOTCGetCurrencies } from '@/api/generated/api';
import { mapCurrencies } from '../mapper/currencies.mappers';

type OriginalQueryOptions = Parameters<typeof useApiRouterTypeOTCGetCurrencies>;

export const useCurrencies = (options?: OriginalQueryOptions[0]) =>
  useApiRouterTypeOTCGetCurrencies({
    query: {
      ...options?.query,
      select: (data) => mapCurrencies(data),
    },
  });
