import { useGetOtcProviderInventoryBalanceApiV1AdminOtcProviderInventoryBalanceGet } from 'src/api/generated/api';
import { mapProviderInventoryBalance } from '../mappers/provider-inventory-balance.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetOtcProviderInventoryBalanceApiV1AdminOtcProviderInventoryBalanceGet
>;

export interface UseProviderInventoryBalanceInput {
  providerName: string | null | undefined;
  currencyType: string | null | undefined;
}

export const useProviderInventoryBalance = (
  { providerName, currencyType }: UseProviderInventoryBalanceInput,
  options?: OriginalQueryOptions[1]
) =>
  useGetOtcProviderInventoryBalanceApiV1AdminOtcProviderInventoryBalanceGet(
    {
      provider_name: providerName ?? '',
      currency_type: currencyType ?? '',
    },
    {
      query: {
        queryKey: ['inventory-provider-balance', { providerName, currencyType }],
        ...options?.query,
        enabled: Boolean(providerName && currencyType) && options?.query?.enabled !== false,
        select: (data) => mapProviderInventoryBalance(data as any),
      },
    }
  );
