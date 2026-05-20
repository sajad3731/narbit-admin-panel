import { useGetFiatDepositApiV1AdminFiatDepositsFiatDepositUuidGet } from 'src/api/generated/api';

import { mapSearchDeposits } from '../mappers/search-deposits.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetFiatDepositApiV1AdminFiatDepositsFiatDepositUuidGet
>;

export const useDeposit = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetFiatDepositApiV1AdminFiatDepositsFiatDepositUuidGet(id || '', {
    query: {
      queryKey: ['deposits', 'deposit', id],
      ...options?.query,
      select: (data) => mapSearchDeposits(data),
      enabled: Boolean(id),
    },
  });
