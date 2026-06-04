import type { MappedUserAccountsInput } from '../mappers/user-accounts.mapper';

import { formatWithPrecision, rialToToman } from 'src/utils/number';

import { useListUserAccountsApiV1AdminLedgerUsersUserUuidAccountsGet } from 'src/api/generated/api';

import { mapUserAccounts, mapUserAccountsInput } from '../mappers/user-accounts.mapper';

type OriginalQueryOptions = Parameters<
  typeof useListUserAccountsApiV1AdminLedgerUsersUserUuidAccountsGet
>;

export const useUserAccounts = (
  id?: string,
  params?: MappedUserAccountsInput,
  options?: OriginalQueryOptions[2]
) =>
  useListUserAccountsApiV1AdminLedgerUsersUserUuidAccountsGet(
    id || '',
    params ? mapUserAccountsInput(params) : undefined,
    {
      query: {
        queryKey: ['user', id, 'accounts'],
        ...options?.query,
        select: ({ total_value_in_usdt, total_value_in_irr, items, ...data }) => ({
          ...data,
          rows: items?.map(mapUserAccounts) ?? [],
          totalValueInToman: rialToToman(total_value_in_irr),
          totalValueInUsdt: formatWithPrecision(total_value_in_usdt, 'USDT'),
        }),
        enabled: Boolean(id),
      },
    }
  );
