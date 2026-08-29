import { useMarketingGetManualTransfer } from '@/api/generated/api';

import { mapManualTransferDetail } from '../mappers/manual-transfer.mapper';

type OriginalQueryOptions = Parameters<typeof useMarketingGetManualTransfer>;

export const useManualTransfer = (
  manualTransferId?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useMarketingGetManualTransfer(manualTransferId || '', {
    query: {
      queryKey: ['manual-transfer', manualTransferId],
      ...options?.query,
      select: mapManualTransferDetail,
      enabled: Boolean(manualTransferId),
    },
  });
