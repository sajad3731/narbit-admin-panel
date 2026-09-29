import type { OtcGetInventoryDigestParams } from '@/api/generated/api';

import { useOtcGetInventoryDigest } from '@/api/generated/api';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import { mapInventoryDigest } from '../mappers/inventory-digest.mapper';

type OriginalQueryOptions = Parameters<typeof useOtcGetInventoryDigest>;

/** Net movement per provider and currency over a period; `period_to` is exclusive. */
export const useInventoryDigest = (
  params: OtcGetInventoryDigestParams,
  options?: OriginalQueryOptions[1]
) => {
  const { data: currencies } = useCurrencies();

  return useOtcGetInventoryDigest(params, {
    query: {
      queryKey: ['inventory-digest', params],
      ...options?.query,
      select: (data) => mapInventoryDigest(data, currencies?.metaByCode),
    },
  });
};
