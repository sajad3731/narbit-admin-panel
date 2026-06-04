import { useSearchKycLimitationConfigsApiV1AdminFiatKycLimitationConfigsGet } from 'src/api/generated/api';

import {
  mapSearchKycLimitationConfigs,
  mapSearchKycLimitationConfigsInput,
  type MappedSearchKycLimitationConfigsInput,
} from '../mappers/search-kyc-limitation-configs.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchKycLimitationConfigsApiV1AdminFiatKycLimitationConfigsGet
>;

export const useSearchKycLimitationConfigs = (
  params?: MappedSearchKycLimitationConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchKycLimitationConfigsApiV1AdminFiatKycLimitationConfigsGet(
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
