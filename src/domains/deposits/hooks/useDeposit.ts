import { useFiatGetFiatDeposit } from '@/api/generated/api';

import { mapSearchDeposits } from '../mappers/search-deposits.mapper';

export type OriginalQueryOptions = Parameters<typeof useFiatGetFiatDeposit>;

export const useDeposit = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useFiatGetFiatDeposit(id || '', {
    query: {
      queryKey: ['deposits', 'deposit', id],
      ...options?.query,
      select: (data) => mapSearchDeposits(data),
      enabled: Boolean(id),
    },
  });
