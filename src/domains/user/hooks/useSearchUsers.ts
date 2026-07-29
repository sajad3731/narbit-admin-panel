import { useUserSearchUsers } from '@/api/generated/api';

import { userKeys } from '../user.keys';
import {
  mapSearchUsers,
  mapSearchUsersInput,
  type MappedSearchUsersInput,
} from '../mappers/search-users.mapper';

type OriginalQueryOptions = Parameters<typeof useUserSearchUsers>;

export const useSearchUsers = (
  params?: MappedSearchUsersInput,
  options?: OriginalQueryOptions[1]
) =>
  useUserSearchUsers(params ? mapSearchUsersInput(params) : undefined, {
    query: {
      queryKey: userKeys.list(params),
      ...options?.query,
      select: ({ items, total }) => ({
        rows: items?.map(mapSearchUsers) ?? [],
        total,
      }),
    },
  });
