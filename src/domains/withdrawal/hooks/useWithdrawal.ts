import { useFiatGetFiatWithdraw } from '@/api/generated/api';

import { mapSearchWithdrawals } from '../mappers/search-withdrawals.mapper';

export type OriginalQueryOptions = Parameters<typeof useFiatGetFiatWithdraw>;

export const useWithdrawal = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useFiatGetFiatWithdraw(id || '', {
    query: {
      queryKey: ['withdrawals', 'withdraw', id],
      ...options?.query,
      select: (data) => mapSearchWithdrawals(data),
      enabled: Boolean(id),
    },
  });
