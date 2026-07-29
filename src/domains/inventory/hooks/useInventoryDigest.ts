import { useOtcGetInventoryDigest } from '@/api/generated/api';

import {
  mapInventoryDigest,
  mapInventoryDigestInput,
  type MappedInventoryDigestInput,
} from '../mappers/inventory-digest.mapper';

type OriginalQueryOptions = Parameters<typeof useOtcGetInventoryDigest>;

export const useInventoryDigest = (
  params: MappedInventoryDigestInput,
  options?: OriginalQueryOptions[1]
) =>
  useOtcGetInventoryDigest(mapInventoryDigestInput(params), {
    query: {
      queryKey: ['inventory-digest', params],
      ...options?.query,
      enabled: Boolean(params.from && params.to) && options?.query?.enabled !== false,
      select: mapInventoryDigest,
    },
  });
