import type { MappedUserAccountsInput } from '../mappers/search-user-accounts.mapper';

import { formatWithPrecision, rialToToman } from 'src/utils/number';

import { useSearchUserAccountsApiV1AdminLedgerUsersUserUuidAccountsGet } from 'src/api/generated/api';

import { userKeys } from 'src/domains/user/user.keys';

import { mapUserAccounts, mapUserAccountsInput } from '../mappers/search-user-accounts.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchUserAccountsApiV1AdminLedgerUsersUserUuidAccountsGet
>;

export const useUserAccounts = (
  id?: string,
  params?: MappedUserAccountsInput,
  options?: OriginalQueryOptions[2]
) =>
  useSearchUserAccountsApiV1AdminLedgerUsersUserUuidAccountsGet(
    id || '',
    params ? mapUserAccountsInput(params) : undefined,
    {
      query: {
        queryKey: userKeys.accounts(id, params),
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
