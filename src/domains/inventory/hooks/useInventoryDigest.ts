import { useGetInventoryDigestApiV1AdminOtcInventoryDigestGet } from 'src/api/generated/api';

import {
  mapInventoryDigest,
  mapInventoryDigestInput,
  type MappedInventoryDigestInput,
} from '../mappers/inventory-digest.mapper';

type OriginalQueryOptions = Parameters<typeof useGetInventoryDigestApiV1AdminOtcInventoryDigestGet>;

export const useInventoryDigest = (
  params: MappedInventoryDigestInput,
  options?: OriginalQueryOptions[1]
) =>
  useGetInventoryDigestApiV1AdminOtcInventoryDigestGet(mapInventoryDigestInput(params), {
    query: {
      queryKey: ['inventory-digest', params],
      ...options?.query,
      enabled: Boolean(params.from && params.to) && options?.query?.enabled !== false,
      select: mapInventoryDigest,
    },
  });
