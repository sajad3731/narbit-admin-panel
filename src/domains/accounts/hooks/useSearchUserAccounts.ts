import type { MappedUserAccountsInput } from '../mappers/search-user-accounts.mapper';

import { formatAmountByCurrency, rialToToman } from '@/utils/number';

import { useLedgerSearchUserAccounts } from '@/api/generated/api';

import { userKeys } from '@/domains/user/user.keys';

import { mapUserAccounts, mapUserAccountsInput } from '../mappers/search-user-accounts.mapper';

type OriginalQueryOptions = Parameters<typeof useLedgerSearchUserAccounts>;

export const useUserAccounts = (
  id?: string,
  params?: MappedUserAccountsInput,
  options?: OriginalQueryOptions[2]
) =>
  useLedgerSearchUserAccounts(id || '', params ? mapUserAccountsInput(params) : undefined, {
    query: {
      queryKey: userKeys.accounts(id, params),
      ...options?.query,
      select: ({ total_value_in_usdt, total_value_in_irr, items, ...data }) => ({
        ...data,
        rows: items?.map(mapUserAccounts) ?? [],
        totalValueInToman: rialToToman(total_value_in_irr),
        totalValueInUsdt: formatAmountByCurrency(total_value_in_usdt, 'USDT') || '0',
      }),
      enabled: Boolean(id),
    },
  });
