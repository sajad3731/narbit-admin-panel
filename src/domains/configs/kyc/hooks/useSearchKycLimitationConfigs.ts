import { useFiatSearchKycLimitationConfigs } from '@/api/generated/api';

import {
  mapSearchKycLimitationConfigs,
  mapSearchKycLimitationConfigsInput,
  type MappedSearchKycLimitationConfigsInput,
} from '../mappers/search-kyc-limitation-configs.mapper';

type OriginalQueryOptions = Parameters<typeof useFiatSearchKycLimitationConfigs>;

export const useSearchKycLimitationConfigs = (
  params?: MappedSearchKycLimitationConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useFiatSearchKycLimitationConfigs(
    params ? mapSearchKycLimitationConfigsInput(params) : undefined,
    {
      query: {
        queryKey: ['kyc-limitation', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchKycLimitationConfigs) ?? [],
        }),
      },
    }
  );
