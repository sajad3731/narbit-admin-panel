import { useGetFiatDepositApiV1AdminFiatDepositsFiatDepositUuidGet } from 'src/api/generated/api';

import { mapSearchWithdrawals } from '../mappers/search-withdrawals.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetFiatDepositApiV1AdminFiatDepositsFiatDepositUuidGet
>;

export const useWithdrawal = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetFiatDepositApiV1AdminFiatDepositsFiatDepositUuidGet(id || '', {
    query: {
      queryKey: ['deposits', 'deposit', id],
      ...options?.query,
      select: (data) => mapSearchWithdrawals(data as any),
      enabled: Boolean(id),
    },
  });
