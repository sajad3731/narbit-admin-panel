import { useGetFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidGet } from 'src/api/generated/api';

import { mapSearchWithdrawals } from '../mappers/search-withdrawals.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidGet
>;

export const useWithdrawal = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidGet(id || '', {
    query: {
      queryKey: ['withdrawals', 'withdraw', id],
      ...options?.query,
      select: (data) => mapSearchWithdrawals(data),
      enabled: Boolean(id),
    },
  });
