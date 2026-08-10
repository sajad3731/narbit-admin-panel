import { useUserGetLegalIdentityDetail } from '@/api/generated/api';

import { kybKeys } from '../kyb.keys';
import { mapKybDetail } from '../mappers/kyb-detail.mapper';

type OriginalQueryOptions = Parameters<typeof useUserGetLegalIdentityDetail>;

/**
 * Thin wrapper around the generated detail hook — accepts a nullable uuid and
 * gates the request on it.
 */
export const useKybDetail = (
  legalIdentityUuid?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useUserGetLegalIdentityDetail(legalIdentityUuid ?? '', {
    query: {
      enabled: !!legalIdentityUuid,
      queryKey: kybKeys.detail(legalIdentityUuid),
      ...options?.query,
      select: mapKybDetail,
    },
  });
